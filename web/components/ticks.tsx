import { Check, CheckCheck } from "lucide-react";
import clsx from "clsx";
import type { MessageStatus } from "@/lib/types";

export function Ticks({ status, className }: { status: MessageStatus; className?: string }) {
  const label = status === "seen" ? "Seen" : status === "delivered" ? "Delivered" : "Sent";
  const Icon = status === "sent" ? Check : CheckCheck;
  return (
    <span className={clsx("inline-flex items-center", className)} title={label} aria-label={label}>
      <Icon className={clsx("h-3.5 w-3.5", status === "seen" ? "text-white" : "text-white/55")} aria-hidden />
    </span>
  );
}
