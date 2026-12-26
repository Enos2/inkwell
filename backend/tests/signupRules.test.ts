// Project: Inkwell
// Location: backend/tests/signupRules.test.ts
// Purpose: What the sign-up and sign-in forms accept and refuse.

import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "../validators/auth.validator";

const good = {
  email: "  Reader@Example.com ",
  username: " Story_Fan ",
  displayName: "Story Fan",
  password: "long-enough-1",
};

describe("sign up", () => {
  it("tidies the email and username", () => {
    expect(registerSchema.parse(good)).toMatchObject({ email: "reader@example.com", username: "story_fan" });
  });

  it("refuses short passwords and unsafe usernames", () => {
    expect(registerSchema.safeParse({ ...good, password: "1234567" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...good, username: "bad name!" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...good, username: "ab" }).success).toBe(false);
  });

  it("ignores extra fields, so nobody can sign up as an admin", () => {
    expect(registerSchema.parse({ ...good, adminRank: "SUPER_ADMIN" })).not.toHaveProperty("adminRank");
  });

  it("needs a real email to sign in", () => {
    expect(loginSchema.safeParse({ email: "nope", password: "x" }).success).toBe(false);
  });
});
