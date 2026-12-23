"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";

const GROUPS: Array<{ name: string; items: string[] }> = [
  { name: "Smileys", items: ["😀", "😄", "😂", "🤣", "😊", "😍", "🥰", "😎", "🤔", "😅", "🙃", "😴", "🤯", "🥳", "😭", "😇", "🫠", "😬"] },
  { name: "Gestures", items: ["👍", "👎", "👏", "🙌", "🙏", "👋", "🤝", "💪", "✌️", "🤞", "👀", "🫶", "👌", "🤙"] },
  { name: "Hearts", items: ["❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "💔", "💯", "✨", "🔥", "⭐", "🎉", "🎊"] },
  { name: "Objects", items: ["☕", "🍕", "🍰", "🎧", "💻", "📱", "📎", "✅", "❌", "⏰", "📅", "🚀", "💡", "🧠"] },
];

export function EmojiPicker({ onPick, onClose }: { onPick: (emoji: string) => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [group, setGroup] = useState(0);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Emoji picker"
      className="pop-in absolute bottom-full left-0 z-20 mb-2 w-72 rounded-2xl border border-line bg-surface p-3 shadow-soft"
    >
      <div className="flex gap-1 rounded-full bg-surface-2 p-1 text-xs font-semibold">
        {GROUPS.map((g, i) => (
          <button
            key={g.name}
            type="button"
            onClick={() => setGroup(i)}
            className={clsx("focus-ring flex-1 rounded-full py-1 transition", group === i ? "bg-surface shadow-sm" : "text-muted hover:text-ink")}
          >
            {g.name}
          </button>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-7 gap-0.5">
        {GROUPS[group].items.map((e) => (
          <button
            key={e}
            type="button"
            onClick={() => onPick(e)}
            aria-label={`Insert ${e}`}
            className="focus-ring flex h-9 items-center justify-center rounded-lg text-xl transition hover:bg-surface-2"
          >
            {e}
          </button>
        ))}
      </div>
    </div>
  );
}
