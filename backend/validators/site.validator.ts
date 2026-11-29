// Project: Inkwell
// Location: backend/validators/site.validator.ts
// Purpose: Checks the site-wide notices the Super Admin can set: the
// announcement banner shown to everyone, and maintenance mode.

import { z } from "zod";

export const ANNOUNCEMENT_LEVELS = ["info", "warning", "success"] as const;

// text: null removes the announcement.
export const setAnnouncementSchema = z.object({
  text: z.string().trim().min(1).max(300).nullable(),
  level: z.enum(ANNOUNCEMENT_LEVELS).default("info"),
});

export const setMaintenanceSchema = z.object({
  enabled: z.boolean(),
  message: z.string().trim().min(1).max(300).optional(),
});

export type SetAnnouncementInput = z.infer<typeof setAnnouncementSchema>;
export type SetMaintenanceInput = z.infer<typeof setMaintenanceSchema>;

// Location: backend/validators/site.validator.ts
// End of file: site.validator.ts