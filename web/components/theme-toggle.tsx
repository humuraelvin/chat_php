"use client";

import { Moon, Sun } from "lucide-react";
import { store, useChatState } from "@/lib/store";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme } = useChatState();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => store.setTheme(next)}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className={`focus-ring inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-muted transition hover:text-ink ${className}`}
    >
      {theme === "dark" ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
    </button>
  );
}
