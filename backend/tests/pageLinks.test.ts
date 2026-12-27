// Project: Inkwell
// Location: backend/tests/pageLinks.test.ts
// Purpose: Links that the backend puts in notifications and emails must lead to
// a real page on the website. It only sees addresses written directly in the code.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const services = join(__dirname, "../services");
const pages = join(__dirname, "../../frontend/src/app");

// Older names that the website's notification bell translates.
const asPage = (link: string) =>
  link.replace(/^\/collaborations\/invitations$/, "/invitations").replace(/^\/users\//, "/writers/");

function linksIn(code: string) {
  const calls = code.match(/createNotification\([\s\S]*?\);/g) ?? [];
  const inNotifications = calls.flatMap((call) => [...call.matchAll(/["`](\/[^"`]*)["`]/g)].map((found) => found[1]));
  const inEmails = [...code.matchAll(/\$\{env\.FRONTEND_URL\}(\/[a-z/-]+)/g)].map((found) => found[1]);
  return [...inNotifications, ...inEmails];
}

// Follows the address through the app folders; a [name] folder matches any value.
function hasPage(folder: string, parts: string[]): boolean {
  if (parts.length === 0) return existsSync(join(folder, "page.tsx"));
  const [first, ...rest] = parts;
  const names = readdirSync(folder, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  const matches = names.filter((name) => (first.startsWith("${") ? name.startsWith("[") : name === first || name.startsWith("[")));
  return matches.some((name) => hasPage(join(folder, name), rest));
}

const links = [...new Set(readdirSync(services).flatMap((file) => linksIn(readFileSync(join(services, file), "utf8"))))];

describe("links sent to people", () => {
  it("are found in the code", () => {
    expect(links.length).toBeGreaterThan(5);
  });

  it.each(links)("%s leads to a page", (link) => {
    expect(hasPage(pages, asPage(link).split("/").filter(Boolean))).toBe(true);
  });
});
