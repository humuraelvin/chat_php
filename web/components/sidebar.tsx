"use client";

import { useState } from "react";
import { LogOut, MoreVertical, RotateCcw, Search, X } from "lucide-react";
import clsx from "clsx";
import { Avatar } from "./avatar";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { DemoBadge } from "./demo-badge";
import { listTime } from "@/lib/format";
import type { Conversation, User } from "@/lib/types";

type Props = {
  me: User;
  conversations: Conversation[];
  typingFrom: Set<string>;
  selectedId: string | null;
  query: string;
  onQuery: (q: string) => void;
  onSelect: (id: string) => void;
  onLogout: () => void;
  onReset: () => void;
};

export function Sidebar({ me, conversations, typingFrom, selectedId, query, onQuery, onSelect, onLogout, onReset }: Props) {
  const [menu, setMenu] = useState(false);
  const online = conversations.filter((c) => c.online).length;

  return (
    <aside className="flex h-full min-h-0 flex-col bg-surface">
      <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-3">
        <Logo compact />
        <div className="flex items-center gap-1.5">
          <DemoBadge className="hidden sm:inline-flex" />
          <ThemeToggle />
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenu((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={menu}
              aria-label="Account menu"
              className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted hover:text-ink"
            >
              <MoreVertical className="h-4.5 w-4.5" aria-hidden />
            </button>
            {menu && (
              <div role="menu" className="pop-in absolute right-0 z-30 mt-2 w-56 overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-soft">
                <div className="flex items-center gap-3 px-3 py-2.5">
                  <Avatar initials={me.initials} gradient={me.gradient} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{me.name}</p>
                    <p className="truncate text-xs text-muted">{me.email}</p>
                  </div>
                </div>
                <div className="my-1 h-px bg-line" />
                <button
                  role="menuitem"
                  type="button"
                  onClick={() => {
                    setMenu(false);
                    onLogout();
                  }}
                  className="focus-ring flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-surface-2"
                >
                  <LogOut className="h-4 w-4 text-muted" aria-hidden /> Log out
                </button>
                <button
                  role="menuitem"
                  type="button"
                  onClick={() => {
                    setMenu(false);
                    if (confirm("Reset the demo? This clears all accounts and messages stored in this browser.")) onReset();
                  }}
                  className="focus-ring flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-accent hover:bg-accent/10"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden /> Reset demo
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 px-4 pb-3">
        <Avatar initials={me.initials} gradient={me.gradient} size="md" online />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{me.name}</p>
          <p className="text-xs font-medium text-mint">Active now</p>
        </div>
        <span className="rounded-full bg-surface-2 px-2.5 py-1 text-[11px] font-semibold text-muted">{online} online</span>
      </div>

      <div className="px-4 pb-3">
        <label className="relative block">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search people"
            aria-label="Search people"
            className="focus-ring w-full rounded-full border border-line bg-surface-2 py-2.5 pr-9 pl-10 text-sm outline-none placeholder:text-muted/70 focus:border-accent"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQuery("")}
              aria-label="Clear search"
              className="focus-ring absolute top-1/2 right-2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-ink"
            >
              <X className="h-3.5 w-3.5" aria-hidden />
            </button>
          )}
        </label>
      </div>

      <nav aria-label="Conversations" className="scroll-thin min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {conversations.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <p className="font-semibold">No one matches “{query}”</p>
            <p className="mt-1 text-sm text-muted">Try another name or email.</p>
          </div>
        ) : (
          <ul className="space-y-0.5">
            {conversations.map((c) => {
              const selected = c.peer.id === selectedId;
              const typing = typingFrom.has(c.peer.id);
              const mine = c.last?.from === me.id;
              return (
                <li key={c.peer.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(c.peer.id)}
                    aria-current={selected ? "true" : undefined}
                    className={clsx(
                      "focus-ring flex w-full items-center gap-3 rounded-2xl px-2.5 py-2.5 text-left transition",
                      selected ? "bg-accent/10" : "hover:bg-surface-2",
                    )}
                  >
                    <Avatar initials={c.peer.initials} gradient={c.peer.gradient} online={c.online} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className={clsx("truncate font-bold", c.unread && "text-ink")}>{c.peer.name}</span>
                        {c.last && (
                          <span className={clsx("shrink-0 text-[11px] font-medium", c.unread ? "text-accent" : "text-muted")}>
                            {listTime(c.last.at)}
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 flex items-center justify-between gap-2">
                        <span className={clsx("truncate text-[13px]", typing ? "font-semibold text-mint" : c.unread ? "font-semibold text-ink" : "text-muted")}>
                          {typing ? "typing…" : c.last ? `${mine ? "You: " : ""}${c.last.text}` : "No messages yet. Say hello!"}
                        </span>
                        {c.unread > 0 && !typing && (
                          <span className="grad-accent inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-bold text-white">
                            {c.unread}
                          </span>
                        )}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </nav>
      <p className="border-t border-line px-4 py-2.5 text-[11px] leading-snug text-muted">
        Demo mode: accounts and messages are stored in this browser. Open a second tab and log in as someone else to chat live.
      </p>
    </aside>
  );
}
