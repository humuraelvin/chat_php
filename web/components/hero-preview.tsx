import { CheckCheck, Send, Smile } from "lucide-react";
import { Avatar } from "./avatar";
import { GRADIENTS } from "@/lib/avatar";

export function HeroPreview() {
  return (
    <div className="relative mx-auto w-full max-w-md pb-14 lg:max-w-none">
      <div aria-hidden className="grad-accent absolute -inset-6 -z-10 rounded-[2.5rem] opacity-20 blur-2xl" />
      <div className="float-slow overflow-hidden rounded-[2rem] border border-line bg-surface shadow-soft">
        <div className="flex items-center gap-3 border-b border-line px-5 py-4">
          <Avatar initials="AO" gradient={GRADIENTS[1]} online size="md" />
          <div className="min-w-0">
            <p className="truncate font-bold">Amara Okafor</p>
            <p className="text-xs font-medium text-mint">Online</p>
          </div>
        </div>
        <div className="space-y-3 bg-bg-2 px-5 py-5">
          <Bubble side="in">Hey! Did you get a chance to look at the new onboarding flow?</Bubble>
          <Bubble side="out">Yes, just went through it. The avatar step is really nice.</Bubble>
          <Bubble side="in">Thanks! I was worried the gradient picker was too playful.</Bubble>
          <Bubble side="out">Not at all, it fits the product. Maybe add a random button?</Bubble>
          <div className="flex items-center gap-1 rounded-2xl bg-bubble-in px-3.5 py-2.5 shadow-sm w-fit">
            <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted" />
            <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted" />
            <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted" />
          </div>
        </div>
        <div className="flex items-center gap-2 border-t border-line px-4 py-3">
          <Smile className="h-5 w-5 text-muted" aria-hidden />
          <span className="flex-1 rounded-full bg-surface-2 px-4 py-2 text-sm text-muted">Type a message…</span>
          <span className="grad-accent inline-flex h-9 w-9 items-center justify-center rounded-full text-white">
            <Send className="h-4 w-4" aria-hidden />
          </span>
        </div>
      </div>
      <div className="float-slower absolute bottom-0 -left-4 hidden items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 shadow-soft sm:flex">
        <Avatar initials="DM" gradient={GRADIENTS[2]} online size="sm" />
        <div>
          <p className="text-sm font-bold">Daniel Mugisha</p>
          <p className="text-xs text-muted">Deployed. Can you refresh and confirm?</p>
        </div>
        <span className="grad-accent ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold text-white">2</span>
      </div>
    </div>
  );
}

function Bubble({ side, children }: { side: "in" | "out"; children: React.ReactNode }) {
  if (side === "out")
    return (
      <div className="flex justify-end">
        <div className="grad-accent max-w-[80%] rounded-2xl rounded-br-md px-4 py-2.5 text-sm text-white shadow-sm">
          {children}
          <span className="mt-1 flex items-center justify-end gap-1 text-[10px] text-white/80">
            12:42 <CheckCheck className="h-3 w-3" aria-hidden />
          </span>
        </div>
      </div>
    );
  return (
    <div className="flex">
      <div className="max-w-[80%] rounded-2xl rounded-bl-md bg-bubble-in px-4 py-2.5 text-sm text-bubble-in-ink shadow-sm">
        {children}
        <span className="mt-1 block text-[10px] text-muted">12:40</span>
      </div>
    </div>
  );
}
