"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Shuffle, Sparkles } from "lucide-react";
import clsx from "clsx";
import { Logo } from "./logo";
import { Avatar } from "./avatar";
import { ThemeToggle } from "./theme-toggle";
import { DemoBadge } from "./demo-badge";
import { GRADIENTS, initialsOf } from "@/lib/avatar";
import { store, useChatState } from "@/lib/store";

type Mode = "signup" | "login";

export function AuthForm() {
  const router = useRouter();
  const params = useSearchParams();
  const state = useChatState();
  const [mode, setMode] = useState<Mode>("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [gradient, setGradient] = useState(() => Math.floor(Math.random() * GRADIENTS.length));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const demoHandled = useRef(false);

  const humans = state.users.filter((u) => u.kind === "human");

  useEffect(() => {
    if (!state.hydrated || demoHandled.current) return;
    if (params.get("demo") === "1") {
      demoHandled.current = true;
      store.loginDemo();
      router.replace("/chat");
    }
  }, [state.hydrated, params, router]);

  useEffect(() => {
    if (state.hydrated && humans.length > 0 && !params.get("demo")) setMode("login");
    // only decide the initial tab once hydrated
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.hydrated]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = mode === "signup" ? store.register(name, email, gradient) : store.login(email);
    if (!res.ok) {
      setError(res.error);
      setBusy(false);
      return;
    }
    router.push("/chat");
  }

  function demo() {
    setBusy(true);
    store.loginDemo();
    router.push("/chat");
  }

  const initials = initialsOf(name || "You");

  return (
    <div className="relative flex min-h-dvh flex-col">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[480px] bg-[radial-gradient(50%_60%_at_50%_0%,color-mix(in_oklab,var(--accent)_20%,transparent),transparent_70%)]" />
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Logo />
        <ThemeToggle />
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 pb-16">
        <div className="pop-in rounded-[2rem] border border-line bg-surface p-6 shadow-soft sm:p-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-extrabold tracking-tight">{mode === "signup" ? "Create your account" : "Welcome back"}</h1>
            <DemoBadge />
          </div>
          <p className="mt-1.5 text-sm text-muted">
            {mode === "signup" ? "Pick a name and a colour. Your avatar is generated for you." : "Log in with the email you registered in this browser."}
          </p>

          <div role="tablist" aria-label="Sign in or sign up" className="mt-6 grid grid-cols-2 rounded-full bg-surface-2 p-1 text-sm font-semibold">
            {(["signup", "login"] as Mode[]).map((m) => (
              <button
                key={m}
                role="tab"
                type="button"
                aria-selected={mode === m}
                onClick={() => {
                  setMode(m);
                  setError("");
                }}
                className={clsx(
                  "focus-ring rounded-full py-2 transition",
                  mode === m ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink",
                )}
              >
                {m === "signup" ? "Sign up" : "Log in"}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            {mode === "signup" && (
              <>
                <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface-2 p-4">
                  <Avatar initials={initials} gradient={GRADIENTS[gradient]} size="lg" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold">Your avatar</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {GRADIENTS.map((g, i) => (
                        <button
                          key={i}
                          type="button"
                          aria-label={`Colour ${i + 1}`}
                          aria-pressed={gradient === i}
                          onClick={() => setGradient(i)}
                          className={clsx(
                            "focus-ring h-6 w-6 rounded-full transition",
                            gradient === i ? "ring-2 ring-ink ring-offset-2 ring-offset-surface-2" : "hover:scale-110",
                          )}
                          style={{ backgroundImage: `linear-gradient(135deg, ${g.from}, ${g.to})` }}
                        />
                      ))}
                      <button
                        type="button"
                        onClick={() => setGradient((g) => (g + 1 + Math.floor(Math.random() * (GRADIENTS.length - 1))) % GRADIENTS.length)}
                        className="focus-ring inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-muted hover:text-ink"
                      >
                        <Shuffle className="h-3 w-3" aria-hidden /> Random
                      </button>
                    </div>
                  </div>
                </div>
                <Field label="Full name" id="name">
                  <input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    placeholder="Amara Okafor"
                    className={inputCls}
                  />
                </Field>
              </>
            )}
            <Field label="Email address" id="email">
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
                className={inputCls}
                list={mode === "login" ? "known-emails" : undefined}
              />
              {mode === "login" && (
                <datalist id="known-emails">
                  {humans.map((u) => (
                    <option key={u.id} value={u.email}>
                      {u.name}
                    </option>
                  ))}
                </datalist>
              )}
            </Field>
            {mode === "login" && humans.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {humans.slice(0, 4).map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setEmail(u.email)}
                    className="focus-ring inline-flex items-center gap-2 rounded-full border border-line bg-surface-2 py-1 pr-3 pl-1 text-xs font-semibold hover:bg-surface"
                  >
                    <Avatar initials={u.initials} gradient={u.gradient} size="sm" /> {u.name}
                  </button>
                ))}
              </div>
            )}
            {error && (
              <p role="alert" className="rounded-xl border border-accent/30 bg-accent/10 px-3 py-2 text-sm font-medium text-accent">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="focus-ring grad-accent inline-flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-base font-bold text-white shadow-soft transition hover:brightness-105 disabled:opacity-60"
            >
              {mode === "signup" ? "Continue to chat" : "Log in"} <ArrowRight className="h-5 w-5" aria-hidden />
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs font-semibold text-muted">
            <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
          </div>
          <button
            type="button"
            onClick={demo}
            disabled={busy}
            className="focus-ring inline-flex w-full items-center justify-center gap-2 rounded-full border border-line bg-surface-2 py-3 text-sm font-bold transition hover:bg-surface disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4 text-accent" aria-hidden /> Continue as demo user
          </button>
          <p className="mt-5 text-center text-xs leading-relaxed text-muted">
            No password needed. Accounts and messages are stored only in this browser.
          </p>
        </div>
      </main>
    </div>
  );
}

const inputCls =
  "focus-ring w-full rounded-2xl border border-line bg-surface px-4 py-3 text-base outline-none placeholder:text-muted/60 focus:border-accent";

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      {children}
    </div>
  );
}
