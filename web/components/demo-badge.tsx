import { Info } from "lucide-react";

export function DemoBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-[11px] font-semibold text-accent ${className}`}
      title="Demo mode: data is stored in your browser"
    >
      <Info className="h-3 w-3" aria-hidden />
      Demo mode
    </span>
  );
}
