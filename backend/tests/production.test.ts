// Project: Inkwell
// Location: backend/tests/production.test.ts
// Purpose: Tests for the production features: fair view counting (utils/visitor),
// day-by-day chart helpers (utils/daily), Cloudinary upload signing
// (utils/cloudinary, checked against the examples in Cloudinary's own
// documentation), and the checks for uploads, site notices, analytics and the
// admin directory (validators).

import { describe, expect, it } from "vitest";
import { signCloudinaryParams } from "../utils/cloudinary";
import { bucketByDay, fillSeries, lastDays, sumByDay } from "../utils/daily";
import { visitorKeyFor } from "../utils/visitor";
import {
  directoryStoriesQuerySchema,
  directoryUserParamSchema,
} from "../validators/adminDirectory.validator";
import {
  analyticsQuerySchema,
} from "../validators/creator.validator";
import {
  setAnnouncementSchema,
  setMaintenanceSchema,
} from "../validators/site.validator";
import { signUploadSchema } from "../validators/upload.validator";

describe("visitorKeyFor", () => {
  const base = { ip: "41.90.1.1", userAgent: "Chrome", salt: "secret" };

  it("uses the user id for logged-in readers", () => {
    expect(visitorKeyFor({ ...base, userId: "user1" })).toBe("u:user1");
  });

  it("gives the same key to the same visitor and different keys to different ones", () => {
    const first = visitorKeyFor({ ...base, userId: null });
    expect(first).toMatch(/^a:[0-9a-f]{32}$/);
    expect(visitorKeyFor({ ...base, userId: null })).toBe(first);
    expect(visitorKeyFor({ ...base, userId: null, ip: "41.90.1.2" })).not.toBe(first);
    expect(visitorKeyFor({ ...base, userId: null, userAgent: "Firefox" })).not.toBe(first);
    expect(visitorKeyFor({ ...base, userId: null, salt: "other" })).not.toBe(first);
  });

  it("never contains the visitor's address", () => {
    expect(visitorKeyFor({ ...base, userId: null })).not.toContain("41.90");
    expect(visitorKeyFor({ userId: null, ip: undefined, userAgent: undefined, salt: "s" })).toMatch(/^a:/);
  });
});

describe("daily chart helpers", () => {
  const now = new Date("2026-11-26T15:00:00Z");

  it("lists the last days, oldest first, ending today", () => {
    expect(lastDays(3, now)).toEqual(["2026-11-24", "2026-11-25", "2026-11-26"]);
    expect(lastDays(1, now)).toEqual(["2026-11-26"]);
  });

  it("counts dates and adds amounts per day", () => {
    const dates = [new Date("2026-11-25T01:00:00Z"), new Date("2026-11-25T23:00:00Z"), new Date("2026-11-26T05:00:00Z")];
    expect(bucketByDay(dates).get("2026-11-25")).toBe(2);
    const sums = sumByDay([
      { date: dates[0], value: 100 },
      { date: dates[1], value: 250 },
      { date: dates[2], value: 5 },
    ]);
    expect(sums.get("2026-11-25")).toBe(350);
    expect(sums.get("2026-11-26")).toBe(5);
  });

  it("fills days with nothing with zeros", () => {
    const series = fillSeries(lastDays(3, now), new Map([["2026-11-25", 4]]));
    expect(series).toEqual([
      { day: "2026-11-24", count: 0 },
      { day: "2026-11-25", count: 4 },
      { day: "2026-11-26", count: 0 },
    ]);
  });
});

describe("Cloudinary signing", () => {
  it("matches the example in Cloudinary's documentation", () => {
    const signature = signCloudinaryParams(
      {
        timestamp: 1315060510,
        public_id: "sample_image",
        eager: "w_400,h_300,c_pad|w_260,h_200,c_crop",
      },
      "abcd"
    );
    expect(signature).toBe("bfd09f95f331f558cbd1320e67aa8d488770583e");
  });

  it("matches the documented example with only a timestamp", () => {
    expect(signCloudinaryParams({ timestamp: 1315060510 }, "abcd")).toBe(
      "a21ad0f63beb4de2e5575204b79ab90bffb02c10"
    );
  });

  it("ignores the order the parameters are given in, and the unsigned ones", () => {
    const one = signCloudinaryParams({ folder: "a", timestamp: 1 }, "s");
    const two = signCloudinaryParams({ timestamp: 1, folder: "a" }, "s");
    const withUnsigned = signCloudinaryParams(
      { timestamp: 1, folder: "a", api_key: "k", file: "x", cloud_name: "c", resource_type: "image" },
      "s"
    );
    expect(two).toBe(one);
    expect(withUnsigned).toBe(one);
    expect(signCloudinaryParams({ timestamp: 1, folder: "a" }, "other")).not.toBe(one);
  });
});

describe("production checks", () => {
  it("only allows the three upload purposes", () => {
    expect(signUploadSchema.safeParse({ purpose: "AVATAR" }).success).toBe(true);
    expect(signUploadSchema.safeParse({ purpose: "COVER" }).success).toBe(true);
    expect(signUploadSchema.safeParse({ purpose: "AD" }).success).toBe(true);
    expect(signUploadSchema.safeParse({ purpose: "VIDEO" }).success).toBe(false);
    expect(signUploadSchema.safeParse({}).success).toBe(false);
  });

  it("checks the announcement and maintenance settings", () => {
    expect(setAnnouncementSchema.parse({ text: "  Hello  " })).toEqual({ text: "Hello", level: "info" });
    expect(setAnnouncementSchema.parse({ text: null, level: "warning" }).text).toBeNull();
    expect(setAnnouncementSchema.safeParse({ text: "" }).success).toBe(false);
    expect(setAnnouncementSchema.safeParse({ text: "x".repeat(301) }).success).toBe(false);
    expect(setMaintenanceSchema.safeParse({ enabled: true }).success).toBe(true);
    expect(setMaintenanceSchema.safeParse({ enabled: "yes" }).success).toBe(false);
  });

  it("keeps analytics windows between 7 and 90 days", () => {
    expect(analyticsQuerySchema.parse({}).days).toBe(30);
    expect(analyticsQuerySchema.parse({ days: "7" }).days).toBe(7);
    expect(analyticsQuerySchema.safeParse({ days: 3 }).success).toBe(false);
    expect(analyticsQuerySchema.safeParse({ days: 365 }).success).toBe(false);
  });

  it("checks the admin directory lookups", () => {
    expect(directoryUserParamSchema.safeParse({ userId: "abc" }).success).toBe(true);
    const query = directoryStoriesQuerySchema.parse({ featured: "true", status: "HIDDEN" });
    expect(query).toMatchObject({ featured: true, status: "HIDDEN", page: 1, limit: 20 });
    expect(directoryStoriesQuerySchema.parse({}).featured).toBeUndefined();
    expect(directoryStoriesQuerySchema.safeParse({ status: "DELETED" }).success).toBe(false);
  });
});

// Location: backend/tests/production.test.ts
// End of file: production.test.ts