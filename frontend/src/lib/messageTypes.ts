// Project: Inkwell
// Location: frontend/src/lib/messageTypes.ts
// Purpose: The shapes of the information the backend sends for direct messages
// (see API.md): one message, the inbox list and one conversation.

import type { Person } from "./types";

export type MessageData = {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: string;
};

export type ConversationItem = {
  id: string;
  otherUser: Person;
  lastMessage: {
    id: string;
    body: string;
    senderId: string;
    createdAt: string;
  } | null;
  unreadCount: number;
  lastMessageAt: string;
};

// Messages come newest first.
export type ConversationReply = {
  conversationId: string;
  otherUser: Person;
  blockedByMe: boolean;
  messages: MessageData[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
};

// Location: frontend/src/lib/messageTypes.ts
// End of file: messageTypes.ts
