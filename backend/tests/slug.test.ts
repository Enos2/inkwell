// Project: Inkwell
// Location: backend/tests/slug.test.ts
// Purpose: Web addresses and tags made from what people type.

import { describe, expect, it } from "vitest";
import { normalizeTags, randomSuffix, slugify } from "../utils/slug";

describe("slugify", () => {
  it("makes a clean address from a title", () => {
    expect(slugify("  The Lost City: Part 2!  ")).toBe("the-lost-city-part-2");
  });

  it("removes accents", () => {
    expect(slugify("Café Déjà Vu")).toBe("cafe-deja-vu");
  });

  it("never ends with a dash, even when cut short", () => {
    const slug = slugify(`${"a".repeat(59)} tail`);
    expect(slug).toBe("a".repeat(59));
  });

  it("gives nothing for symbols only", () => {
    expect(slugify("!!! ???")).toBe("");
  });
});

describe("randomSuffix", () => {
  it("is six hexadecimal characters", () => {
    expect(randomSuffix()).toMatch(/^[0-9a-f]{6}$/);
  });
});

describe("normalizeTags", () => {
  it("lowercases, drops repeats and ignores empty tags", () => {
    expect(normalizeTags(["Fantasy", " fantasy ", "***", "Sci Fi"])).toEqual([
      { name: "fantasy", slug: "fantasy" },
      { name: "sci fi", slug: "sci-fi" },
    ]);
  });
});
