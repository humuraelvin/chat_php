import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="focus-ring inline-flex items-center gap-2.5 rounded-lg font-extrabold tracking-tight">
      <span className="grad-accent inline-flex h-9 w-9 items-center justify-center rounded-xl shadow-sm">
        <svg viewBox="0 0 64 64" className="h-5 w-5" aria-hidden>
          <path d="M18 20h28a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6H30l-9 7v-7h-3a6 6 0 0 1-6-6V26a6 6 0 0 1 6-6z" fill="#fff" />
          <circle cx="24" cy="32" r="2.6" fill="#ff5c39" />
          <circle cx="32" cy="32" r="2.6" fill="#ff5c39" />
          <circle cx="40" cy="32" r="2.6" fill="#ff5c39" />
        </svg>
      </span>
      {!compact && <span className="text-lg whitespace-nowrap">Real-Time Chat</span>}
    </Link>
  );
}
