// Project: Inkwell
// Location: backend/tests/reportRules.test.ts
// Purpose: What reports and moderation actions accept.

import { describe, expect, it } from "vitest";
import {
  createReportSchema,
  resolveReportSchema,
  suspendUserSchema,
} from "../validators/moderation.validator";

const report = { targetType: "STORY", targetId: "abc", category: "SPAM" };

describe("report rules", () => {
  it("accepts a simple report", () => {
    expect(createReportSchema.safeParse(report).success).toBe(true);
  });

  it("asks for a description when the reason is Other", () => {
    expect(createReportSchema.safeParse({ ...report, category: "OTHER" }).success).toBe(false);
    expect(createReportSchema.safeParse({ ...report, category: "OTHER", details: "Something is wrong here" }).success).toBe(true);
  });

  it("needs a reason and a sensible length to suspend someone", () => {
    expect(suspendUserSchema.safeParse({ reason: "", days: 7 }).success).toBe(false);
    expect(suspendUserSchema.safeParse({ reason: "Repeated spam", days: 1000 }).success).toBe(false);
  });

  it("leaves similar reports open unless told otherwise", () => {
    expect(resolveReportSchema.parse({ decision: "DISMISSED" }).closeSimilar).toBe(false);
  });
});
