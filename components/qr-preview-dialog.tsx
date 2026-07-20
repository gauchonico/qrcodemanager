"use client";
import * as React from "react";
import { Download, QrCode } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function QrPreviewDialog({
  open,
  onOpenChange,
  shortUrl,
  slug,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shortUrl: string;
  slug: string;
}) {
  const qrSrc = `/api/qr?url=${encodeURIComponent(shortUrl)}`;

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
            <img src={qrSrc} alt={`QR code for ${slug}`} width={220} height={220} className="h-[220px] w-[220px]" />
          </div>
          <a href={`/api/qr?url=${encodeURIComponent(shortUrl)}&download=1`} download={`${slug}-qr.png`} className="w-full">
            <Button className="w-full">
              <Download className="h-4 w-4" />
              Download PNG
            </Button>
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}
