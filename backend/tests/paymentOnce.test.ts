// Project: Inkwell
// Location: backend/tests/paymentOnce.test.ts
// Purpose: A payment is applied once, and only when the amount and currency
// match the order. The database is replaced with a stand-in.

import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  payment: { findUnique: vi.fn(), updateMany: vi.fn() },
  $transaction: vi.fn(),
}));
const notify = vi.hoisted(() => vi.fn());
vi.mock("../config/prisma", () => ({ prisma: db }));
vi.mock("../config/env", () => ({ env: {} }));
vi.mock("../services/notification.service", () => ({ createNotification: notify }));
vi.mock("../services/paystack.service", () => ({ verifyTransaction: vi.fn() }));

import { confirmPayment } from "../services/fulfillment.service";

const order = { id: "p", userId: "u", purpose: "TIP", metadata: {}, amountCents: 500, currency: "USD", status: "PENDING" };
const paid = { amount: 500, currency: "usd" };

describe("completing a payment", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.payment.findUnique.mockResolvedValue(order);
  });

  it("does nothing for a payment already completed", async () => {
    db.payment.findUnique.mockResolvedValue({ ...order, status: "SUCCESS" });
    await expect(confirmPayment("ref", paid)).resolves.toMatchObject({ outcome: "already_done" });
    expect(db.$transaction).not.toHaveBeenCalled();
  });

  it("applies nothing when another request got there first", async () => {
    const tx = { payment: { updateMany: vi.fn().mockResolvedValue({ count: 0 }) }, ledgerEntry: { create: vi.fn() } };
    db.$transaction.mockImplementation((work) => work(tx));
    await expect(confirmPayment("ref", paid)).resolves.toMatchObject({ outcome: "already_done" });
    expect(tx.ledgerEntry.create).not.toHaveBeenCalled();
    expect(notify).not.toHaveBeenCalled();
  });

  it.each([
    ["a smaller amount", { amount: 1, currency: "USD" }],
    ["another currency", { amount: 500, currency: "KES" }],
  ])("holds back %s", async (_name, observed) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(confirmPayment("ref", observed)).resolves.toMatchObject({ outcome: "mismatch" });
    expect(db.$transaction).not.toHaveBeenCalled();
  });
});
