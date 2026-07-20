import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseUserAgent } from "@/lib/ua";

export async function GET(request: NextRequest, { params }: { params: { slug: string } }) {
  const { slug } = params;

  const link = await prisma.link.findUnique({ where: { slug } });

  if (!link) {
    return NextResponse.redirect(new URL("/?notfound=" + encodeURIComponent(slug), request.url));
  }

  const uaString = request.headers.get("user-agent");
  const { deviceType, os, browser } = parseUserAgent(uaString);
  const referer = request.headers.get("referer");

  // Fire-and-forget analytics write + click increment; awaited to guarantee durability
  // on serverless (no background execution guarantee), but kept minimal for speed.
  await prisma.$transaction([
    prisma.link.update({ where: { id: link.id }, data: { clicks: { increment: 1 } } }),
    prisma.clickEvent.create({
      data: {
        linkId: link.id,
        deviceType,
        os,
        browser,
        referer: referer ?? undefined,
      },
    }),
  ]);

  return NextResponse.redirect(link.longUrl, { status: 302 });
}
