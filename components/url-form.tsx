"use client";
import * as React from "react";
import { Link2, Loader2, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { LinkDTO } from "@/lib/types";

export function UrlForm({ onCreated }: { onCreated: (link: LinkDTO) => void }) {
  const [longUrl, setLongUrl] = React.useState("");
  const [customSlug, setCustomSlug] = React.useState("");
  const [title, setTitle] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ longUrl, customSlug: customSlug || undefined, title: title || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      onCreated(data.link);
      setLongUrl("");
      setCustomSlug("");
      setTitle("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Wand2 className="h-4 w-4" />
          </div>
          <CardTitle className="text-base">Create a short link</CardTitle>
        </div>
        <CardDescription>Paste a destination URL — we&apos;ll generate a short link and a scannable QR code instantly.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="longUrl">Destination URL</Label>
            <div className="relative">
              <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="longUrl"
                placeholder="https://lifehealth.com/patient-portal/appointments"
                value={longUrl}
                onChange={(e) => setLongUrl(e.target.value)}
                required
                className="pl-9"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="customSlug">
                Custom slug <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="customSlug"
                placeholder="wellness-week"
                value={customSlug}
                onChange={(e) => setCustomSlug(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="title">
                Label <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="title"
                placeholder="Q3 Wellness Campaign"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
          )}

          <Button type="submit" disabled={loading} className="w-full sm:w-auto">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Generating…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> Shorten &amp; generate QR
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
