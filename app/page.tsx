import { prisma } from "@/lib/prisma";
import { Dashboard } from "@/components/dashboard";
import type { LinkDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

async function getLinks(): Promise<LinkDTO[]> {
  const links = await prisma.link.findMany({ orderBy: { createdAt: "desc" } });
  return links.map((l: (typeof links)[number]) => ({
    id: l.id,
    slug: l.slug,
    longUrl: l.longUrl,
    title: l.title,
    clicks: l.clicks,
    qrDarkColor: l.qrDarkColor,
    qrLightColor: l.qrLightColor,
    qrLogoUrl: l.qrLogoUrl,
    qrFrameText: l.qrFrameText,
    createdAt: l.createdAt.toISOString(),
  }));
}

export default async function HomePage() {
  const links = await getLinks();
  return <Dashboard initialLinks={links} />;
}
