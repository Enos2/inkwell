// Project: Inkwell
// Location: backend/validators/collaboration.validator.ts
// Purpose: Checks what is sent to the co-author addresses: the username of the
// writer being invited, and the ids and story web address used in the address.
// Never trust what users send.

import { z } from "zod";

const idField = z.string().min(1).max(40);

export const inviteCollaboratorSchema = z.object({
  username: z.string().trim().toLowerCase().min(1).max(20),
});

export const collabStoryParamSchema = z.object({ storyId: idField });

export const collabMemberParamSchema = z.object({
  storyId: idField,
  userId: idField,
});

export const collaborationIdParamSchema = z.object({
  collaborationId: idField,
});

export const collabSlugParamSchema = z.object({
  slug: z.string().min(1).max(100),
});

// Location: backend/validators/collaboration.validator.ts
// End of file: collaboration.validator.ts