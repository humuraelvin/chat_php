import type { Gradient } from "./types";

export const GRADIENTS: Gradient[] = [
  { from: "#ff7a59", to: "#ffb347" },
  { from: "#7c5cff", to: "#c084fc" },
  { from: "#06b6d4", to: "#3b82f6" },
  { from: "#10b981", to: "#84cc16" },
  { from: "#f43f5e", to: "#fb923c" },
  { from: "#0ea5e9", to: "#8b5cf6" },
  { from: "#f59e0b", to: "#ef4444" },
  { from: "#14b8a6", to: "#6366f1" },
];

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function gradientFor(seed: string): Gradient {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return GRADIENTS[h % GRADIENTS.length];
}

export function uid(prefix = "id"): string {
  const rnd =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rnd}`;
}
