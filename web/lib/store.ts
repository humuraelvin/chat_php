import { useSyncExternalStore } from "react";
import type { Conversation, Message, Theme, User } from "./types";
import { GRADIENTS, initialsOf, uid } from "./avatar";
import { botById, botUsers, pickReply, seedThreadsFor, BOTS } from "./seed";

const KEYS = {
  users: "rtc.users",
  messages: "rtc.messages",
  presence: "rtc.presence",
  seeded: "rtc.seeded",
  theme: "rtc.theme",
  session: "rtc.session",
  greeted: "rtc.greeted",
};

const CHANNEL = "rtc-chat";
const HEARTBEAT_MS = 4000;
const ONLINE_WINDOW_MS = 12000;
const TYPING_TTL_MS = 3500;

export type State = {
  hydrated: boolean;
  users: User[];
  messages: Message[];
  presence: Record<string, number>;
  /** key `${from}:${to}` -> expiry timestamp */
  typing: Record<string, number>;
  sessionId: string | null;
  theme: Theme;
  tick: number;
};

const SERVER_STATE: State = {
  hydrated: false,
  users: [],
  messages: [],
  presence: {},
  typing: {},
  sessionId: null,
  theme: "light",
  tick: 0,
};

type Broadcast =
  | { type: "sync" }
  | { type: "typing"; from: string; to: string; on: boolean }
  | { type: "presence" };

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

class ChatStore {
  private state: State = SERVER_STATE;
  private listeners = new Set<() => void>();
  private channel: BroadcastChannel | null = null;
  private started = false;
  private timers = new Set<ReturnType<typeof setTimeout>>();

  // ---------- lifecycle ----------
  start() {
    if (this.started || typeof window === "undefined") return;
    this.started = true;

    // Ensure simulated contacts exist.
    const users = read<User[]>(KEYS.users, []);
    const bots = botUsers();
    const merged = [...users];
    for (const b of bots) if (!merged.some((u) => u.id === b.id)) merged.push(b);
    write(KEYS.users, merged);

    if ("BroadcastChannel" in window) {
      this.channel = new BroadcastChannel(CHANNEL);
      this.channel.onmessage = (e: MessageEvent<Broadcast>) => this.onBroadcast(e.data);
    }
    window.addEventListener("storage", (e) => {
      if (e.key && e.key.startsWith("rtc.")) this.reload();
    });

    const theme = read<Theme>(KEYS.theme, "light");
    document.documentElement.dataset.theme = theme;

    this.state = {
      ...this.load(),
      hydrated: true,
      theme,
      sessionId: sessionStorage.getItem(KEYS.session),
      typing: {},
      tick: 0,
    };
    this.emit();

    this.beat();
    setInterval(() => this.beat(), HEARTBEAT_MS);
  }

  private load(): Pick<State, "users" | "messages" | "presence"> {
    return {
      users: read<User[]>(KEYS.users, []),
      messages: read<Message[]>(KEYS.messages, []),
      presence: read<Record<string, number>>(KEYS.presence, {}),
    };
  }

  private reload() {
    this.state = { ...this.state, ...this.load() };
    this.emit();
  }

  private persist(partial: Partial<Pick<State, "users" | "messages" | "presence">>) {
    if (partial.users) write(KEYS.users, partial.users);
    if (partial.messages) write(KEYS.messages, partial.messages);
    if (partial.presence) write(KEYS.presence, partial.presence);
    this.state = { ...this.state, ...partial };
    this.emit();
    this.channel?.postMessage({ type: "sync" } satisfies Broadcast);
  }

  private emit() {
    for (const l of this.listeners) l();
  }

  private onBroadcast(msg: Broadcast) {
    if (msg.type === "sync" || msg.type === "presence") this.reload();
    if (msg.type === "typing") this.setTypingLocal(msg.from, msg.to, msg.on);
  }

  private beat() {
    const presence = read<Record<string, number>>(KEYS.presence, {});
    const now = Date.now();
    if (this.state.sessionId) presence[this.state.sessionId] = now;
    // prune stale typing entries
    const typing: Record<string, number> = {};
    for (const [k, v] of Object.entries(this.state.typing)) if (v > now) typing[k] = v;
    write(KEYS.presence, presence);
    this.state = { ...this.state, presence, typing, tick: this.state.tick + 1 };
    this.emit();
    this.channel?.postMessage({ type: "presence" } satisfies Broadcast);
  }

  // ---------- react glue ----------
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  getSnapshot = () => this.state;
  getServerSnapshot = () => SERVER_STATE;

  // ---------- auth ----------
  register(name: string, email: string, gradientIndex: number): { ok: true; user: User } | { ok: false; error: string } {
    const cleanName = name.trim().replace(/\s+/g, " ");
    const cleanEmail = email.trim().toLowerCase();
    if (cleanName.length < 2) return { ok: false, error: "Please enter your name." };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)) return { ok: false, error: "Please enter a valid email address." };
    if (this.state.users.some((u) => u.email === cleanEmail)) return { ok: false, error: "That email is already registered. Try logging in." };
    const user: User = {
      id: uid("u"),
      name: cleanName,
      email: cleanEmail,
      initials: initialsOf(cleanName),
      gradient: GRADIENTS[gradientIndex % GRADIENTS.length],
      kind: "human",
      bio: "New here. Say hi!",
      createdAt: Date.now(),
    };
    this.persist({ users: [...this.state.users, user] });
    this.signIn(user.id);
    return { ok: true, user };
  }

  login(email: string): { ok: true; user: User } | { ok: false; error: string } {
    const cleanEmail = email.trim().toLowerCase();
    const user = this.state.users.find((u) => u.email === cleanEmail && u.kind === "human");
    if (!user) return { ok: false, error: "No account with that email in this browser. Create one instead." };
    this.signIn(user.id);
    return { ok: true, user };
  }

  loginDemo(): User {
    const existing = this.state.users.find((u) => u.email === "you@demo.chat");
    if (existing) {
      this.signIn(existing.id);
      return existing;
    }
    const res = this.register("Demo User", "you@demo.chat", 0);
    if (!res.ok) throw new Error(res.error);
    return res.user;
  }

  private signIn(userId: string) {
    sessionStorage.setItem(KEYS.session, userId);
    this.state = { ...this.state, sessionId: userId };
    // Seed conversations once per user.
    const seeded = read<string[]>(KEYS.seeded, []);
    if (!seeded.includes(userId)) {
      write(KEYS.seeded, [...seeded, userId]);
      this.persist({ messages: [...this.state.messages, ...seedThreadsFor(userId)] });
    }
    this.beat();
  }

  logout() {
    const id = this.state.sessionId;
    sessionStorage.removeItem(KEYS.session);
    const presence = { ...this.state.presence };
    if (id) delete presence[id];
    this.state = { ...this.state, sessionId: null };
    this.persist({ presence });
    for (const t of this.timers) clearTimeout(t);
    this.timers.clear();
  }

  resetDemo() {
    for (const k of Object.values(KEYS)) localStorage.removeItem(k);
    sessionStorage.clear();
    window.location.href = "/";
  }

  setTheme(theme: Theme) {
    write(KEYS.theme, theme);
    document.documentElement.dataset.theme = theme;
    this.state = { ...this.state, theme };
    this.emit();
  }

  // ---------- derived ----------
  me(): User | null {
    return this.state.users.find((u) => u.id === this.state.sessionId) ?? null;
  }

  isOnline(user: User): boolean {
    if (user.kind === "bot") return !!user.botOnline;
    const beat = this.state.presence[user.id];
    return !!beat && Date.now() - beat < ONLINE_WINDOW_MS;
  }

  lastSeen(user: User): number | undefined {
    if (user.kind === "bot") return user.botOnline ? undefined : Date.now() - (user.id === "bot_kenji" ? 2 : 9) * 3600_000;
    return this.state.presence[user.id];
  }

  isTyping(from: string, to: string): boolean {
    const exp = this.state.typing[`${from}:${to}`];
    return !!exp && exp > Date.now();
  }

  conversations(meId: string, query = ""): Conversation[] {
    const q = query.trim().toLowerCase();
    const list: Conversation[] = this.state.users
      .filter((u) => u.id !== meId)
      .filter((u) => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
      .map((peer) => {
        let last: Message | undefined;
        let unread = 0;
        for (const m of this.state.messages) {
          const mine = m.from === meId && m.to === peer.id;
          const theirs = m.from === peer.id && m.to === meId;
          if (!mine && !theirs) continue;
          if (!last || m.at > last.at) last = m;
          if (theirs && m.status !== "seen") unread++;
        }
        return { peer, last, unread, online: this.isOnline(peer), lastSeen: this.lastSeen(peer) };
      });
    return list.sort((a, b) => {
      if (a.last && b.last) return b.last.at - a.last.at;
      if (a.last) return -1;
      if (b.last) return 1;
      return Number(b.online) - Number(a.online) || a.peer.name.localeCompare(b.peer.name);
    });
  }

  thread(meId: string, peerId: string): Message[] {
    return this.state.messages
      .filter((m) => (m.from === meId && m.to === peerId) || (m.from === peerId && m.to === meId))
      .sort((a, b) => a.at - b.at);
  }

  // ---------- messaging ----------
  send(to: string, text: string) {
    const me = this.state.sessionId;
    const body = text.trim();
    if (!me || !body) return;
    const peer = this.state.users.find((u) => u.id === to);
    if (!peer) return;
    const msg: Message = {
      id: uid("m"),
      from: me,
      to,
      text: body,
      at: Date.now(),
      status: peer.kind === "human" && this.isOnline(peer) ? "delivered" : "sent",
    };
    this.persist({ messages: [...this.state.messages, msg] });
    this.setTyping(to, false);
    if (peer.kind === "bot") this.botRespond(peer, msg);
  }

  private updateMessage(id: string, patch: Partial<Message>) {
    const messages = this.state.messages.map((m) => (m.id === id ? { ...m, ...patch } : m));
    this.persist({ messages });
  }

  markSeen(peerId: string) {
    const me = this.state.sessionId;
    if (!me) return;
    let changed = false;
    const messages = this.state.messages.map((m) => {
      if (m.from === peerId && m.to === me && m.status !== "seen") {
        changed = true;
        return { ...m, status: "seen" as const };
      }
      return m;
    });
    if (changed) this.persist({ messages });
  }

  /** Human users: delivered when the recipient's tab receives it. */
  acknowledgeDelivered(meId: string) {
    let changed = false;
    const messages = this.state.messages.map((m) => {
      if (m.to === meId && m.status === "sent") {
        const from = this.state.users.find((u) => u.id === m.from);
        if (from?.kind === "human") {
          changed = true;
          return { ...m, status: "delivered" as const };
        }
      }
      return m;
    });
    if (changed) this.persist({ messages });
  }

  setTyping(to: string, on: boolean) {
    const me = this.state.sessionId;
    if (!me) return;
    this.channel?.postMessage({ type: "typing", from: me, to, on } satisfies Broadcast);
  }

  private setTypingLocal(from: string, to: string, on: boolean) {
    const typing = { ...this.state.typing };
    const key = `${from}:${to}`;
    if (on) typing[key] = Date.now() + TYPING_TTL_MS;
    else delete typing[key];
    this.state = { ...this.state, typing };
    this.emit();
  }

  private later(ms: number, fn: () => void) {
    const t = setTimeout(() => {
      this.timers.delete(t);
      fn();
    }, ms);
    this.timers.add(t);
  }

  private botRespond(bot: User, incoming: Message) {
    const me = incoming.from;
    if (!bot.botOnline) return; // offline contacts leave a single tick
    this.later(350 + Math.random() * 300, () => this.updateMessage(incoming.id, { status: "delivered" }));
    this.later(900 + Math.random() * 500, () => {
      // mark all my messages to this bot as seen
      const messages = this.state.messages.map((m) =>
        m.from === me && m.to === bot.id && m.status !== "seen" ? { ...m, status: "seen" as const } : m,
      );
      this.persist({ messages });
      this.setTypingLocal(bot.id, me, true);
    });
    const typingFor = 1400 + Math.min(incoming.text.length * 25, 1800) + Math.random() * 600;
    this.later(1100 + typingFor, () => {
      this.setTypingLocal(bot.id, me, false);
      const previous = this.state.messages
        .filter((m) => m.from === bot.id && m.to === me)
        .slice(-6)
        .map((m) => m.text);
      const reply: Message = {
        id: uid("m"),
        from: bot.id,
        to: me,
        text: pickReply(bot.id, incoming.text, previous),
        at: Date.now(),
        status: "delivered",
      };
      this.persist({ messages: [...this.state.messages, reply] });
    });
  }

  /** Once per browser session, an online contact says hello so unread badges and incoming messages can be seen. */
  scheduleGreeting() {
    const me = this.state.sessionId;
    if (!me || sessionStorage.getItem(KEYS.greeted)) return;
    sessionStorage.setItem(KEYS.greeted, "1");
    const candidates = BOTS.filter((b) => b.online && b.greetings.length);
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    if (!pick) return;
    this.later(7000, () => {
      if (this.state.sessionId !== me) return;
      this.setTypingLocal(pick.id, me, true);
      this.later(1800, () => {
        this.setTypingLocal(pick.id, me, false);
        const bot = botById(pick.id);
        const text = bot?.greetings[0] ?? "Hey!";
        this.persist({
          messages: [...this.state.messages, { id: uid("m"), from: pick.id, to: me, text, at: Date.now(), status: "delivered" }],
        });
      });
    });
  }
}

export const store = new ChatStore();

export function useChatState(): State {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}
