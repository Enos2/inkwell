// Project: Inkwell
// Location: frontend/src/components/AdminShell.tsx
// Purpose: The frame shared by the admin screens. AdminLinks is the row of links to
// every admin area the person is allowed to use (it is also shown on the main Admin
// page). AdminShell wraps one admin page: it waits for the login, politely refuses
// people who are not admins or lack the needed ability, and adds the title and the
// links.

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { canUseSection } from "@/lib/adminTools";

type Allow = "super" | readonly string[];

const SECTIONS: readonly {
  href: string;
  label: string;
  allow: Allow;
  onHome: boolean;
}[] = [
  { href: "/admin/dashboard", label: "Dashboard", allow: ["VIEW_ADMIN_PANEL"], onHome: true },
  { href: "/admin/challenges", label: "Challenges", allow: ["MANAGE_CHALLENGES"], onHome: true },
  { href: "/admin/featured", label: "Featured", allow: ["FEATURE_STORIES"], onHome: true },
  { href: "/admin/users", label: "People", allow: ["SUSPEND_USERS", "BAN_USERS"], onHome: true },
  { href: "/admin/log", label: "Activity log", allow: ["VIEW_ACTIVITY_LOG"], onHome: true },
  { href: "/admin/team", label: "Admin team", allow: "super", onHome: true },
  { href: "/admin/site", label: "Site notices", allow: "super", onHome: true },
  { href: "/admin/payments", label: "Payments", allow: "super", onHome: false },
  { href: "/admin/ads", label: "Ads", allow: ["MANAGE_ADS", "TOGGLE_ADSENSE"], onHome: false },
];

// On the main Admin page ("home") the links to Payments and Ads are already shown
// by the page itself, so they are left out there.
export function AdminLinks({ home = false }: { home?: boolean }) {
  const { user, permissions } = useAuth();
  const pathname = usePathname();
  if (!user) return null;

  const links = SECTIONS.filter(
    (section) =>
      (!home || section.onHome) &&
      canUseSection(section.allow, user.adminRank, permissions)
  );
  if (links.length === 0) return null;

  return (
    <nav aria-label="Admin sections" className="mt-3 flex flex-wrap gap-2 text-sm">
      {!home ? (
        <Link
          href="/admin"
          className="rounded-full border border-stone-300 px-3 py-1 hover:bg-stone-100"
        >
          Admin home
        </Link>
      ) : null}
      {links.map((section) => (
        <Link
          key={section.href}
          href={section.href}
          className={`rounded-full border px-3 py-1 ${
            pathname === section.href
              ? "border-stone-900 bg-stone-900 text-white"
              : "border-stone-300 hover:bg-stone-100"
          }`}
        >
          {section.label}
        </Link>
      ))}
    </nav>
  );
}

export function AdminShell({
  title,
  allow,
  children,
}: {
  title: string;
  allow: Allow;
  children: React.ReactNode;
}) {
  const { user, ready, permissions } = useAuth();

  if (!ready) return <p className="p-8 text-stone-500">Loading...</p>;

  if (!user || !canUseSection(allow, user.adminRank, permissions)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-3 text-stone-600">
          {!user
            ? "Sign in to continue."
            : "You do not have permission to use this page."}
        </p>
        <Link
          href={user ? "/admin" : "/login"}
          className="mt-4 inline-block underline"
        >
          {user ? "Back to Admin" : "Sign in"}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">{title}</h1>
      <AdminLinks />
      <div className="mt-8">{children}</div>
    </div>
  );
}

// Location: frontend/src/components/AdminShell.tsx
// End of file: AdminShell.tsx
