import Link from "next/link";
import { ArrowRight, Bell, CheckCheck, Code2, MessageCircle, Radio, Search, Smile, Users } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { DemoBadge } from "@/components/demo-badge";
import { HeroPreview } from "@/components/hero-preview";

const FEATURES = [
  { icon: Radio, title: "Live presence", text: "See who is online right now. Green dots update the moment a friend opens the app." },
  { icon: MessageCircle, title: "Instant delivery", text: "Messages land in the other person's window immediately, with no page refresh." },
  { icon: CheckCheck, title: "Delivered & seen", text: "Grey ticks when delivered, orange when read, exactly like the messengers you already use." },
  { icon: Users, title: "People list", text: "Every contact with their last message preview, sorted by recent activity." },
  { icon: Search, title: "Quick search", text: "Find anyone by name or email as you type." },
  { icon: Smile, title: "Typing & emoji", text: "Typing indicators, an emoji picker and unread badges keep chats lively." },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[640px] bg-[radial-gradient(60%_50%_at_70%_0%,color-mix(in_oklab,var(--accent)_22%,transparent),transparent_70%),radial-gradient(40%_40%_at_10%_20%,color-mix(in_oklab,#ffb347_25%,transparent),transparent_70%)]" />

      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Logo />
        <nav className="flex items-center gap-2 sm:gap-3">
          <a
            href="https://github.com/humuraelvin/chat_php"
            target="_blank"
            rel="noreferrer"
            className="focus-ring hidden items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-muted transition hover:text-ink sm:inline-flex"
          >
            <Code2 className="h-4 w-4" aria-hidden /> Source
          </a>
          <ThemeToggle />
          <Link
            href="/login"
            className="focus-ring grad-accent inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold whitespace-nowrap text-white shadow-soft transition hover:brightness-105"
          >
            Open chat <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-10 pb-20 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
          <div>
            <DemoBadge className="mb-5" />
            <h1 className="text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-6xl">
              Chat that feels <span className="text-grad">instant</span>, with people who feel close.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              A one-to-one messenger rebuilt from a PHP/MySQL chat app: sign up, see who is online, and talk in real time with
              typing indicators and read receipts. Everything in this demo runs in your browser, so there is nothing to install.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/login?demo=1"
                className="focus-ring grad-accent inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-base font-bold text-white shadow-soft transition hover:brightness-105"
              >
                Continue as demo user <ArrowRight className="h-5 w-5" aria-hidden />
              </Link>
              <Link
                href="/login"
                className="focus-ring inline-flex items-center gap-2 rounded-full border border-line bg-surface px-6 py-3.5 text-base font-semibold transition hover:bg-surface-2"
              >
                Create an account
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              <li className="inline-flex items-center gap-2"><Bell className="h-4 w-4 text-accent" aria-hidden /> Unread badges</li>
              <li className="inline-flex items-center gap-2"><CheckCheck className="h-4 w-4 text-accent" aria-hidden /> Read receipts</li>
              <li className="inline-flex items-center gap-2"><Radio className="h-4 w-4 text-accent" aria-hidden /> Two tabs talk to each other</li>
            </ul>
          </div>
          <HeroPreview />
        </section>

        <section className="border-t border-line bg-surface/60 py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <p className="text-sm font-bold tracking-widest text-accent uppercase">Everything a messenger needs</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">Small app, complete experience.</h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <article key={f.title} className="rounded-3xl border border-line bg-surface p-6 shadow-soft">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                    <f.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-lg font-bold">{f.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{f.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-2">
            <div>
              <p className="text-sm font-bold tracking-widest text-accent uppercase">How the demo works</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Real-time, without a server.</h2>
              <p className="mt-4 leading-relaxed text-muted">
                The original project uses PHP sessions, a MySQL <code className="rounded bg-surface-2 px-1.5 py-0.5 text-sm">messages</code> table
                and AJAX polling every 500 ms. This web demo keeps the same product flows but moves the storage into your browser.
              </p>
            </div>
            <ol className="space-y-4">
              {[
                ["Sign up with a name", "Your avatar is generated from your initials and a gradient you pick. No uploads."],
                ["Open the people list", "Seven contacts with seeded conversations are waiting. Online ones reply when you write to them."],
                ["Open a second tab", "Sign in as another person in a new tab of this browser. Messages, typing and presence sync live via BroadcastChannel."],
                ["Your data stays local", "Accounts and messages live in localStorage. Use \"Reset demo\" in the chat menu to start fresh."],
              ].map(([title, text], i) => (
                <li key={title} className="flex gap-4 rounded-2xl border border-line bg-surface p-5">
                  <span className="grad-accent inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-bold">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <footer className="border-t border-line py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 text-sm text-muted sm:flex-row sm:px-8">
          <span>Real-Time Chat. Built with Next.js, rebuilt from a PHP original by Elvin Humura.</span>
          <a href="https://github.com/humuraelvin/chat_php" className="focus-ring rounded font-semibold hover:text-ink" target="_blank" rel="noreferrer">
            View the code
          </a>
        </div>
      </footer>
    </div>
  );
}
