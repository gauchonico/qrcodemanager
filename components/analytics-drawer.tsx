"use client";
import * as React from "react";
import { Laptop, MonitorSmartphone, Smartphone, Tablet, Activity } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { timeAgo } from "@/lib/utils";
import type { AnalyticsDTO, LinkDTO } from "@/lib/types";

const DEVICE_ICONS: Record<string, React.ElementType> = {
  Mobile: Smartphone,
  Desktop: Laptop,
  Tablet: Tablet,
  Other: MonitorSmartphone,
};

function BreakdownList({ items, total }: { items: { name: string; value: number }[]; total: number }) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">No clicks recorded yet.</p>;
  }
  const sorted = [...items].sort((a, b) => b.value - a.value);
  return (
    <div className="space-y-3">
      {sorted.map((item) => {
        const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
        const Icon = DEVICE_ICONS[item.name];
        return (
          <div key={item.name}>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-medium">
                {Icon && <Icon className="h-3.5 w-3.5 text-muted-foreground" />}
                {item.name}
              </span>
              <span className="text-muted-foreground">
                {item.value} · {pct}%
              </span>
            </div>
            <Progress value={pct} />
          </div>
        );
      })}
    </div>
  );
}

export function AnalyticsDrawer({
  link,
  open,
  onOpenChange,
}: {
  link: LinkDTO | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [data, setData] = React.useState<AnalyticsDTO | null>(null);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!open || !link) return;
    setLoading(true);
    setData(null);
    fetch(`/api/links/${link.id}/analytics`)
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, [open, link]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            Link analytics
          </SheetTitle>
          <SheetDescription className="truncate">{link?.longUrl}</SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          <div className="flex items-center justify-between rounded-lg bg-muted/60 px-4 py-3">
            <span className="text-sm text-muted-foreground">Total clicks</span>
            <Badge variant="emerald" className="text-sm">
              {loading ? "…" : data?.totalClicks ?? 0}
            </Badge>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold">Device breakdown</h4>
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            ) : (
              <BreakdownList items={data?.deviceBreakdown ?? []} total={data?.totalClicks ?? 0} />
            )}
          </div>

          <Separator />

          <div>
            <h4 className="mb-3 text-sm font-semibold">Operating system</h4>
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            ) : (
              <BreakdownList items={data?.osBreakdown ?? []} total={data?.totalClicks ?? 0} />
            )}
          </div>

          <Separator />

          <div>
            <h4 className="mb-3 text-sm font-semibold">Recent activity</h4>
            {loading ? (
              <Skeleton className="h-24 w-full" />
            ) : data?.recentEvents.length ? (
              <ul className="space-y-2">
                {data.recentEvents.map((e) => (
                  <li
                    key={e.id}
                    className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
                  >
                    <span className="text-muted-foreground">
                      {e.deviceType} · {e.os} · {e.browser ?? "Unknown"}
                    </span>
                    <span className="text-xs text-muted-foreground">{timeAgo(e.createdAt)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No activity yet — share the link to see clicks appear here.</p>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
