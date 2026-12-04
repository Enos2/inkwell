// Project: Inkwell
// Location: backend/validators/creator.validator.ts
// Purpose: Checks what a writer sends to the analytics addresses: how many days
// to look back (7 to 90, default 30) and which story.

import { z } from "zod";

export const analyticsQuerySchema = z.object({
  days: z.coerce.number().int().min(7).max(90).default(30),
});

export const analyticsStoryParamSchema = z.object({
  storyId: z.string().min(1).max(40),
});

// Location: backend/validators/creator.validator.ts
// End of file: creator.validator.ts
