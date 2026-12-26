// Project: Inkwell
// Location: backend/tests/daily.test.ts
// Purpose: The day-by-day counting behind the analytics charts.

import { describe, expect, it } from "vitest";
import { bucketByDay, fillSeries, lastDays, sumByDay } from "../utils/daily";

const noon = (day: string) => new Date(`${day}T12:00:00Z`);

describe("daily counting", () => {
  it("lists days oldest first, ending today", () => {
    expect(lastDays(3, noon("2026-03-01"))).toEqual(["2026-02-27", "2026-02-28", "2026-03-01"]);
  });

  it("counts events on each day", () => {
    const counts = bucketByDay([noon("2026-01-01"), noon("2026-01-01"), noon("2026-01-02")]);
    expect(counts.get("2026-01-01")).toBe(2);
    expect(counts.get("2026-01-02")).toBe(1);
  });

  it("adds up amounts on each day", () => {
    const sums = sumByDay([
      { date: noon("2026-01-01"), value: 100 },
      { date: noon("2026-01-01"), value: 250 },
    ]);
    expect(sums.get("2026-01-01")).toBe(350);
  });

  it("fills quiet days with zero", () => {
    expect(fillSeries(["2026-01-01", "2026-01-02"], new Map([["2026-01-02", 4]]))).toEqual([
      { day: "2026-01-01", count: 0 },
      { day: "2026-01-02", count: 4 },
    ]);
  });
});
