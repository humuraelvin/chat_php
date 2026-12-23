"use client";

import { Fragment, useEffect, useLayoutEffect, useRef } from "react";
import { ArrowLeft } from "lucide-react";
import clsx from "clsx";
import { Avatar } from "./avatar";
import { Ticks } from "./ticks";
import { Composer } from "./composer";
import { dayLabel, lastSeenLabel, sameDay, timeOf } from "@/lib/format";
import type { Message, User } from "@/lib/types";

type Props = {
  me: User;
  peer: User;
  online: boolean;
  lastSeen?: number;
  typing: boolean;
  messages: Message[];
  onBack: () => void;
};

export function Thread({ me, peer, online, lastSeen, typing, messages, onBack }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);

  useLayoutEffect(() => {
    const el = box.current;
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight;
  }, [messages.length, typing, peer.id]);

  useEffect(() => {
    stickToBottom.current = true;
    const el = box.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [peer.id]);

  function onScroll() {
    const el = box.current;
    if (!el) return;
    stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  }

  return (
    <section className="flex h-full min-h-0 flex-col bg-bg-2" aria-label={`Conversation with ${peer.name}`}>
      <header className="flex items-center gap-3 border-b border-line bg-surface px-3 py-3 sm:px-5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to people"
          className="focus-ring -ml-1 inline-flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-ink md:hidden"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden />
        </button>
        <Avatar initials={peer.initials} gradient={peer.gradient} online={online} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-bold">{peer.name}</h2>
          <p className={clsx("truncate text-xs font-medium", typing ? "text-mint" : online ? "text-mint" : "text-muted")}>
            {typing ? "typing…" : online ? "Online" : lastSeenLabel(lastSeen)}
          </p>
        </div>
        <p className="hidden max-w-[260px] truncate text-xs text-muted lg:block" title={peer.bio}>
          {peer.bio}
        </p>
      </header>

      <div ref={box} onScroll={onScroll} className="scroll-thin min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-6" role="log" aria-live="polite">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <Avatar initials={peer.initials} gradient={peer.gradient} size="xl" />
            <p className="mt-4 text-lg font-bold">{peer.name}</p>
            <p className="mt-1 max-w-xs text-sm text-muted">{peer.bio}</p>
            <p className="mt-4 rounded-full bg-surface px-4 py-2 text-xs font-semibold text-muted shadow-sm">
              No messages yet. Once you send a message it will appear here.
            </p>
          </div>
        ) : (
          <ol className="mx-auto max-w-3xl space-y-1.5">
            {messages.map((m, i) => {
              const prev = messages[i - 1];
              const next = messages[i + 1];
              const mine = m.from === me.id;
              const newDay = !prev || !sameDay(prev.at, m.at);
              const firstOfGroup = newDay || !prev || prev.from !== m.from || m.at - prev.at > 5 * 60_000;
              const lastOfGroup = !next || next.from !== m.from || next.at - m.at > 5 * 60_000 || !sameDay(next.at, m.at);
              return (
                <Fragment key={m.id}>
                  {newDay && (
                    <li className="flex justify-center py-3" aria-label={dayLabel(m.at)}>
                      <span className="rounded-full bg-surface px-3 py-1 text-[11px] font-semibold text-muted shadow-sm">{dayLabel(m.at)}</span>
                    </li>
                  )}
                  <li className={clsx("flex items-end gap-2", mine ? "justify-end" : "justify-start", firstOfGroup && !newDay && "pt-2")}>
                    {!mine && (
                      <span className="w-8 shrink-0">
                        {lastOfGroup && <Avatar initials={peer.initials} gradient={peer.gradient} size="sm" />}
                      </span>
                    )}
                    <div
                      className={clsx(
                        "pop-in max-w-[78%] px-4 py-2.5 text-[15px] leading-relaxed break-words whitespace-pre-wrap shadow-sm sm:max-w-[70%]",
                        mine
                          ? clsx("grad-accent rounded-3xl text-white", lastOfGroup ? "rounded-br-md" : "rounded-br-3xl")
                          : clsx("rounded-3xl bg-bubble-in text-bubble-in-ink", lastOfGroup ? "rounded-bl-md" : "rounded-bl-3xl"),
                      )}
                    >
                      {m.text}
                      <span className={clsx("mt-1 flex items-center gap-1 text-[10px] leading-none", mine ? "justify-end text-white/80" : "text-muted")}>
                        <time dateTime={new Date(m.at).toISOString()}>{timeOf(m.at)}</time>
                        {mine && <Ticks status={m.status} />}
                      </span>
                    </div>
                  </li>
                </Fragment>
              );
            })}
            {typing && (
              <li className="flex items-end gap-2 pt-2">
                <span className="w-8 shrink-0">
                  <Avatar initials={peer.initials} gradient={peer.gradient} size="sm" />
                </span>
                <div className="pop-in flex items-center gap-1 rounded-3xl rounded-bl-md bg-bubble-in px-4 py-3.5 shadow-sm" aria-label={`${peer.name} is typing`}>
                  <span className="typing-dot h-2 w-2 rounded-full bg-muted" />
                  <span className="typing-dot h-2 w-2 rounded-full bg-muted" />
                  <span className="typing-dot h-2 w-2 rounded-full bg-muted" />
                </div>
              </li>
            )}
          </ol>
        )}
      </div>

      <Composer peerId={peer.id} peerName={peer.name} />
    </section>
  );
}
