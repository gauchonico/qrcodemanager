"use client";
import * as React from "react";
import { Link2, MousePointerClick, QrCode, TrendingUp } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { VitalLine } from "@/components/vital-line";
import { StatCard } from "@/components/stat-card";
import { UrlForm } from "@/components/url-form";
import { LinksTable } from "@/components/links-table";
import { QrPreviewDialog } from "@/components/qr-preview-dialog";
import { AnalyticsDrawer } from "@/components/analytics-drawer";
import type { LinkDTO } from "@/lib/types";

export function Dashboard({ initialLinks }: { initialLinks: LinkDTO[] }) {
  const [links, setLinks] = React.useState<LinkDTO[]>(initialLinks);
  const [baseUrl, setBaseUrl] = React.useState("");
  const [toast, setToast] = React.useState<{ type: "success" | "error"; message: string } | null>(null);

  const [qrLink, setQrLink] = React.useState<LinkDTO | null>(null);
  const [qrOpen, setQrOpen] = React.useState(false);

  const [analyticsLink, setAnalyticsLink] = React.useState<LinkDTO | null>(null);
  const [analyticsOpen, setAnalyticsOpen] = React.useState(false);

  React.useEffect(() => {
    setBaseUrl(window.location.origin);
  }, []);

  React.useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  function handleCreated(link: LinkDTO) {
    setLinks((prev) => [link, ...prev]);
    setToast({ type: "success", message: `Short link /${link.slug} created` });
    setQrLink(link);
    setQrOpen(true);
  }

  async function handleDelete(link: LinkDTO) {
    const prev = links;
    setLinks((cur) => cur.filter((l) => l.id !== link.id));
    const res = await fetch(`/api/links/${link.id}`, { method: "DELETE" });
    if (!res.ok) {
      setLinks(prev);
      setToast({ type: "error", message: "Could not delete link. Please try again." });
    } else {
      setToast({ type: "success", message: `Deleted /${link.slug}` });
    }
  }

  const totalClicks = links.reduce((sum, l) => sum + l.clicks, 0);
  const avgClicks = links.length ? (totalClicks / links.length).toFixed(1) : "0";

  return (
    <div className="min-h-screen">
      <header className="border-b border-border/60">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Logo />
          <ThemeToggle />
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 pb-2 pt-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
          Link Studio
        </p>
        <h1 className="mt-2 max-w-xl text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Every link, a healthier signal.
        </h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">
          Shorten LifeHealth campaign links, generate scannable QR codes, and monitor patient engagement in real time.
        </p>
      </section>

      <div className="mx-auto max-w-6xl px-6">
        <VitalLine />
      </div>

      <main className="mx-auto max-w-6xl space-y-8 px-6 pb-20 pt-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Total links" value={links.length} icon={Link2} />
          <StatCard label="Total clicks" value={totalClicks} icon={MousePointerClick} accent="slate" />
          <StatCard label="Avg. clicks / link" value={avgClicks} icon={TrendingUp} />
        </div>

        <UrlForm onCreated={handleCreated} />

        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold">Your links</h2>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <QrCode className="h-3.5 w-3.5" /> Tap the QR icon to preview &amp; download
            </span>
          </div>
          <LinksTable
            links={links}
            baseUrl={baseUrl}
            onOpenQr={(link) => {
              setQrLink(link);
              setQrOpen(true);
            }}
            onOpenAnalytics={(link) => {
              setAnalyticsLink(link);
              setAnalyticsOpen(true);
            }}
            onDelete={handleDelete}
          />
        </div>
      </main>

      {qrLink && (
        <QrPreviewDialog
          open={qrOpen}
          onOpenChange={setQrOpen}
          link={qrLink}
          shortUrl={`${baseUrl}/${qrLink.slug}`}
          onBrandingSaved={(updated) => {
            setQrLink(updated);
            setLinks((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
            setToast({ type: "success", message: "QR branding saved" });
          }}
        />
      )}

      <AnalyticsDrawer link={analyticsLink} open={analyticsOpen} onOpenChange={setAnalyticsOpen} />

      {toast && (
        <div
          className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg px-4 py-2.5 text-sm font-medium shadow-lg ${
            toast.type === "success"
              ? "bg-emerald-600 text-white"
              : "bg-destructive text-destructive-foreground"
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
