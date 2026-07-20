import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");
  const download = searchParams.get("download") === "1";

  if (!url) {
    return NextResponse.json({ error: "Missing url parameter." }, { status: 400 });
  }

  try {
    const buffer = await QRCode.toBuffer(url, {
      type: "png",
      width: 512,
      margin: 2,
      color: {
        dark: "#065f46", // emerald-800
        light: "#ffffff",
      },
    });

    const headers = new Headers({ "Content-Type": "image/png" });
    if (download) {
      headers.set("Content-Disposition", `attachment; filename="lifehealth-qr.png"`);
    }

    return new NextResponse(new Uint8Array(buffer), { headers });
  } catch (err) {
    return NextResponse.json({ error: "Failed to generate QR code." }, { status: 500 });
  }
}
