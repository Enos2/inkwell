// Project: Inkwell
// Location: backend/tests/prismaVersion.test.ts
// Purpose: The Prisma tool and client must both stay on version 6 until the
// project is deliberately upgraded.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const file = JSON.parse(readFileSync(join(__dirname, "../package.json"), "utf8"));

describe("Prisma version", () => {
  it.each([
    ["the tool", file.devDependencies.prisma],
    ["the client", file.dependencies["@prisma/client"]],
  ])("%s is version 6", (_name, version) => {
    expect(version).toMatch(/^\D*6\./);
  });
});
