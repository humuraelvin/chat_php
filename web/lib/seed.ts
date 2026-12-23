import type { Message, User } from "./types";
import { GRADIENTS, uid } from "./avatar";

type BotSeed = {
  id: string;
  name: string;
  email: string;
  bio: string;
  online: boolean;
  gradient: number;
  /** Seeded conversation, oldest first. "me" = the signed-in user. */
  thread: Array<{ who: "me" | "them"; text: string; minsAgo: number }>;
  replies: string[];
  greetings: string[];
};

export const BOTS: BotSeed[] = [
  {
    id: "bot_amara",
    name: "Amara Okafor",
    email: "amara@realtime.chat",
    bio: "Product designer. Loves coffee and clean grids.",
    online: true,
    gradient: 1,
    thread: [
      { who: "them", text: "Hey! Did you get a chance to look at the new onboarding flow?", minsAgo: 95 },
      { who: "me", text: "Yes, just went through it. The avatar step is really nice.", minsAgo: 90 },
      { who: "them", text: "Thanks! I was worried the gradient picker was too playful.", minsAgo: 88 },
      { who: "me", text: "Not at all, it fits the product. Maybe add a random button?", minsAgo: 85 },
      { who: "them", text: "Great idea, adding it now. I'll ping you when it's live.", minsAgo: 12 },
    ],
    replies: [
      "Love that. Let me sketch something quickly.",
      "Agreed. I'll update the Figma file tonight.",
      "Haha yes, exactly what I was thinking.",
      "Can you send me a screenshot? I want to see the spacing.",
      "Okay, noted! Anything else before I push the changes?",
      "That makes sense. Rounded corners it is.",
    ],
    greetings: ["Hey, you're online! Got a minute to review the new icons?"],
  },
  {
    id: "bot_daniel",
    name: "Daniel Mugisha",
    email: "daniel@realtime.chat",
    bio: "Backend engineer. PHP by day, Rust by night.",
    online: true,
    gradient: 2,
    thread: [
      { who: "me", text: "Morning! Is the messages table migration done?", minsAgo: 240 },
      { who: "them", text: "Done. Added an index on (outgoing_msg_id, incoming_msg_id).", minsAgo: 236 },
      { who: "them", text: "Polling every 500ms is fine for now, but we should move to long polling.", minsAgo: 235 },
      { who: "me", text: "Agreed, let's plan it for next sprint.", minsAgo: 230 },
    ],
    replies: [
      "Sounds good. I'll open a PR in a bit.",
      "Hmm, let me check the logs and get back to you.",
      "Yep, that's exactly the bug I was chasing yesterday.",
      "Should be a quick fix. Give me ten minutes.",
      "Deployed. Can you refresh and confirm?",
      "Ha, classic. Works on my machine.",
    ],
    greetings: ["Quick one: can you test the login flow on your side?"],
  },
  {
    id: "bot_sofia",
    name: "Sofia Martins",
    email: "sofia@realtime.chat",
    bio: "Community manager. Always online, usually on the move.",
    online: true,
    gradient: 4,
    thread: [
      { who: "them", text: "The meetup is confirmed for Thursday at 6pm!", minsAgo: 1500 },
      { who: "me", text: "Perfect, I'll bring the stickers.", minsAgo: 1490 },
      { who: "them", text: "You're the best. See you there!", minsAgo: 1485 },
    ],
    replies: [
      "Yay! That's wonderful news.",
      "I'll share it with the group right away.",
      "Count me in. What time works for you?",
      "Ooh, tell me more!",
      "Perfect, I'll add it to the agenda.",
      "You always have the best ideas.",
    ],
    greetings: ["Hi! Are you joining the community call later today?"],
  },
  {
    id: "bot_kenji",
    name: "Kenji Watanabe",
    email: "kenji@realtime.chat",
    bio: "Mobile developer. Replies slowly, ships fast.",
    online: false,
    gradient: 3,
    thread: [
      { who: "me", text: "Does the Android build handle offline messages yet?", minsAgo: 3000 },
      { who: "them", text: "Not yet, I'm queuing them locally first. Will push tomorrow.", minsAgo: 2990 },
    ],
    replies: ["Back online! Sorry for the delay, what did I miss?"],
    greetings: [],
  },
  {
    id: "bot_lena",
    name: "Lena Fischer",
    email: "lena@realtime.chat",
    bio: "QA lead. If it can break, she will find it.",
    online: true,
    gradient: 5,
    thread: [
      { who: "them", text: "Found an edge case: empty messages were being sent when you hit enter twice.", minsAgo: 60 },
      { who: "me", text: "Good catch, I'll add a trim check.", minsAgo: 58 },
      { who: "them", text: "Also the typing indicator never clears if the tab loses focus.", minsAgo: 40 },
    ],
    replies: [
      "Let me retest that on Safari too.",
      "Confirmed fixed on my end. Nice work.",
      "I filed it as a P2, is that okay?",
      "One more thing: what happens on a very long message?",
      "Looks good. Marking the ticket as verified.",
    ],
    greetings: ["Heads up, I'm starting the regression run now."],
  },
  {
    id: "bot_omar",
    name: "Omar Haddad",
    email: "omar@realtime.chat",
    bio: "Founder. Big on vision, bigger on emojis.",
    online: false,
    gradient: 6,
    thread: [
      { who: "them", text: "Team, the demo went great. Investors loved the real-time feel.", minsAgo: 4400 },
      { who: "me", text: "Amazing! Congrats everyone.", minsAgo: 4390 },
    ],
    replies: ["Just landed. Let's catch up tomorrow morning."],
    greetings: [],
  },
  {
    id: "bot_priya",
    name: "Priya Nair",
    email: "priya@realtime.chat",
    bio: "Data analyst. Charts, dashboards and chai.",
    online: true,
    gradient: 7,
    thread: [
      { who: "them", text: "Daily active users are up 18% since the redesign.", minsAgo: 180 },
      { who: "me", text: "That's huge. Can you share the dashboard?", minsAgo: 170 },
      { who: "them", text: "Sure, sending the link in a sec.", minsAgo: 169 },
    ],
    replies: [
      "Here's the quick summary: retention is up, churn is flat.",
      "I'll pull the numbers and send a chart.",
      "Interesting. Let me double-check the cohort.",
      "Yes! The weekend spike was the newsletter.",
      "Great question. Give me a minute to query it.",
    ],
    greetings: [],
  },
];

export function botUsers(): User[] {
  return BOTS.map((b) => ({
    id: b.id,
    name: b.name,
    email: b.email,
    initials: b.name
      .split(" ")
      .map((p) => p[0])
      .join("")
      .toUpperCase(),
    gradient: GRADIENTS[b.gradient % GRADIENTS.length],
    kind: "bot",
    bio: b.bio,
    botOnline: b.online,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 30,
  }));
}

export function seedThreadsFor(userId: string): Message[] {
  const now = Date.now();
  const out: Message[] = [];
  for (const b of BOTS) {
    for (const m of b.thread) {
      out.push({
        id: uid("m"),
        from: m.who === "me" ? userId : b.id,
        to: m.who === "me" ? b.id : userId,
        text: m.text,
        at: now - m.minsAgo * 60_000,
        status: "seen",
      });
    }
  }
  return out;
}

export function botById(id: string): BotSeed | undefined {
  return BOTS.find((b) => b.id === id);
}

const SMART_REPLIES: Array<{ test: RegExp; replies: string[] }> = [
  { test: /\b(hi|hello|hey|yo|morning|evening)\b/i, replies: ["Hey! How's it going?", "Hello! Good to see you here.", "Hi there! What's up?"] },
  { test: /\?$/, replies: ["Good question. Let me think about it.", "Honestly, I'm not sure yet. Can you give me a bit more context?", "I think so, yes. Want me to check?"] },
  { test: /\b(thanks|thank you|thx)\b/i, replies: ["Anytime!", "You're welcome.", "No problem at all."] },
  { test: /\b(bye|later|see you|goodnight)\b/i, replies: ["Talk soon!", "See you later!", "Bye for now."] },
  { test: /\b(bug|error|broken|crash)\b/i, replies: ["Oh no. Can you share the steps to reproduce?", "I'll take a look right away.", "Is that on the latest build?"] },
  { test: /\b(lol|haha|😂|🤣)/i, replies: ["😂", "Haha, right?", "I can't stop laughing."] },
  { test: /\b(love|great|awesome|nice|cool)\b/i, replies: ["Right? I'm really happy with it.", "Glad you like it!", "🙌"] },
];

export function pickReply(botId: string, incoming: string, previous: string[]): string {
  for (const rule of SMART_REPLIES) {
    if (rule.test.test(incoming)) {
      const pool = rule.replies.filter((r) => !previous.includes(r));
      const pick = (pool.length ? pool : rule.replies)[Math.floor(Math.random() * (pool.length || rule.replies.length))];
      return pick;
    }
  }
  const bot = botById(botId);
  const pool = (bot?.replies ?? ["Got it!"]).filter((r) => !previous.includes(r));
  const src = pool.length ? pool : bot?.replies ?? ["Got it!"];
  return src[Math.floor(Math.random() * src.length)];
}
