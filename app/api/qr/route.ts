import { NextRequest, NextResponse } from "next/server";
import { generateBrandedQr } from "@/lib/qr";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");
  const download = searchParams.get("download") === "1";

  if (!url) {
    return NextResponse.json({ error: "Missing url parameter." }, { status: 400 });
  }

  try {
    const buffer = await generateBrandedQr(url, {
      dark: searchParams.get("dark"),
      light: searchParams.get("light"),
      logoUrl: searchParams.get("logoUrl"),
      frameText: searchParams.get("frameText"),
    });

    const headers = new Headers({ "Content-Type": "image/png" });
    if (download) {
      headers.set("Content-Disposition", `attachment; filename="lifehealth-qr.png"`);
    }

    return new NextResponse(new Uint8Array(buffer), { headers });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to generate QR code." }, { status: 500 });
  }
}
