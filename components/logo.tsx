import { Activity } from "lucide-react";

export function Logo({ className }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className ?? ""}`}>
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 text-white shadow-sm shadow-emerald-500/30">
        <Activity className="h-5 w-5" strokeWidth={2.5} />
      </div>
      <div className="flex flex-col leading-none">
        <span className="text-[15px] font-bold tracking-tight text-foreground">LifeHealth</span>
        <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
          Link Studio
        </span>
      </div>
    </div>
  );
}
