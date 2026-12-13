// Project: Inkwell
// Location: frontend/src/components/AdminPayouts.tsx
// Purpose: The payout queue for the Super Admin. A writer asks for a payout, the
// Super Admin sends the money by hand (for example to their M-Pesa) and then
// presses Mark as paid. Reject returns the money to the writer's balance and needs
// a reason, which the writer sees. Each action is saved in the admin log.

"use client";

import { useState } from "react";
import { FormMessage } from "@/components/AuthCard";
import { api, errorMessage } from "@/lib/api";
import { formatMoney } from "@/lib/money";
import { timeAgo } from "@/lib/time";
import { useFetch } from "@/lib/useFetch";
import type { AdminPayout } from "@/lib/walletTypes";

type Filter = "PENDING" | "PAID" | "REJECTED" | "all";

export function AdminPayouts() {
  const [status, setStatus] = useState<Filter>("PENDING");
  const [reload, setReload] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const list = useFetch<{ payouts: AdminPayout[]; total: number }>(
    `/admin/payments/payouts?status=${status}&limit=20`,
    { reloadKey: reload, keepPrevious: true }
  );

  async function handle(payout: AdminPayout, decision: "PAID" | "REJECTED") {
    setError(null);

    let note: string | undefined;
    if (decision === "PAID") {
      const sure = window.confirm(
        `Only press OK after you have really sent ${formatMoney(payout.amountCents, "USD")} to ${payout.user.displayName} (${payout.method.replace("_", " ")}: ${payout.details}).`
      );
      if (!sure) return;
    } else {
      const reason = window.prompt(
        "Why is this payout not approved? The writer will see this reason."
      );
      if (!reason || reason.trim().length < 3) return;
      note = reason.trim();
    }

    setBusyId(payout.id);
    try {
      await api(`/admin/payments/payouts/${payout.id}/handle`, {
        method: "POST",
        body: { decision, note },
      });
      setReload((count) => count + 1);
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2 text-sm">
        Show
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as Filter)}
          className="rounded-lg border border-stone-300 px-2 py-1"
        >
          <option value="PENDING">Waiting</option>
          <option value="PAID">Paid</option>
          <option value="REJECTED">Not approved</option>
          <option value="all">All</option>
        </select>
      </label>

      {error ? <FormMessage kind="error">{error}</FormMessage> : null}

      {list.error ? (
        <p className="text-red-700">{list.error}</p>
      ) : !list.data ? (
        <p className="text-stone-500">Loading...</p>
      ) : list.data.payouts.length === 0 ? (
        <p className="text-stone-500">No payouts here.</p>
      ) : (
        <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {list.data.payouts.map((payout) => (
            <li key={payout.id} className="px-4 py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold">
                    {formatMoney(payout.amountCents, "USD")}{" "}
                    <span className="text-sm font-normal text-stone-500">
                      to {payout.user.displayName} (@{payout.user.username})
                    </span>
                  </p>
                  <p className="text-sm text-stone-700">
                    {payout.method.replace("_", " ").toLowerCase()}:{" "}
                    <strong>{payout.details}</strong>
                  </p>
                  <p className="text-xs text-stone-500">
                    {payout.user.email} &middot; asked {timeAgo(payout.createdAt)}
                    {payout.status !== "PENDING"
                      ? ` \u00b7 ${payout.status.toLowerCase()}${payout.handledBy ? ` by @${payout.handledBy.username}` : ""}`
                      : ""}
                  </p>
                  {payout.handledNote ? (
                    <p className="text-xs text-stone-500">Note: {payout.handledNote}</p>
                  ) : null}
                </div>

                {payout.status === "PENDING" ? (
                  <div className="flex gap-2 text-sm">
                    <button
                      type="button"
                      disabled={busyId === payout.id}
                      onClick={() => handle(payout, "PAID")}
                      className="rounded-lg bg-emerald-700 px-4 py-1.5 text-white hover:bg-emerald-800 disabled:opacity-60"
                    >
                      Mark as paid
                    </button>
                    <button
                      type="button"
                      disabled={busyId === payout.id}
                      onClick={() => handle(payout, "REJECTED")}
                      className="rounded-lg border border-red-300 px-4 py-1.5 text-red-800 hover:bg-red-50 disabled:opacity-60"
                    >
                      Reject
                    </button>
                  </div>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Location: frontend/src/components/AdminPayouts.tsx
// End of file: AdminPayouts.tsx
