// Project: Inkwell
// Location: frontend/src/components/PaymentsView.tsx
// Purpose: "My payments": the memberships the person has joined (with the date
// each one ends) and the history of everything they paid, newest first, with the
// status of each payment (pending, paid, failed or refunded).

"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import {
  formatMoney,
  PURPOSE_LABELS,
  type MembershipItem,
  type PaymentItem,
  type PaymentStatus,
} from "@/lib/money";
import { timeAgo } from "@/lib/time";
import { useFetch } from "@/lib/useFetch";

const STATUS_STYLES: Record<PaymentStatus, string> = {
  SUCCESS: "bg-emerald-100 text-emerald-800",
  PENDING: "bg-amber-100 text-amber-800",
  FAILED: "bg-red-100 text-red-800",
  REFUNDED: "bg-stone-200 text-stone-700",
};

const STATUS_LABELS: Record<PaymentStatus, string> = {
  SUCCESS: "paid",
  PENDING: "pending",
  FAILED: "failed",
  REFUNDED: "refunded",
};

export function PaymentsView() {
  const { user, ready } = useAuth();
  const payments = useFetch<{ payments: PaymentItem[]; total: number }>(
    user ? "/payments/mine?limit=50" : null
  );
  const memberships = useFetch<{ memberships: MembershipItem[] }>(
    user ? "/memberships/mine" : null
  );

  if (!ready) return <p className="p-8 text-stone-500">Loading...</p>;

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">My payments</h1>
        <p className="mt-3 text-stone-600">Sign in to see your payments.</p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-lg bg-stone-900 px-5 py-2.5 text-white hover:bg-stone-700"
        >
          Sign in
        </Link>
      </div>
    );
  }

  const activeMemberships =
    memberships.data?.memberships.filter((membership) => membership.isActive) ?? [];

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">My payments</h1>

      <h2 className="mt-8 text-xl font-semibold">Memberships</h2>
      <div className="mt-3">
        {memberships.error ? (
          <p className="text-red-700">{memberships.error}</p>
        ) : !memberships.data ? (
          <p className="text-stone-500">Loading...</p>
        ) : activeMemberships.length === 0 ? (
          <p className="text-stone-500">You have no active memberships.</p>
        ) : (
          <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
            {activeMemberships.map((membership) => (
              <li key={membership.id} className="px-4 py-4">
                <Link
                  href={`/writers/${membership.tier.writer.username}`}
                  className="font-semibold hover:underline"
                >
                  {membership.tier.writer.displayName}
                </Link>{" "}
                <span className="text-stone-500">
                  &middot; {membership.tier.name}
                  {membership.endsAt
                    ? ` \u00b7 until ${new Date(membership.endsAt).toLocaleDateString()}`
                    : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <h2 className="mt-10 text-xl font-semibold">Payment history</h2>
      <div className="mt-3">
        {payments.error ? (
          <p className="text-red-700">{payments.error}</p>
        ) : !payments.data ? (
          <p className="text-stone-500">Loading...</p>
        ) : payments.data.payments.length === 0 ? (
          <p className="text-stone-500">You have not paid for anything yet.</p>
        ) : (
          <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
            {payments.data.payments.map((payment) => (
              <li
                key={payment.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
              >
                <div>
                  <span className="font-medium">{PURPOSE_LABELS[payment.purpose]}</span>{" "}
                  <span className="text-stone-500">
                    &middot; {formatMoney(payment.amountCents, payment.currency)} &middot;{" "}
                    {timeAgo(payment.createdAt)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded px-2 py-0.5 text-xs ${STATUS_STYLES[payment.status]}`}
                  >
                    {STATUS_LABELS[payment.status]}
                  </span>
                  {payment.status === "PENDING" ? (
                    <Link
                      href={`/payments/complete?reference=${encodeURIComponent(payment.providerRef)}`}
                      className="text-xs underline"
                    >
                      Check
                    </Link>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// Location: frontend/src/components/PaymentsView.tsx
// End of file: PaymentsView.tsx
