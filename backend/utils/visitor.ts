// Project: Inkwell
// Location: backend/utils/visitor.ts
// Purpose: Gives every reader a "key" so one reader counts as ONE view of a
// story per day, however many times they refresh. A logged-in reader's key is
// their user id. A visitor's key is a scrambled (hashed) mix of their internet
// address, their browser and a secret, so no address is ever stored.

import { createHash } from "crypto";

export function visitorKeyFor(input: {
  userId: string | null;
  ip: string | undefined;
  userAgent: string | undefined;
  salt: string;
}): string {
  if (input.userId) return `u:${input.userId}`;

  const raw = `${input.salt}|${input.ip ?? "unknown"}|${input.userAgent ?? "unknown"}`;
  return `a:${createHash("sha256").update(raw).digest("hex").slice(0, 32)}`;
}

// Location: backend/utils/visitor.ts
// End of file: visitor.ts