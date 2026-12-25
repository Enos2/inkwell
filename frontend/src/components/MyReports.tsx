// Project: Inkwell
// Location: frontend/src/components/MyReports.tsx
// Purpose: The reports you have sent and where each one stands.

"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { useFetch } from "@/lib/useFetch";

type Reply = {
  reports: { id: string; targetType: string; category: string; details: string | null; status: string; createdAt: string }[];
};

const words = (value: string) => value.toLowerCase().replaceAll("_", " ");

export function MyReports() {
  const { user, ready } = useAuth();
  const list = useFetch<Reply>(user ? "/reports/mine?limit=50" : null);

  if (!ready) return <p className="p-8 text-stone-500">Loading...</p>;
  if (!user) {
    return (
      <p className="p-8 text-center">
        <Link href="/login" className="underline">Sign in</Link> to see your reports.
      </p>
    );
  }
  if (list.error) return <p className="p-8 text-red-700">{list.error}</p>;
  if (!list.data) return <p className="p-8 text-stone-500">Loading...</p>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">My reports</h1>
      {list.data.reports.length === 0 ? (
        <p className="mt-6 text-stone-500">You have not reported anything.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {list.data.reports.map((report) => (
            <li key={report.id} className="rounded-xl border border-stone-200 bg-white p-4">
              <p className="font-semibold capitalize">
                {words(report.targetType)}: {words(report.category)}
              </p>
              {report.details ? <p className="mt-1 text-sm">{report.details}</p> : null}
              <p className="mt-1 text-sm text-stone-500">
                {new Date(report.createdAt).toLocaleDateString()} &middot; status: {words(report.status)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Location: frontend/src/components/MyReports.tsx
// End of file: MyReports.tsx
