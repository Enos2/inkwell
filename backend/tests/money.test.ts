// Project: Inkwell
// Location: backend/tests/money.test.ts
// Purpose: The rules that decide what people pay and what writers receive.

import { describe, expect, it } from "vitest";
import { addDays, chargeToUsd, formatUsd, splitAmount, usdToCharge } from "../utils/money";

describe("money rules", () => {
  it("leaves dollar amounts as they are", () => {
    expect(usdToCharge(500, "USD", null)).toBe(500);
  });

  it("rounds shillings up when charging and dollars down when converting back", () => {
    expect(usdToCharge(101, "KES", 129.5)).toBe(13080);
    expect(chargeToUsd(13079, "KES", 129.5)).toBe(100);
  });

  it("refuses shillings when no exchange rate is set", () => {
    expect(() => usdToCharge(500, "KES", null)).toThrow("not available");
  });

  it("splits a payment without losing a cent", () => {
    const { feeCents, shareCents } = splitAmount(999, 15);
    expect(feeCents).toBe(150);
    expect(feeCents + shareCents).toBe(999);
  });

  it("shows dollars with two decimals and adds days", () => {
    expect(formatUsd(5)).toBe("$0.05");
    expect(addDays(new Date("2026-01-31T00:00:00Z"), 1).toISOString()).toBe("2026-02-01T00:00:00.000Z");
  });
});
