// Project: Inkwell
// Location: backend/tests/privacy.test.ts
// Purpose: Login tokens are stored scrambled, and visitors are counted without
// keeping their internet address.

import { describe, expect, it } from "vitest";
import { createRawToken, hashToken } from "../utils/tokens";
import { visitorKeyFor } from "../utils/visitor";

const visitor = { userId: null, ip: "203.0.113.7", userAgent: "test", salt: "s" };

describe("tokens", () => {
  it("are long, random and not stored as they are", () => {
    const raw = createRawToken();
    expect(raw).toMatch(/^[0-9a-f]{64}$/);
    expect(createRawToken()).not.toBe(raw);
    expect(hashToken(raw)).not.toBe(raw);
  });
});

describe("visitor keys", () => {
  it("never contain the internet address", () => {
    expect(visitorKeyFor(visitor)).not.toContain(visitor.ip);
  });

  it("are the same for the same visitor and differ with the salt", () => {
    expect(visitorKeyFor(visitor)).toBe(visitorKeyFor(visitor));
    expect(visitorKeyFor(visitor)).not.toBe(visitorKeyFor({ ...visitor, salt: "other" }));
  });

  it("use the account when signed in", () => {
    expect(visitorKeyFor({ ...visitor, userId: "abc" })).toBe("u:abc");
  });
});
