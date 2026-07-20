import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateSlug, isReservedSlug, isValidSlug } from "@/lib/slug";

export async function GET() {
  const links = await prisma.link.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ links });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { longUrl, customSlug, title } = body as {
      longUrl?: string;
      customSlug?: string;
      title?: string;
    };

    if (!longUrl || typeof longUrl !== "string") {
      return NextResponse.json({ error: "A destination URL is required." }, { status: 400 });
    }

    let normalizedUrl = longUrl.trim();
    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`;
    }

    try {
      new URL(normalizedUrl);
    } catch {
      return NextResponse.json({ error: "That doesn't look like a valid URL." }, { status: 400 });
    }

    let slug = customSlug?.trim();

    if (slug) {
      if (!isValidSlug(slug)) {
        return NextResponse.json(
          { error: "Custom slugs must be 3-32 characters: letters, numbers, - or _." },
          { status: 400 }
        );
      }
      if (isReservedSlug(slug)) {
        return NextResponse.json({ error: "That slug is reserved. Please choose another." }, { status: 400 });
      }
      const existing = await prisma.link.findUnique({ where: { slug } });
      if (existing) {
        return NextResponse.json({ error: "That short link is already taken." }, { status: 409 });
      }
    } else {
      // Generate a unique slug, retrying on rare collisions
      for (let attempt = 0; attempt < 5; attempt++) {
        const candidate = generateSlug();
        const existing = await prisma.link.findUnique({ where: { slug: candidate } });
        if (!existing) {
          slug = candidate;
          break;
        }
      }
      if (!slug) {
        return NextResponse.json({ error: "Could not generate a unique link. Please try again." }, { status: 500 });
      }
    }

    const link = await prisma.link.create({
      data: {
        slug,
        longUrl: normalizedUrl,
        title: title?.trim() || null,
      },
    });

    return NextResponse.json({ link }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Something went wrong creating your link." }, { status: 500 });
  }
}
