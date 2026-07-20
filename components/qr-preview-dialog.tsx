"use client";
import * as React from "react";
import { Download, Loader2, QrCode } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { LinkDTO } from "@/lib/types";

const DEFAULT_DARK = "#065f46";
const DEFAULT_LIGHT = "#ffffff";
const PREVIEW_DEBOUNCE_MS = 400;

export function QrPreviewDialog({
  open,
  onOpenChange,
  link,
  shortUrl,
  onBrandingSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  link: LinkDTO;
  shortUrl: string;
  onBrandingSaved: (link: LinkDTO) => void;
}) {
  const [dark, setDark] = React.useState(link.qrDarkColor || DEFAULT_DARK);
  const [light, setLight] = React.useState(link.qrLightColor || DEFAULT_LIGHT);
  const [logoUrl, setLogoUrl] = React.useState(link.qrLogoUrl || "");
  const [frameText, setFrameText] = React.useState(link.qrFrameText || "");
  const [preview, setPreview] = React.useState({ dark, light, logoUrl, frameText });
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setDark(link.qrDarkColor || DEFAULT_DARK);
    setLight(link.qrLightColor || DEFAULT_LIGHT);
    setLogoUrl(link.qrLogoUrl || "");
    setFrameText(link.qrFrameText || "");
    setError(null);
  }, [link.id]);

  React.useEffect(() => {
    const t = setTimeout(() => setPreview({ dark, light, logoUrl, frameText }), PREVIEW_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [dark, light, logoUrl, frameText]);

  const qrParams = new URLSearchParams({ url: shortUrl });
  if (preview.dark !== DEFAULT_DARK) qrParams.set("dark", preview.dark);
  if (preview.light !== DEFAULT_LIGHT) qrParams.set("light", preview.light);
  if (preview.logoUrl.trim()) qrParams.set("logoUrl", preview.logoUrl.trim());
  if (preview.frameText.trim()) qrParams.set("frameText", preview.frameText.trim());
  const qrSrc = `/api/qr?${qrParams.toString()}`;

  const downloadParams = new URLSearchParams(qrParams);
  downloadParams.set("download", "1");

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/links/${link.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          qrDarkColor: dark,
          qrLightColor: light,
          qrLogoUrl: logoUrl.trim() || null,
          qrFrameText: frameText.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save branding.");
        return;
      }
      onBrandingSaved(data.link);
    } catch {
      setError("Could not save branding. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrCode className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            QR code
          </DialogTitle>
          <DialogDescription>Scan to open {shortUrl}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4 py-2">
          <div className="rounded-xl border bg-white p-4 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrSrc}
              alt={`QR code for ${link.slug}`}
              width={220}
              height={220}
              className="h-[220px] w-[220px]"
            />
          </div>

          <div className="grid w-full grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="qr-dark">Foreground</Label>
              <div className="flex items-center gap-2">
                <input
                  id="qr-dark"
                  type="color"
                  value={dark}
                  onChange={(e) => setDark(e.target.value)}
                  className="h-9 w-9 shrink-0 cursor-pointer rounded border border-input bg-background"
                />
                <Input value={dark} onChange={(e) => setDark(e.target.value)} className="h-9 text-xs" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="qr-light">Background</Label>
              <div className="flex items-center gap-2">
                <input
                  id="qr-light"
                  type="color"
                  value={light}
                  onChange={(e) => setLight(e.target.value)}
                  className="h-9 w-9 shrink-0 cursor-pointer rounded border border-input bg-background"
                />
                <Input value={light} onChange={(e) => setLight(e.target.value)} className="h-9 text-xs" />
              </div>
            </div>
          </div>

          <div className="w-full space-y-1.5">
            <Label htmlFor="qr-logo">Logo URL (optional)</Label>
            <Input
              id="qr-logo"
              placeholder="https://example.com/logo.png"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              className="h-9 text-xs"
            />
          </div>

          <div className="w-full space-y-1.5">
            <Label htmlFor="qr-frame">Frame text (optional)</Label>
            <Input
              id="qr-frame"
              placeholder="Scan me"
              maxLength={48}
              value={frameText}
              onChange={(e) => setFrameText(e.target.value)}
              className="h-9 text-xs"
            />
          </div>

          {error && <p className="w-full text-xs text-destructive">{error}</p>}

          <div className="flex w-full gap-2">
            <Button variant="outline" className="flex-1" onClick={handleSave} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save branding"}
            </Button>
            <a href={`/api/qr?${downloadParams.toString()}`} download={`${link.slug}-qr.png`} className="flex-1">
              <Button className="w-full">
                <Download className="h-4 w-4" />
                Download PNG
              </Button>
            </a>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
