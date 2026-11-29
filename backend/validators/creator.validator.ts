// Project: Inkwell
// Location: backend/validators/adminDirectory.validator.ts
// Purpose: Checks what an admin sends when looking people and stories up: which
// user to open, and the filters for the list of all stories (status, search
// text, writer, featured, page).

import { z } from "zod";

export const directoryUserParamSchema = z.object({
  userId: z.string().min(1).max(40),
});

export const directoryStoriesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(["all", "DRAFT", "PUBLISHED", "HIDDEN"]).default("all"),
  q: z.string().trim().max(100).optional(),
  authorId: z.string().min(1).max(40).optional(),
  featured: z
    .enum(["true", "false"])
    .optional()
    .transform((value) => (value === undefined ? undefined : value === "true")),
});

export type DirectoryStoriesQuery = z.infer<typeof directoryStoriesQuerySchema>;

// Location: backend/validators/adminDirectory.validator.ts
// End of file: adminDirectory.validator.ts