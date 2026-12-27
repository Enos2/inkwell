// Project: Inkwell
// Location: backend/tests/webhookSignature.test.ts
// Purpose: Only payment notices signed with your Paystack secret are believed.

import { createHmac } from "node:crypto";
import { describe, expect, it, vi } from "vitest";

const settings = vi.hoisted(() => ({ PAYSTACK_SECRET_KEY: "test-secret" as string | undefined }));
vi.mock("../config/env", () => ({ env: settings }));

import { isValidWebhookSignature } from "../services/paystack.service";

const body = Buffer.from('{"event":"charge.success","data":{"amount":500}}');
const sign = (content: Buffer, key: string) => createHmac("sha512", key).update(content).digest("hex");

describe("payment notices", () => {
  it("accepts a correctly signed notice", () => {
    expect(isValidWebhookSignature(body, sign(body, "test-secret"))).toBe(true);
  });

  it("rejects a wrong key or a changed amount", () => {
    expect(isValidWebhookSignature(body, sign(body, "guess"))).toBe(false);
    const changed = Buffer.from(body.toString().replace("500", "50000"));
    expect(isValidWebhookSignature(changed, sign(body, "test-secret"))).toBe(false);
  });

  it("rejects missing or malformed input", () => {
    expect(isValidWebhookSignature(body, undefined)).toBe(false);
    expect(isValidWebhookSignature(undefined, sign(body, "test-secret"))).toBe(false);
    expect(isValidWebhookSignature(body, "abc")).toBe(false);
  });

  it("rejects everything when no secret is set", () => {
    settings.PAYSTACK_SECRET_KEY = undefined;
    expect(isValidWebhookSignature(body, sign(body, "test-secret"))).toBe(false);
  });
});
