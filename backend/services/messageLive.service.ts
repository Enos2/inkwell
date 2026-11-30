// Project: Inkwell
// Location: backend/services/messageLive.service.ts
// Purpose: Pushes a new direct message to the other person in the conversation,
// if they have the live stream open. It never throws: a problem here must never
// stop a message from being sent.

import { prisma } from "../config/prisma";
import { publishToUser } from "../utils/liveHub";

type SentMessage = {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: Date;
};

export async function announceNewMessage(
  conversationId: string,
  message: SentMessage
): Promise<void> {
  try {
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      select: { userAId: true, userBId: true },
    });
    if (!conversation) return;

    const recipientId =
      conversation.userAId === message.senderId
        ? conversation.userBId
        : conversation.userAId;

    publishToUser(recipientId, "message", { conversationId, message });
  } catch (error) {
    console.error("Could not announce a new message", error);
  }
}

// Location: backend/services/messageLive.service.ts
// End of file: messageLive.service.ts