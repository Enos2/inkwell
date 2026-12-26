// Project: Inkwell
// Location: frontend/src/components/Footer.tsx
// Purpose: The links at the bottom of every page, and the cookie notice.

import Link from "next/link";
import { CookieNotice } from "@/components/CookieNotice";

const links = [
  ["/about", "About"],
  ["/discover", "Discover"],
  ["/writing-guide", "Writing guide"],
  ["/export", "Export your writing"],
  ["/help", "Help"],
  ["/contact", "Contact"],
  ["/safety", "Safety"],
  ["/guidelines", "Guidelines"],
  ["/copyright", "Copyright"],
  ["/terms", "Terms"],
  ["/privacy", "Privacy"],
  ["/your-data", "Your data"],
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200 px-4 py-6 text-sm text-stone-500">
      <nav aria-label="Site information" className="flex flex-wrap justify-center gap-4">
        {links.map(([href, label]) => (
          <Link key={href} href={href} className="hover:underline">{label}</Link>
        ))}
        <span>&copy; Inkwell</span>
      </nav>
      <CookieNotice />
    </footer>
  );
}
