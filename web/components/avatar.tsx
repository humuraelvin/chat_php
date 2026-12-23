import clsx from "clsx";
import type { Gradient } from "@/lib/types";

type Props = {
  initials: string;
  gradient: Gradient;
  size?: "sm" | "md" | "lg" | "xl";
  online?: boolean;
  className?: string;
};

const SIZES = {
  sm: "h-8 w-8 text-[11px]",
  md: "h-11 w-11 text-sm",
  lg: "h-14 w-14 text-base",
  xl: "h-24 w-24 text-3xl",
};

const DOTS = {
  sm: "h-2.5 w-2.5 border-[1.5px]",
  md: "h-3 w-3 border-2",
  lg: "h-3.5 w-3.5 border-2",
  xl: "h-5 w-5 border-[3px]",
};

export function Avatar({ initials, gradient, size = "md", online, className }: Props) {
  return (
    <span className={clsx("relative inline-flex shrink-0", className)}>
      <span
        aria-hidden
        className={clsx(
          "inline-flex items-center justify-center rounded-full font-bold tracking-wide text-white shadow-sm select-none",
          SIZES[size],
        )}
        style={{ backgroundImage: `linear-gradient(135deg, ${gradient.from}, ${gradient.to})` }}
      >
        {initials}
      </span>
      {online !== undefined && (
        <span
          className={clsx(
            "absolute right-0 bottom-0 rounded-full border-surface",
            DOTS[size],
            online ? "bg-mint" : "bg-muted/50",
          )}
          title={online ? "Online" : "Offline"}
        />
      )}
    </span>
  );
}
