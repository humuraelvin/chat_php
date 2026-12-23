import { format, formatDistanceToNowStrict, isSameDay, isToday, isYesterday } from "date-fns";

export function timeOf(ts: number): string {
  return format(ts, "HH:mm");
}

export function listTime(ts: number): string {
  const d = new Date(ts);
  if (isToday(d)) return format(d, "HH:mm");
  if (isYesterday(d)) return "Yesterday";
  return format(d, "d MMM");
}

export function dayLabel(ts: number): string {
  const d = new Date(ts);
  if (isToday(d)) return "Today";
  if (isYesterday(d)) return "Yesterday";
  return format(d, "EEEE, d MMMM");
}

export function sameDay(a: number, b: number): boolean {
  return isSameDay(a, b);
}

export function lastSeenLabel(ts?: number): string {
  if (!ts) return "Offline";
  return `Last seen ${formatDistanceToNowStrict(ts, { addSuffix: true })}`;
}
