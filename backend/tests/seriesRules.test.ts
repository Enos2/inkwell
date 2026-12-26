// Project: Inkwell
// Location: backend/tests/seriesRules.test.ts
// Purpose: What the series forms accept and refuse.

import { describe, expect, it } from "vitest";
import {
  addStoryBodySchema,
  createSeriesSchema,
  updateSeriesSchema,
} from "../validators/series.validator";

describe("series rules", () => {
  it("trims the title and refuses an empty one", () => {
    expect(createSeriesSchema.parse({ title: "  Saga  " }).title).toBe("Saga");
    expect(createSeriesSchema.safeParse({ title: "   " }).success).toBe(false);
  });

  it("only accepts secure cover links", () => {
    expect(createSeriesSchema.safeParse({ title: "Saga", coverUrl: "http://example.com/a.png" }).success).toBe(false);
    expect(createSeriesSchema.safeParse({ title: "Saga", coverUrl: "https://example.com/a.png" }).success).toBe(true);
  });

  it("lets a description be cleared but needs some change", () => {
    expect(updateSeriesSchema.safeParse({ description: null }).success).toBe(true);
    expect(updateSeriesSchema.safeParse({}).success).toBe(false);
  });

  it("refuses a part number below one", () => {
    expect(addStoryBodySchema.safeParse({ order: 0 }).success).toBe(false);
  });
});
