import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const link = await prisma.link.findUnique({
    where: { id: params.id },
    include: {
      events: {
        orderBy: { createdAt: "desc" },
        take: 25,
      },
    },
  });

  if (!link) {
    return NextResponse.json({ error: "Link not found." }, { status: 404 });
  }

  const deviceCounts: Record<string, number> = {};
  const osCounts: Record<string, number> = {};

  const allEvents = await prisma.clickEvent.findMany({ where: { linkId: link.id } });

  for (const event of allEvents) {
    deviceCounts[event.deviceType] = (deviceCounts[event.deviceType] ?? 0) + 1;
    osCounts[event.os] = (osCounts[event.os] ?? 0) + 1;
  }

  const deviceBreakdown = Object.entries(deviceCounts).map(([name, value]) => ({ name, value }));
  const osBreakdown = Object.entries(osCounts).map(([name, value]) => ({ name, value }));

  return NextResponse.json({
    deviceBreakdown,
    osBreakdown,
    totalClicks: link.clicks,
    recentEvents: link.events.map((e: (typeof link.events)[number]) => ({
      id: e.id,
      deviceType: e.deviceType,
      os: e.os,
      browser: e.browser,
      createdAt: e.createdAt.toISOString(),
    })),
  });
}
