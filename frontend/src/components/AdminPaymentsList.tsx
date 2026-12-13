// Project: Inkwell
// Location: frontend/src/components/AdminPaymentsList.tsx
// Purpose: Every payment on Inkwell for the Super Admin, newest first, with who
// paid, what for, the amount in the currency they paid and its US dollar value,
// and the status. Failed payments show why. Filter by status.

"use client";

import { useState } from "react";
import { formatMoney, PURPOSE_LABELS, type PaymentItem } from "@/lib/money";
import { timeAgo } from "@/lib/time";
import { useFetch } from "@/lib/useFetch";
import type { AdminPaymentRow } from "@/lib/walletTypes";

type Filter = "all" | "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";

const STATUS_STYLES: Record<AdminPaymentRow["status"], string> = {
  SUCCESS: "bg-emerald-100 text-emerald-800",
  PENDING: "bg-amber-100 text-amber-800",
  FAILED: "bg-red-100 text-red-800",
  REFUNDED: "bg-stone-200 text-stone-700",
};

export function AdminPaymentsList() {
  const [status, setStatus] = useState<Filter>("all");
  const [limit, setLimit] = useState(20);

  const list = useFetch<{ payments: AdminPaymentRow[]; total: number }>(
    `/admin/payments/payments?status=${status}&limit=${limit}`,
    { keepPrevious: true }
  );

  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2 text-sm">
        Show
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as Filter);
            setLimit(20);
          }}
          className="rounded-lg border border-stone-300 px-2 py-1"
        >
          <option value="all">All</option>
          <option value="SUCCESS">Paid</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
          <option value="REFUNDED">Refunded</option>
        </select>
      </label>

      {list.error ? (
        <p className="text-red-700">{list.error}</p>
      ) : !list.data ? (
        <p className="text-stone-500">Loading...</p>
      ) : list.data.payments.length === 0 ? (
        <p className="text-stone-500">No payments here.</p>
      ) : (
        <>
          <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
            {list.data.payments.map((payment) => (
              <li
                key={payment.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
              >
                <div>
                  <span className="font-medium">
                    {PURPOSE_LABELS[payment.purpose as PaymentItem["purpose"]] ??
                      payment.purpose}
                  </span>{" "}
                  <span className="text-stone-500">
                    by @{payment.user.username} &middot;{" "}
                    {formatMoney(payment.amountCents, payment.currency)}
                    {payment.currency !== "USD"
                      ? ` (${formatMoney(payment.usdCents, "USD")})`
                      : ""}{" "}
                    &middot; {timeAgo(payment.createdAt)}
                  </span>
                  {payment.failureNote ? (
                    <p className="text-xs text-red-700">{payment.failureNote}</p>
                  ) : null}
                </div>
                <span
                  className={`rounded px-2 py-0.5 text-xs ${STATUS_STYLES[payment.status]}`}
                >
                  {payment.status.toLowerCase()}
                </span>
              </li>
            ))}
          </ul>
          {list.data.total > list.data.payments.length && limit < 50 ? (
            <button
              type="button"
              onClick={() => setLimit((current) => Math.min(50, current + 20))}
              className="rounded-lg border border-stone-300 px-4 py-2 text-sm hover:bg-stone-100"
            >
              Show more
            </button>
          ) : null}
        </>
      )}
    </div>
  );
}

// Location: frontend/src/components/AdminPaymentsList.tsx
// End of file: AdminPaymentsList.tsx
