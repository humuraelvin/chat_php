"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle } from "lucide-react";
import clsx from "clsx";
import { Sidebar } from "./sidebar";
import { Thread } from "./thread";
import { store, useChatState } from "@/lib/store";

export function Messenger() {
  const router = useRouter();
  const state = useChatState();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const me = state.hydrated ? state.users.find((u) => u.id === state.sessionId) ?? null : null;

  useEffect(() => {
    if (state.hydrated && !state.sessionId) router.replace("/login");
  }, [state.hydrated, state.sessionId, router]);

  useEffect(() => {
    if (me) {
      store.acknowledgeDelivered(me.id);
      store.scheduleGreeting();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me?.id, state.messages]);

  // Derived data is cheap for a demo-sized store, so it is recomputed on every snapshot.
  const conversations = me ? store.conversations(me.id, query) : [];
  const typingFrom = new Set<string>();
  if (me) {
    for (const [k, exp] of Object.entries(state.typing)) {
      const [from, to] = k.split(":");
      if (to === me.id && exp > Date.now()) typingFrom.add(from);
    }
  }

  const peer = selectedId ? state.users.find((u) => u.id === selectedId) ?? null : null;
  const thread = me && peer ? store.thread(me.id, peer.id) : [];

  // Mark incoming messages as seen while the thread is open and the tab is visible.
  useEffect(() => {
    if (!me || !peer) return;
    function mark() {
      if (document.visibilityState === "visible" && peer) store.markSeen(peer.id);
    }
    mark();
    document.addEventListener("visibilitychange", mark);
    window.addEventListener("focus", mark);
    return () => {
      document.removeEventListener("visibilitychange", mark);
      window.removeEventListener("focus", mark);
    };
  }, [me, peer, thread.length]);

  const unreadTotal = conversations.reduce((n, c) => n + c.unread, 0);
  useEffect(() => {
    document.title = unreadTotal > 0 ? `(${unreadTotal}) Messages | Real-Time Chat` : "Messages | Real-Time Chat";
  }, [unreadTotal]);

  if (!state.hydrated || !me) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="flex items-center gap-3 text-muted">
          <span className="grad-accent h-3 w-3 animate-pulse rounded-full" />
          <span className="text-sm font-semibold">Loading your chats…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-dvh overflow-hidden md:p-4 lg:p-6">
      <div className="mx-auto grid h-full max-w-[1400px] grid-cols-1 overflow-hidden bg-surface md:grid-cols-[340px_1fr] md:rounded-[2rem] md:border md:border-line md:shadow-soft lg:grid-cols-[380px_1fr]">
        <div className={clsx("h-full min-h-0 md:border-r md:border-line", peer ? "hidden md:block" : "block")}>
          <Sidebar
            me={me}
            conversations={conversations}
            typingFrom={typingFrom}
            selectedId={selectedId}
            query={query}
            onQuery={setQuery}
            onSelect={setSelectedId}
            onLogout={() => {
              store.logout();
              router.replace("/login");
            }}
            onReset={() => store.resetDemo()}
          />
        </div>
        <div className={clsx("h-full min-h-0", peer ? "block" : "hidden md:block")}>
          {peer ? (
            <Thread
              me={me}
              peer={peer}
              online={store.isOnline(peer)}
              lastSeen={store.lastSeen(peer)}
              typing={typingFrom.has(peer.id)}
              messages={thread}
              onBack={() => setSelectedId(null)}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center bg-bg-2 px-6 text-center">
              <span className="grad-accent inline-flex h-16 w-16 items-center justify-center rounded-3xl text-white shadow-soft">
                <MessageCircle className="h-8 w-8" aria-hidden />
              </span>
              <h2 className="mt-5 text-xl font-extrabold tracking-tight">Pick a conversation</h2>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
                Choose someone from the list to start chatting. Contacts with a green dot are online and will reply right away.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
