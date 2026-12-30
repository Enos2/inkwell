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

  const more = [
    { href: "/search", label: "Search", show: true },
    { href: "/tags", label: "Tags", show: true },
    { href: "/lists", label: "Reading lists", show: !!user },
    { href: "/challenges", label: "Challenges", show: true },
    { href: "/coauthors", label: "Co-authors", show: canWrite },
    { href: "/series", label: "Series", show: canWrite },
    { href: "/analytics", label: "Analytics", show: canWrite },
    { href: "/wallet", label: "Wallet", show: canWrite },
    { href: "/profile", label: "Streaks and badges", show: !!user },
    { href: "/connections", label: "Followers and following", show: !!user },
    { href: "/invitations", label: "Invitations", show: !!user },
    { href: "/reports", label: "My reports", show: !!user },
    { href: "/blocked", label: "Blocked people", show: !!user },
    { href: "/reading", label: "Continue reading", show: !!user },
    { href: "/shared", label: "Stories I co-write", show: !!user },
    { href: "/premium", label: "Premium", show: !!user },
    { href: "/settings", label: "Settings", show: !!user },
    { href: `/writers/${user?.username}`, label: "My public page", show: !!user },
    { href: "/admin", label: "Admin", show: !!user && user.adminRank !== null },
  ].filter((link) => link.show);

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
          className="absolute right-0 top-full w-full border-b border-stone-200 bg-white p-2 text-sm shadow-lg sm:right-4 sm:w-56 sm:rounded-b-xl sm:border-x"
        >
          {main.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="block rounded px-3 py-2 hover:bg-stone-100 sm:hidden">
              {link.label}
            </Link>
          ))}
          <ThemeToggle />
          {more.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="block rounded px-3 py-2 hover:bg-stone-100">
              {link.label}
            </Link>
          ))}
          {user ? (
            <button type="button" onClick={handleLogout} className="block w-full rounded px-3 py-2 text-left hover:bg-stone-100">
              Sign out
            </button>
          ) : (
            <Link href="/register" onClick={() => setOpen(false)} className="block rounded px-3 py-2 hover:bg-stone-100 sm:hidden">
              Create account
            </Link>
          )}
        </nav>
      ) : null}
    </header>
  );
}

// Location: frontend/src/components/Navbar.tsx
// End of file: Navbar.tsx
