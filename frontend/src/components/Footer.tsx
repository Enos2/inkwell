// Project: Inkwell
// Location: frontend/src/components/Footer.tsx
// Purpose: The grouped links at the bottom of every page. It also carries the
// site-wide helpers: cookie notice, offline warning and search shortcut.

import Link from "next/link";
import { CookieNotice } from "@/components/CookieNotice";
import { OfflineNotice } from "@/components/OfflineNotice";
import { SearchShortcut } from "@/components/SearchShortcut";

const groups = [
  {
    title: "Read",
    links: [
      ["/me", "Your dashboard"],
      ["/discover", "Discover"],
      ["/surprise", "Surprise me"],
      ["/reading-goal", "Reading goal"],
    ],
  },
  {
    title: "Write",
    links: [
      ["/desk", "Writer's desk"],
      ["/check", "Chapter checker"],
      ["/prompts", "Writing prompts"],
      ["/sprint", "Writing sprint"],
      ["/writing-guide", "Writing guide"],
      ["/export", "Export your writing"],
      ["/analytics/download", "Download your numbers"],
    ],
  },
  {
    title: "Inkwell",
    links: [
      ["/about", "About"],
      ["/help", "Help"],
      ["/contact", "Contact"],
      ["/safety", "Safety"],
      ["/guidelines", "Guidelines"],
      ["/copyright", "Copyright"],
      ["/terms", "Terms"],
      ["/privacy", "Privacy"],
      ["/your-data", "Your data"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200 px-4 py-8 text-sm text-stone-500">
      <div className="mx-auto grid max-w-4xl gap-8 sm:grid-cols-3">
        {groups.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="font-semibold text-stone-900">{group.title}</h2>
            <ul className="mt-2 space-y-1">
              {group.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="hover:underline">{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="mt-8 text-center">&copy; Inkwell</p>
      <CookieNotice />
      <OfflineNotice />
      <SearchShortcut />
    </footer>
  );
}
