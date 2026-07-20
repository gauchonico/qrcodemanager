import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import QRCode from "qrcode";
import sharp from "sharp";

const HEX_COLOR_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const DEFAULT_DARK = "#065f46"; // emerald-800
const DEFAULT_LIGHT = "#ffffff";
const QR_SIZE = 512;
const MAX_LOGO_BYTES = 5 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 5000;
const MAX_FRAME_TEXT_LENGTH = 48;

export interface BrandedQrOptions {
  dark?: string | null;
  light?: string | null;
  logoUrl?: string | null;
  frameText?: string | null;
}

function sanitizeColor(value: string | null | undefined, fallback: string): string {
  if (value && HEX_COLOR_RE.test(value)) return value;
  return fallback;
}

function escapeXml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function isPrivateAddress(ip: string): boolean {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    return false;
  }
  const lower = ip.toLowerCase();
  return lower === "::1" || lower.startsWith("fe80:") || lower.startsWith("fc") || lower.startsWith("fd");
}

/** Fetches a user-supplied logo URL with basic SSRF guards: scheme allowlist, private/loopback IP block, timeout, and size cap. */
async function fetchLogoSafely(logoUrl: string): Promise<Buffer | null> {
  let parsed: URL;
  try {
    parsed = new URL(logoUrl);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;

  try {
    const { address } = await lookup(parsed.hostname);
    if (isPrivateAddress(address)) return null;
  } catch {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(parsed.toString(), { signal: controller.signal, redirect: "follow" });
    if (!res.ok) return null;

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.startsWith("image/")) return null;

    const contentLength = Number(res.headers.get("content-length") || "0");
    if (contentLength && contentLength > MAX_LOGO_BYTES) return null;

    const arrayBuffer = await res.arrayBuffer();
    if (arrayBuffer.byteLength > MAX_LOGO_BYTES) return null;

    return Buffer.from(arrayBuffer);
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function compositeLogo(qrBuffer: Buffer, logoUrl: string): Promise<Buffer> {
  const logoBuffer = await fetchLogoSafely(logoUrl);
  if (!logoBuffer) return qrBuffer;

  const logoSize = Math.round(QR_SIZE * 0.22);
  const padding = Math.round(logoSize * 0.16);
  const plateSize = logoSize + padding * 2;

  try {
    const resizedLogo = await sharp(logoBuffer)
      .resize(logoSize, logoSize, { fit: "cover" })
      .png()
      .toBuffer();

    const logoPlate = await sharp({
      create: { width: plateSize, height: plateSize, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } },
    })
      .composite([{ input: resizedLogo, gravity: "center" }])
      .png()
      .toBuffer();

    return await sharp(qrBuffer).composite([{ input: logoPlate, gravity: "center" }]).png().toBuffer();
  } catch {
    return qrBuffer;
  }
}

async function addFrame(qrBuffer: Buffer, frameText: string, dark: string, light: string): Promise<Buffer> {
  const margin = 32;
  const bandHeight = 96;
  const framedWidth = QR_SIZE + margin * 2;
  const framedHeight = QR_SIZE + margin * 2 + bandHeight;
  const text = escapeXml(frameText.trim().slice(0, MAX_FRAME_TEXT_LENGTH));

  const svgBand = `<svg width="${framedWidth}" height="${bandHeight}">
    <rect width="100%" height="100%" fill="${dark}" />
    <text x="50%" y="50%" font-family="sans-serif" font-size="30" font-weight="700"
      fill="${light}" text-anchor="middle" dominant-baseline="middle">${text}</text>
  </svg>`;

  try {
    return await sharp({
      create: { width: framedWidth, height: framedHeight, channels: 4, background: light },
    })
      .composite([
        { input: qrBuffer, top: margin, left: margin },
        { input: Buffer.from(svgBand), top: QR_SIZE + margin, left: 0 },
      ])
      .png()
      .toBuffer();
  } catch {
    return qrBuffer;
  }
}

export async function generateBrandedQr(targetUrl: string, options: BrandedQrOptions = {}): Promise<Buffer> {
  const dark = sanitizeColor(options.dark, DEFAULT_DARK);
  const light = sanitizeColor(options.light, DEFAULT_LIGHT);
  const hasLogo = Boolean(options.logoUrl);

  let buffer = await QRCode.toBuffer(targetUrl, {
    type: "png",
    width: QR_SIZE,
    margin: 2,
    errorCorrectionLevel: hasLogo ? "H" : "M",
    color: { dark, light },
  });

  if (options.logoUrl) {
    buffer = await compositeLogo(buffer, options.logoUrl);
  }

  const frameText = options.frameText?.trim();
  if (frameText) {
    buffer = await addFrame(buffer, frameText, dark, light);
  }

  return buffer;
}
