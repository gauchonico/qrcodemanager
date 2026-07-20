export function VitalLine({ className }: { className?: string }) {
  return (
    <div className={`vital-line text-emerald-500/70 dark:text-emerald-400/60 ${className ?? ""}`}>
      <svg viewBox="0 0 600 60" preserveAspectRatio="none" fill="none">
        <path
          d="M0 30 H60 L75 30 L90 8 L105 52 L120 30 L140 30 H200 L215 30 L230 8 L245 52 L260 30 L280 30 H340 L355 30 L370 8 L385 52 L400 30 L420 30 H480 L495 30 L510 8 L525 52 L540 30 L560 30 H600 L615 30 L630 8 L645 52 L660 30 L680 30 H740 L755 30 L770 8 L785 52 L800 30 L820 30 H880 L895 30 L910 8 L925 52 L940 30 L960 30 H1020 L1035 30 L1050 8 L1065 52 L1080 30 L1100 30 H1160 L1175 30 L1190 8 L1205 52 L1220 30 L1240 30 H1200"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
