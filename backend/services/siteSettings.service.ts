// Project: Inkwell
// Location: backend/services/siteSettings.service.ts
// Purpose: Site-wide notices stored in the database, so the Super Admin can
// change them without touching code or restarting: an announcement banner, and
// maintenance mode (everyone except admins sees a "back soon" message). The
// current status is remembered for 5 seconds to avoid asking the database on
// every request. Every change is written to the activity log.

import { z } from "zod";
import { prisma } from "../config/prisma";
import type { AuthUser } from "../utils/selects";
import {
  ANNOUNCEMENT_LEVELS,
  type SetAnnouncementInput,
  type SetMaintenanceInput,
} from "../validators/site.validator";

const KEY_ANNOUNCEMENT = "site_announcement";
const KEY_MAINTENANCE = "site_maintenance";
const KEY_MAINTENANCE_MESSAGE = "site_maintenance_message";
const CACHE_MS = 5000;

export const DEFAULT_MAINTENANCE_MESSAGE =
  "Inkwell is being updated. Please try again in a few minutes.";

const storedAnnouncement = z.object({
  text: z.string(),
  level: z.enum(ANNOUNCEMENT_LEVELS),
});

export type SiteStatus = {
  maintenance: boolean;
  maintenanceMessage: string | null;
  announcement: { text: string; level: (typeof ANNOUNCEMENT_LEVELS)[number] } | null;
};

let cache: { value: SiteStatus; expiresAt: number } | null = null;

export async function getSiteStatus(): Promise<SiteStatus> {
  if (cache && cache.expiresAt > Date.now()) return cache.value;

  const rows = await prisma.siteSetting.findMany({
    where: {
      key: { in: [KEY_ANNOUNCEMENT, KEY_MAINTENANCE, KEY_MAINTENANCE_MESSAGE] },
    },
    select: { key: true, value: true },
  });
  const byKey = new Map(rows.map((row) => [row.key, row.value] as const));

  let announcement: SiteStatus["announcement"] = null;
  const rawAnnouncement = byKey.get(KEY_ANNOUNCEMENT);
  if (rawAnnouncement) {
    try {
      const parsed = storedAnnouncement.safeParse(JSON.parse(rawAnnouncement));
      if (parsed.success) announcement = parsed.data;
    } catch {
      announcement = null;
    }
  }

  const maintenance = byKey.get(KEY_MAINTENANCE) === "true";
  const value: SiteStatus = {
    maintenance,
    maintenanceMessage: maintenance
      ? (byKey.get(KEY_MAINTENANCE_MESSAGE) ?? DEFAULT_MAINTENANCE_MESSAGE)
      : null,
    announcement,
  };

  cache = { value, expiresAt: Date.now() + CACHE_MS };
  return value;
}

export async function setAnnouncement(
  actor: AuthUser,
  input: SetAnnouncementInput
) {
  await prisma.$transaction([
    input.text === null
      ? prisma.siteSetting.deleteMany({ where: { key: KEY_ANNOUNCEMENT } })
      : prisma.siteSetting.upsert({
          where: { key: KEY_ANNOUNCEMENT },
          create: {
            key: KEY_ANNOUNCEMENT,
            value: JSON.stringify({ text: input.text, level: input.level }),
          },
          update: {
            value: JSON.stringify({ text: input.text, level: input.level }),
          },
        }),
    prisma.adminActionLog.create({
      data: {
        actorId: actor.id,
        action: input.text === null ? "ANNOUNCEMENT_REMOVED" : "ANNOUNCEMENT_SET",
        details: { text: input.text, level: input.level },
      },
    }),
  ]);

  cache = null;
  return { status: await getSiteStatus() };
}

export async function setMaintenance(
  actor: AuthUser,
  input: SetMaintenanceInput
) {
  await prisma.$transaction([
    prisma.siteSetting.upsert({
      where: { key: KEY_MAINTENANCE },
      create: { key: KEY_MAINTENANCE, value: String(input.enabled) },
      update: { value: String(input.enabled) },
    }),
    ...(input.message
      ? [
          prisma.siteSetting.upsert({
            where: { key: KEY_MAINTENANCE_MESSAGE },
            create: { key: KEY_MAINTENANCE_MESSAGE, value: input.message },
            update: { value: input.message },
          }),
        ]
      : []),
    prisma.adminActionLog.create({
      data: {
        actorId: actor.id,
        action: input.enabled ? "MAINTENANCE_ON" : "MAINTENANCE_OFF",
        details: { message: input.message ?? null },
      },
    }),
  ]);

  cache = null;
  return { status: await getSiteStatus() };
}

// Location: backend/services/siteSettings.service.ts
// End of file: siteSettings.service.ts