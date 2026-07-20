"use client";
import * as React from "react";
import { BarChart3, Check, Copy, ExternalLink, QrCode, Trash2 } from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { formatDate } from "@/lib/utils";
import type { LinkDTO } from "@/lib/types";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-8 w-8"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      title="Copy short link"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
    </Button>
  );
}

export function LinksTable({
  links,
  baseUrl,
  onOpenQr,
  onOpenAnalytics,
  onDelete,
}: {
  links: LinkDTO[];
  baseUrl: string;
  onOpenQr: (link: LinkDTO) => void;
  onOpenAnalytics: (link: LinkDTO) => void;
  onDelete: (link: LinkDTO) => void;
}) {
  if (links.length === 0) return <EmptyState />;

  return (
    <div className="overflow-hidden rounded-xl border border-border/60">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Short link</TableHead>
            <TableHead className="hidden md:table-cell">Destination</TableHead>
            <TableHead className="text-right">Clicks</TableHead>
            <TableHead className="hidden sm:table-cell">Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {links.map((link) => {
            const shortUrl = `${baseUrl}/${link.slug}`;
            return (
              <TableRow key={link.id}>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    <a
                      href={shortUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                    >
                      /{link.slug}
                    </a>
                    <CopyButton text={shortUrl} />
                  </div>
                  {link.title && <p className="mt-0.5 text-xs text-muted-foreground">{link.title}</p>}
                </TableCell>
                <TableCell className="hidden max-w-xs truncate text-muted-foreground md:table-cell">
                  {link.longUrl}
                </TableCell>
                <TableCell className="text-right">
                  <Badge variant="emerald">{link.clicks}</Badge>
                </TableCell>
                <TableCell className="hidden text-muted-foreground sm:table-cell">
                  {formatDate(link.createdAt)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onOpenQr(link)} title="View QR code">
                      <QrCode className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onOpenAnalytics(link)}
                      title="View analytics"
                    >
                      <BarChart3 className="h-3.5 w-3.5" />
                    </Button>
                    <a href={link.longUrl} target="_blank" rel="noopener noreferrer">
                      <Button variant="ghost" size="icon" className="h-8 w-8" title="Open destination">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                    </a>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => onDelete(link)}
                      title="Delete link"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
