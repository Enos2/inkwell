// Project: Inkwell
// Location: backend/validators/upload.validator.ts
// Purpose: Checks what a person asks to upload: a profile picture (AVATAR), a
// story or series cover (COVER) or an ad picture (AD).

import { z } from "zod";

export const signUploadSchema = z.object({
  purpose: z.enum(["AVATAR", "COVER", "AD"]),
});

export type UploadPurpose = z.infer<typeof signUploadSchema>["purpose"];

// Location: backend/validators/upload.validator.ts
// End of file: upload.validator.ts