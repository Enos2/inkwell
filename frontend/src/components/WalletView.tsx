// Project: Inkwell
// Location: frontend/src/components/WalletView.tsx
// Purpose: The writer's wallet. Shows the balance available to withdraw and the
// total earned so far (after the Inkwell fee), a form to request a payout (to
// M-Pesa, a bank, PayPal or another way), the history of every movement (tips,
// gifts, memberships, payouts) and the payouts requested so far with their status.
// Only one payout can wait at a time. An admin sends the money by hand and marks
// the payout as paid, or rejects it and the money returns to the balance.

"use client";

import Link from "next/link";
import { useState } from "react";
import { FormMessage } from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { api, errorMessage } from "@/lib/api";
import { formatMoney } from "@/lib/money";
import { PAYOUT_METHODS, validatePayout } from "@/lib/payout";
import { timeAgo } from "@/lib/time";
import { useFetch } from "@/lib/useFetch";
import type {
  LedgerEntry,
  MyPayout,
  PayoutMethod,
  PayoutStatus,
  Wallet,
} from "@/lib/walletTypes";

const LEDGER_LABELS: Record<string, string> = {
  TIP: "Tip received",
  GIFT: "Gift received",
  MEMBERSHIP: "Membership payment",
  PAYOUT: "Payout requested",
  PAYOUT_REVERSAL: "Payout returned to your balance",
};

const PAYOUT_STYLES: Record<PayoutStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  PAID: "bg-emerald-100 text-emerald-800",
  REJECTED: "bg-red-100 text-red-800",
};

const PAYOUT_LABELS: Record<PayoutStatus, string> = {
  PENDING: "waiting",
  PAID: "paid",
  REJECTED: "not approved",
};

function PayoutForm({ wallet, onDone }: { wallet: Wallet; onDone: () => void }) {
  const [amountText, setAmountText] = useState("");
  const [method, setMethod] = useState<PayoutMethod>("MPESA");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setDone(false);

    const check = validatePayout({
      amountText,
      method,
      details,
      availableCents: wallet.availableCents,
      minCents: wallet.minPayoutCents,
    });
    if (check.error || check.amountCents === null) {
      setError(check.error);
      return;
    }

    setBusy(true);
    try {
      await api("/wallet/payouts", {
        method: "POST",
        body: { amountCents: check.amountCents, method, details: details.trim() },
      });
      setAmountText("");
      setDetails("");
      setDone(true);
      onDone();
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error ? <FormMessage kind="error">{error}</FormMessage> : null}
      {done ? (
        <FormMessage kind="success">
          Payout requested. The money is set aside for you, and an admin will send it.
        </FormMessage>
      ) : null}
      <label className="block">
        <span className="text-sm font-medium text-stone-700">
          Amount in US dollars (at least {formatMoney(wallet.minPayoutCents, "USD")})
        </span>
        <input
          inputMode="decimal"
          value={amountText}
          onChange={(event) => setAmountText(event.target.value)}
          className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
        />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-stone-700">Send it with</span>
        <select
          value={method}
          onChange={(event) => setMethod(event.target.value as PayoutMethod)}
          className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
        >
          {PAYOUT_METHODS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="text-sm font-medium text-stone-700">
          {method === "MPESA" ? "M-Pesa phone number (+254712345678)" : "Where to send it"}
        </span>
        <input
          value={details}
          maxLength={200}
          onChange={(event) => setDetails(event.target.value)}
          className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
        />
      </label>
      <button
        type="submit"
        disabled={busy}
        className="rounded-lg bg-stone-900 px-5 py-2.5 text-white hover:bg-stone-700 disabled:opacity-60"
      >
        {busy ? "Requesting..." : "Request payout"}
      </button>
    </form>
  );
}

export function WalletView() {
  const { user, ready } = useAuth();
  const [reload, setReload] = useState(0);
  const [ledgerLimit, setLedgerLimit] = useState(20);

  const wallet = useFetch<{ wallet: Wallet }>(user ? "/wallet" : null, {
    reloadKey: reload,
    keepPrevious: true,
  });
  const ledger = useFetch<{ entries: LedgerEntry[]; total: number }>(
    user ? `/wallet/ledger?limit=${ledgerLimit}` : null,
    { reloadKey: reload, keepPrevious: true }
  );
  const payouts = useFetch<{ payouts: MyPayout[] }>(
    user ? "/wallet/payouts?limit=20" : null,
    { reloadKey: reload, keepPrevious: true }
  );

  if (!ready) return <p className="p-8 text-stone-500">Loading...</p>;

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Wallet</h1>
        <p className="mt-3 text-stone-600">Sign in to see your wallet.</p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-lg bg-stone-900 px-5 py-2.5 text-white hover:bg-stone-700"
        >
          Sign in
        </Link>
      </div>
    );
  }

  const isWriter =
    user.writerStatus === "APPROVED" || user.adminRank === "SUPER_ADMIN";
  const w = wallet.data?.wallet;
  const refresh = () => setReload((count) => count + 1);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Wallet</h1>
        {isWriter ? (
          <Link
            href="/wallet/tiers"
            className="rounded-lg border border-stone-300 px-4 py-2 text-sm hover:bg-stone-100"
          >
            Membership tiers
          </Link>
        ) : null}
      </div>

      {wallet.error ? (
        <p className="mt-6 text-red-700">{wallet.error}</p>
      ) : !w ? (
        <p className="mt-6 text-stone-500">Loading...</p>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-stone-200 bg-white p-5">
              <p className="text-sm text-stone-500">Available to withdraw</p>
              <p className="mt-1 text-3xl font-bold">
                {formatMoney(w.availableCents, "USD")}
              </p>
            </div>
            <div className="rounded-xl border border-stone-200 bg-white p-5">
              <p className="text-sm text-stone-500">Earned in total</p>
              <p className="mt-1 text-3xl font-bold">
                {formatMoney(w.lifetimeEarnedCents, "USD")}
              </p>
            </div>
          </div>

          <h2 className="mt-10 text-xl font-semibold">Request a payout</h2>
          <div className="mt-3 rounded-xl border border-stone-200 bg-white p-5">
            {!isWriter ? (
              <p className="text-stone-600">
                Only approved writers can request payouts.{" "}
                <Link href="/write" className="underline">
                  Become a writer
                </Link>
              </p>
            ) : w.pendingPayout ? (
              <p className="text-stone-700">
                You have a payout of{" "}
                <strong>{formatMoney(w.pendingPayout.amountCents, "USD")}</strong>{" "}
                waiting to be sent ({timeAgo(w.pendingPayout.createdAt)}). You can
                request another one after it is handled.
              </p>
            ) : w.availableCents < w.minPayoutCents ? (
              <p className="text-stone-600">
                You can request a payout once you have at least{" "}
                {formatMoney(w.minPayoutCents, "USD")} available.
              </p>
            ) : (
              <PayoutForm wallet={w} onDone={refresh} />
            )}
          </div>
        </>
      )}

      <h2 className="mt-10 text-xl font-semibold">Payouts</h2>
      <div className="mt-3">
        {payouts.error ? (
          <p className="text-red-700">{payouts.error}</p>
        ) : !payouts.data ? (
          <p className="text-stone-500">Loading...</p>
        ) : payouts.data.payouts.length === 0 ? (
          <p className="text-stone-500">No payouts requested yet.</p>
        ) : (
          <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
            {payouts.data.payouts.map((payout) => (
              <li
                key={payout.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
              >
                <div>
                  <span className="font-medium">
                    {formatMoney(payout.amountCents, "USD")}
                  </span>{" "}
                  <span className="text-stone-500">
                    &middot; {payout.method.replace("_", " ").toLowerCase()} &middot;{" "}
                    {timeAgo(payout.createdAt)}
                  </span>
                  {payout.handledNote ? (
                    <p className="text-xs text-stone-500">Note: {payout.handledNote}</p>
                  ) : null}
                </div>
                <span
                  className={`rounded px-2 py-0.5 text-xs ${PAYOUT_STYLES[payout.status]}`}
                >
                  {PAYOUT_LABELS[payout.status]}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <h2 className="mt-10 text-xl font-semibold">History</h2>
      <div className="mt-3">
        {ledger.error ? (
          <p className="text-red-700">{ledger.error}</p>
        ) : !ledger.data ? (
          <p className="text-stone-500">Loading...</p>
        ) : ledger.data.entries.length === 0 ? (
          <p className="text-stone-500">Nothing here yet.</p>
        ) : (
          <>
            <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
              {ledger.data.entries.map((entry) => (
                <li
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
                >
                  <div>
                    <span className="font-medium">
                      {LEDGER_LABELS[entry.type] ?? entry.type}
                    </span>{" "}
                    <span className="text-stone-500">&middot; {timeAgo(entry.createdAt)}</span>
                    {entry.note ? (
                      <p className="text-xs text-stone-500">{entry.note}</p>
                    ) : null}
                  </div>
                  <span
                    className={`font-semibold ${entry.amountCents < 0 ? "text-stone-700" : "text-emerald-700"}`}
                  >
                    {entry.amountCents < 0 ? "-" : "+"}
                    {formatMoney(Math.abs(entry.amountCents), "USD")}
                  </span>
                </li>
              ))}
            </ul>
            {ledger.data.total > ledger.data.entries.length && ledgerLimit < 50 ? (
              <button
                type="button"
                onClick={() => setLedgerLimit((current) => Math.min(50, current + 20))}
                className="mt-4 rounded-lg border border-stone-300 px-4 py-2 text-sm hover:bg-stone-100"
              >
                Show more
              </button>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

// Location: frontend/src/components/WalletView.tsx
// End of file: WalletView.tsx
