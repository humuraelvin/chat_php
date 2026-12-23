"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SendHorizontal, Smile } from "lucide-react";
import { EmojiPicker } from "./emoji-picker";
import { store } from "@/lib/store";

export function Composer({ peerId, peerName }: { peerId: string; peerName: string }) {
  const [text, setText] = useState("");
  const [emoji, setEmoji] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const typingSince = useRef(0);
  const stopTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setText("");
    setEmoji(false);
    ref.current?.focus();
  }, [peerId]);

  const resize = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  }, []);

  useEffect(resize, [text, resize]);

  function signalTyping() {
    const now = Date.now();
    if (now - typingSince.current > 1500) {
      typingSince.current = now;
      store.setTyping(peerId, true);
    }
    if (stopTimer.current) clearTimeout(stopTimer.current);
    stopTimer.current = setTimeout(() => {
      typingSince.current = 0;
      store.setTyping(peerId, false);
    }, 2500);
  }

  function send() {
    const body = text.trim();
    if (!body) return;
    store.send(peerId, body);
    setText("");
    setEmoji(false);
    if (stopTimer.current) clearTimeout(stopTimer.current);
    typingSince.current = 0;
    ref.current?.focus();
  }

  function onKey(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  function insertEmoji(em: string) {
    const el = ref.current;
    if (!el) return setText((t) => t + em);
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const next = text.slice(0, start) + em + text.slice(end);
    setText(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + em.length, start + em.length);
    });
  }

  const closeEmoji = useCallback(() => setEmoji(false), []);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
      className="relative flex items-end gap-2 border-t border-line bg-surface px-3 py-3 sm:px-4"
    >
      <div className="relative">
        {emoji && <EmojiPicker onPick={insertEmoji} onClose={closeEmoji} />}
        <button
          type="button"
          onClick={() => setEmoji((v) => !v)}
          aria-label="Add emoji"
          aria-expanded={emoji}
          className="focus-ring inline-flex h-11 w-11 items-center justify-center rounded-full text-muted transition hover:bg-surface-2 hover:text-ink"
        >
          <Smile className="h-5.5 w-5.5" aria-hidden />
        </button>
      </div>
      <textarea
        ref={ref}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          signalTyping();
        }}
        onKeyDown={onKey}
        rows={1}
        aria-label={`Message ${peerName}`}
        placeholder={`Message ${peerName.split(" ")[0]}…`}
        className="focus-ring scroll-thin max-h-40 min-h-11 flex-1 resize-none rounded-3xl border border-line bg-surface-2 px-4 py-2.5 text-[15px] leading-6 outline-none placeholder:text-muted/70 focus:border-accent"
      />
      <button
        type="submit"
        disabled={!text.trim()}
        aria-label="Send message"
        className="focus-ring grad-accent inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white shadow-soft transition hover:brightness-105 disabled:opacity-40 disabled:shadow-none"
      >
        <SendHorizontal className="h-5 w-5" aria-hidden />
      </button>
    </form>
  );
}
