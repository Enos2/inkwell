// Project: Inkwell
// Location: frontend/src/components/Navbar.tsx
// Purpose: The bar at the top of every page: the Inkwell name, a few main links,
// a menu with everything else (it holds all the links on phones), messages,
// notifications, and Sign in or Sign out.

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { MessagesLink } from "@/components/MessagesLink";
import { NotificationBell } from "@/components/NotificationBell";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Navbar() {
  const { user, ready, logout } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);

  const canWrite = user?.writerStatus === "APPROVED" || user?.adminRank === "SUPER_ADMIN";

  const main = [
    { href: "/stories", label: "Stories", show: true },
    { href: "/feed", label: "Following", show: !!user },
    { href: "/library", label: "Library", show: !!user },
    { href: "/write", label: "Write", show: !!user },
  ].filter((link) => link.show);

  // Everything else, grouped so it can be scanned.
  const groups = [
    {
      title: "Browse",
      links: [
        { href: "/search", label: "Search", show: true },
        { href: "/tags", label: "Tags", show: true },
        { href: "/challenges", label: "Challenges", show: true },
        { href: "/lists", label: "Reading lists", show: !!user },
        { href: "/reading", label: "Continue reading", show: !!user },
        { href: "/profile", label: "Streaks and badges", show: !!user },
      ],
    },
    {
      title: "Writing",
      links: [
        { href: "/series", label: "Series", show: canWrite },
        { href: "/coauthors", label: "Co-authors", show: canWrite },
        { href: "/shared", label: "Shared stories", show: !!user },
        { href: "/invitations", label: "Invitations", show: !!user },
        { href: "/analytics", label: "Analytics", show: canWrite },
        { href: "/wallet", label: "Wallet", show: canWrite },
      ],
    },
    {
      title: "You",
      links: [
        { href: `/writers/${user?.username}`, label: "My public page", show: !!user },
        { href: "/connections", label: "Followers", show: !!user },
        { href: "/premium", label: "Premium", show: !!user },
        { href: "/settings", label: "Settings", show: !!user },
        { href: "/blocked", label: "Blocked people", show: !!user },
        { href: "/reports", label: "My reports", show: !!user },
        { href: "/admin", label: "Admin", show: !!user && user.adminRank !== null },
      ],
    },
  ]
    .map((group) => ({ ...group, links: group.links.filter((link) => link.show) }))
    .filter((group) => group.links.length > 0);

  const item = "block rounded px-3 py-2 hover:bg-stone-100";

  async function handleLogout() {
    setOpen(false);
    await logout();
    router.push("/");
  }

  return (
    <header
      className="relative z-20 border-b border-stone-200 bg-white"
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-6">
          <Link href="/" className="font-serif text-2xl font-semibold">
            Inkwell
          </Link>
          <nav className="hidden gap-4 text-sm sm:flex">
            {main.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={path.startsWith(link.href) ? "page" : undefined}
                className="border-b-2 border-transparent py-1 hover:border-stone-300 aria-[current=page]:border-stone-900 aria-[current=page]:font-semibold"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3 text-sm">
          {!ready ? null : user ? (
            <>
              <MessagesLink />
              <NotificationBell />
            </>
          ) : (
            <>
              <Link href="/login" className="hover:underline">
                Sign in
              </Link>
              <Link
                href="/register"
                className="hidden rounded-lg bg-stone-900 px-3 py-1.5 text-white hover:bg-stone-700 sm:inline"
              >
                Create account
              </Link>
            </>
          )}
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="rounded-lg border border-stone-300 px-3 py-1.5 hover:bg-stone-100"
          >
            Menu
          </button>
        </div>
      </div>

      {open ? (
        <nav
          aria-label="Menu"
          className="absolute right-0 top-full max-h-[calc(100dvh-4rem)] w-full overflow-y-auto border-b border-stone-200 bg-white p-3 text-sm shadow-lg sm:right-4 sm:w-[34rem] sm:rounded-b-xl sm:border-x"
        >
          {/* The main links, which the top bar hides on phones */}
          <div className="grid grid-cols-2 border-b border-stone-200 pb-2 font-semibold sm:hidden">
            {main.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className={item}>
                {link.label}
              </Link>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-x-2 sm:grid-cols-3">
            {groups.map((group) => (
              <div key={group.title} className="pt-3">
                <p className="px-3 pb-1 font-serif text-base font-semibold text-stone-500">{group.title}</p>
                {group.links.map((link) => (
                  <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className={item}>
                    {link.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 border-t border-stone-200 pt-2">
            <ThemeToggle />
            {user ? (
              <button type="button" onClick={handleLogout} className={`${item} w-full text-left`}>
                Sign out
              </button>
            ) : (
              <Link href="/register" onClick={() => setOpen(false)} className={item}>
                Create account
              </Link>
            )}
          </div>
        </nav>
      ) : null}
    </header>
  );
}

// Location: frontend/src/components/Navbar.tsx
// End of file: Navbar.tsx
