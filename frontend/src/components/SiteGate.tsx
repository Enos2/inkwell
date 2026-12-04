// Project: Inkwell
// Location: frontend/src/components/SiteGate.tsx
// Purpose: Shows the site-wide announcement banner at the top of every page, and
// the "back soon" page when the Super Admin has switched maintenance mode on.
// Admins still get through, and the login page stays open so an admin can sign
// in to switch maintenance off.

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { useFetch } from "@/lib/useFetch";
import type { SiteStatus } from "@/lib/types";

const BANNER_STYLES = {
  info: "bg-sky-100 text-sky-900",
  warning: "bg-amber-100 text-amber-900",
  success: "bg-emerald-100 text-emerald-900",
} as const;

export function SiteGate({ children }: { children: React.ReactNode }) {
  const { data } = useFetch<{ status: SiteStatus }>("/site/status");
  const { user, ready } = useAuth();
  const pathname = usePathname();

  const status = data?.status ?? null;
  const isAdmin = !!user && user.adminRank !== null;

  if (status?.maintenance && ready && !isAdmin && pathname !== "/login") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <h1 className="text-3xl font-bold">Inkwell will be back soon</h1>
        <p className="mt-4 max-w-md text-stone-600">
          {status.maintenanceMessage ??
            "Inkwell is being updated. Please try again in a few minutes."}
        </p>
        <Link href="/login" className="mt-8 text-sm text-stone-500 underline">
          Admin sign in
        </Link>
      </div>
    );
  }

  return (
    <>
      {status?.announcement ? (
        <div
          className={`px-4 py-2 text-center text-sm ${BANNER_STYLES[status.announcement.level]}`}
        >
          {status.announcement.text}
        </div>
      ) : null}
      {children}
    </>
  );
}

// Location: frontend/src/components/SiteGate.tsx
// End of file: SiteGate.tsx
