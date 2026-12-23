export type Gradient = { from: string; to: string };

export type User = {
  id: string;
  name: string;
  email: string;
  initials: string;
  gradient: Gradient;
  kind: "human" | "bot";
  bio: string;
  /** For bots only: whether the simulated contact is currently online. */
  botOnline?: boolean;
  createdAt: number;
};

export type MessageStatus = "sent" | "delivered" | "seen";

export type Message = {
  id: string;
  from: string;
  to: string;
  text: string;
  at: number;
  status: MessageStatus;
};

export type Conversation = {
  peer: User;
  last?: Message;
  unread: number;
  online: boolean;
  lastSeen?: number;
};

export type Theme = "light" | "dark";
