// Project: Inkwell
// Location: backend/tests/paymentRules.test.ts
// Purpose: What the payment forms accept and refuse.

import { describe, expect, it } from "vitest";
import {
  createTierSchema,
  referenceParamSchema,
  tipCheckoutSchema,
} from "../validators/payment.validator";

describe("payment rules", () => {
  it("charges in dollars unless told otherwise", () => {
    expect(tipCheckoutSchema.parse({ username: "Writer", amountCents: 500 })).toMatchObject({
      username: "writer",
      currency: "USD",
    });
  });

  it("refuses zero, negative and fractional amounts", () => {
    for (const amountCents of [0, -500, 1.5]) {
      expect(tipCheckoutSchema.safeParse({ username: "writer", amountCents }).success).toBe(false);
    }
  });

  it("keeps membership prices within limits", () => {
    expect(createTierSchema.safeParse({ name: "Fan", priceCents: 99 }).success).toBe(false);
    expect(createTierSchema.safeParse({ name: "Fan", priceCents: 10_001 }).success).toBe(false);
    expect(createTierSchema.safeParse({ name: "Fan", priceCents: 500 }).success).toBe(true);
  });

  it("refuses payment references that could change an address", () => {
    expect(referenceParamSchema.safeParse({ reference: "../admin" }).success).toBe(false);
    expect(referenceParamSchema.safeParse({ reference: "ink_abc-123" }).success).toBe(true);
  });
});
