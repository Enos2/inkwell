// Project: Inkwell
// Location: frontend/src/lib/adminTools.ts
// Purpose: Small rules used by the admin screens. Which admin ranks the Super Admin
// can hand out (with friendly names), how switching one ability works (an ability
// that matches the rank's normal setting is simply reset; one that differs is
// saved as a special switch for that person), how to turn an activity log entry
// into a readable line, and how to scale the sign-up bars of the dashboard.

import type { AdminRank } from "./types";

export const ASSIGNABLE_RANKS = [
  "SENIOR_ADMIN",
  "AD_MANAGER",
  "MODERATOR",
  "EDITOR",
  "SUPPORT",
] as const;

export const RANK_NAMES: Record<AdminRank, string> = {
  SUPER_ADMIN: "Super Admin",
  SENIOR_ADMIN: "Senior Admin",
  AD_MANAGER: "Ad Manager",
  MODERATOR: "Moderator",
  EDITOR: "Editor",
  SUPPORT: "Support",
};

// "set" saves a special switch for this person. "clear" removes it, so the person
// follows their rank again.
export function overrideAction(
  rankDefaults: Record<string, string[]>,
  rank: string,
  permission: string,
  wanted: boolean
): "set" | "clear" {
  const byDefault = (rankDefaults[rank] ?? []).includes(permission);
  return wanted === byDefault ? "clear" : "set";
}

// Who may use an admin section: "super" means only the Super Admin; a list means
// anyone who has at least one of those abilities. People who are not admins never
// may.
export function canUseSection(
  allow: "super" | readonly string[],
  rank: string | null,
  permissions: readonly string[]
): boolean {
  if (rank === null) return false;
  if (allow === "super") return rank === "SUPER_ADMIN";
  return allow.some((permission) => permissions.includes(permission));
}

export function describeAction(action: string): string {
  const words = action.replace(/_/g, " ").toLowerCase().trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : "Action";
}

// A short, plain-text view of the extra details saved with a log entry.
export function summarizeDetails(details: unknown, max = 140): string {
  if (details === null || details === undefined) return "";
  let text: string;
  try {
    text = typeof details === "string" ? details : JSON.stringify(details);
  } catch {
    return "";
  }
  if (!text || text === "{}" || text === "null") return "";
  return text.length > max ? `${text.slice(0, max)}...` : text;
}

// The height of each sign-up bar as a percentage of the biggest day (at least 4%
// so that a day with sign-ups is always visible; 0 for a quiet day).
export function barHeights(counts: number[]): number[] {
  const biggest = Math.max(0, ...counts);
  if (biggest === 0) return counts.map(() => 0);
  return counts.map((count) =>
    count === 0 ? 0 : Math.max(4, Math.round((count / biggest) * 100))
  );
}

// Location: frontend/src/lib/adminTools.ts
// End of file: adminTools.ts
