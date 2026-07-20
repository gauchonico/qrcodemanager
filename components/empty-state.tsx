import { LinkIcon } from "lucide-react";

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
        <LinkIcon className="h-6 w-6" />
      </div>
      <div>
        <p className="font-semibold text-foreground">No links yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Create your first LifeHealth short link above to see it — and its QR code — appear here.
        </p>
      </div>
    </div>
  );
}
