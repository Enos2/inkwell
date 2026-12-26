// Project: Inkwell
// Location: backend/tests/communityRules.test.ts
// Purpose: What comments, messages and reading progress accept.

import { describe, expect, it } from "vitest";
import { sendMessageSchema } from "../validators/message.validator";
import {
  continueReadingQuerySchema,
  createCommentSchema,
  saveProgressSchema,
} from "../validators/social.validator";

describe("community rules", () => {
  it("refuses empty and oversized comments", () => {
    expect(createCommentSchema.safeParse({ storyId: "a", body: "   " }).success).toBe(false);
    expect(createCommentSchema.safeParse({ storyId: "a", body: "x".repeat(2001) }).success).toBe(false);
  });

  it("tidies the username on a message", () => {
    expect(sendMessageSchema.parse({ username: " Friend ", body: "Hi" }).username).toBe("friend");
  });

  it("keeps reading position between start and end", () => {
    expect(saveProgressSchema.safeParse({ storyId: "a", chapterId: "b", position: 1.2 }).success).toBe(false);
  });

  it("lists at most 20 stories to continue reading", () => {
    expect(continueReadingQuerySchema.safeParse({ limit: "20" }).success).toBe(true);
    expect(continueReadingQuerySchema.safeParse({ limit: "50" }).success).toBe(false);
  });
});
