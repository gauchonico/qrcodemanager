import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const HEX_COLOR_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const MAX_FRAME_TEXT_LENGTH = 48;

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.link.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: "Link not found." }, { status: 404 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const { qrDarkColor, qrLightColor, qrLogoUrl, qrFrameText } = body as {
      qrDarkColor?: string | null;
      qrLightColor?: string | null;
      qrLogoUrl?: string | null;
      qrFrameText?: string | null;
    };

    if (qrDarkColor && !HEX_COLOR_RE.test(qrDarkColor)) {
      return NextResponse.json({ error: "Invalid foreground color." }, { status: 400 });
    }
    if (qrLightColor && !HEX_COLOR_RE.test(qrLightColor)) {
      return NextResponse.json({ error: "Invalid background color." }, { status: 400 });
    }
    if (qrLogoUrl) {
      try {
        const parsed = new URL(qrLogoUrl);
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error();
      } catch {
        return NextResponse.json({ error: "Invalid logo URL." }, { status: 400 });
      }
    }

    const link = await prisma.link.update({
      where: { id: params.id },
      data: {
        qrDarkColor: qrDarkColor?.trim() || null,
        qrLightColor: qrLightColor?.trim() || null,
        qrLogoUrl: qrLogoUrl?.trim() || null,
        qrFrameText: qrFrameText?.trim().slice(0, MAX_FRAME_TEXT_LENGTH) || null,
      },
    });

    return NextResponse.json({ link });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Could not save QR branding." }, { status: 500 });
  }
}
