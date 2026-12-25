// Project: Inkwell
// Location: frontend/src/components/Navbar.tsx
// Purpose: The bar at the top of every page: the Inkwell name, the main links
// (Stories, and Library, Write and, for admins, Admin for logged-in people), and
// either the Sign in and Create account buttons or the notification bell, the
// logged-in person's name (a link to their public page) and a Sign out button.

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { MessagesLink } from "@/components/MessagesLink";
import { NotificationBell } from "@/components/NotificationBell";

export function Navbar() {
  const { user, ready, logout } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  return (
    <header className="border-b border-stone-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-2xl font-bold tracking-tight">
            Inkwell
          </Link>
          <nav className="hidden gap-4 text-sm sm:flex">
            <Link href="/challenges" className="hover:underline">Challenges</Link>
            <Link href="/stories" className="hover:underline">
              Stories
            </Link>
            {user ? (
              <>
                <Link href="/premium" className="hover:underline">
                  Premium
                </Link>
                <Link href="/profile" className="hover:underline">Streaks</Link>
                <Link href="/feed" className="hover:underline">Following</Link>
                <Link href="/library" className="hover:underline">
                  Library
                </Link>
                {user.writerStatus === "APPROVED" || user.adminRank === "SUPER_ADMIN" ? (
                  <Link href="/wallet" className="hover:underline">
                    Wallet
                  </Link>
                ) : null}
                <Link href="/series" className="hover:underline">Series</Link>
                <Link href="/write" className="hover:underline">
                  Write
                </Link>
                {user.adminRank !== null ? (
                  <Link href="/admin" className="hover:underline">
                    Admin
                  </Link>
                ) : null}
              </>
            ) : null}
          </nav>
        </div>

        <div className="flex items-center gap-3 text-sm">
          {!ready ? null : user ? (
            <>
              <MessagesLink />
              <NotificationBell />
              <Link href="/settings" className="hidden hover:underline sm:inline">
                Settings
              </Link>
              <Link
                href={`/writers/${user.username}`}
                className="hidden text-stone-600 hover:underline sm:inline"
              >
                {user.displayName}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-stone-300 px-3 py-1.5 hover:bg-stone-100"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:underline">
                Sign in
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-stone-900 px-3 py-1.5 text-white hover:bg-stone-700"
              >
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

// Location: frontend/src/components/Navbar.tsx
// End of file: Navbar.tsx
