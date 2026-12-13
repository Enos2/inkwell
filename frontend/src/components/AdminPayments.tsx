// Project: Inkwell
// Location: frontend/src/components/AdminPayments.tsx
// Purpose: The payments area for the Super Admin (/admin/payments), in four tabs:
// Overview (money in, what writers earned, what Inkwell keeps, what is owed to
// writers, and the settings: shilling exchange rate, Premium price and the
// Inkwell fee), Payouts, Gifts and All payments. Only the Super Admin can use it.

"use client";

import Link from "next/link";
import { useState } from "react";
import { Field, FormMessage, primaryButton } from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { AdminGifts } from "@/components/AdminGifts";
import { AdminPaymentsList } from "@/components/AdminPaymentsList";
import { AdminPayouts } from "@/components/AdminPayouts";
import { api, errorMessage } from "@/lib/api";
import { formatMoney, parseAmountToCents, PURPOSE_LABELS, type PaymentItem } from "@/lib/money";
import { useFetch } from "@/lib/useFetch";
import type { PaymentSettings, PaymentsSummary } from "@/lib/walletTypes";

type Tab = "overview" | "payouts" | "gifts" | "payments";

function SettingsForm({ initial }: { initial: PaymentSettings }) {
  const [rate, setRate] = useState(initial.kesPerUsd === null ? "" : String(initial.kesPerUsd));
  const [premium, setPremium] = useState((initial.premiumPriceCents / 100).toFixed(2));
  const [fee, setFee] = useState(String(initial.platformFeePercent));
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setDone(null);

    // Only the settings that changed are sent.
    const body: Record<string, number> = {};

    const rateText = rate.trim();
    if (rateText !== "" && Number(rateText) !== initial.kesPerUsd) {
      const value = Number(rateText);
      if (!Number.isFinite(value) || value < 1 || value > 100_000) {
        setError("The shilling rate must be a number between 1 and 100000.");
        return;
      }
      body.kesPerUsd = value;
    }

    const premiumCents = parseAmountToCents(premium);
    if (premiumCents === null || premiumCents < 100 || premiumCents > 10_000) {
      setError("The Premium price must be between $1.00 and $100.00.");
      return;
    }
    if (premiumCents !== initial.premiumPriceCents) body.premiumPriceCents = premiumCents;

    const feeValue = Number(fee);
    if (fee.trim() === "" || !Number.isFinite(feeValue) || feeValue < 0 || feeValue > 50) {
      setError("The Inkwell fee must be between 0 and 50 percent.");
      return;
    }
    if (feeValue !== initial.platformFeePercent) body.platformFeePercent = feeValue;

    if (Object.keys(body).length === 0) {
      setDone("Nothing changed.");
      return;
    }

    setBusy(true);
    try {
      await api("/admin/payments/settings", { method: "PUT", body });
      setDone("Settings saved. They apply to new payments.");
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-xl border border-stone-200 bg-white p-5"
    >
      <h3 className="font-semibold">Settings</h3>
      {error ? <FormMessage kind="error">{error}</FormMessage> : null}
      {done ? <FormMessage kind="success">{done}</FormMessage> : null}
      <Field
        label={`Kenyan shillings per US dollar${initial.kesPerUsd === null ? " (not set: shilling payments are off)" : ""}`}
        inputMode="decimal"
        value={rate}
        onChange={(event) => setRate(event.target.value)}
      />
      <Field
        label="Premium price in US dollars (30 days)"
        inputMode="decimal"
        value={premium}
        onChange={(event) => setPremium(event.target.value)}
      />
      <Field
        label="Inkwell fee in percent (kept from tips, gifts and memberships)"
        inputMode="decimal"
        value={fee}
        onChange={(event) => setFee(event.target.value)}
      />
      <button type="submit" disabled={busy} className={`${primaryButton} max-w-xs`}>
        {busy ? "Saving..." : "Save settings"}
      </button>
    </form>
  );
}

function Overview() {
  const summary = useFetch<PaymentsSummary>("/admin/payments/summary");
  const settings = useFetch<{ settings: PaymentSettings }>("/admin/payments/settings");

  const card = (label: string, cents: number, note?: string) => (
    <div className="rounded-xl border border-stone-200 bg-white p-4">
      <p className="text-sm text-stone-500">{label}</p>
      <p className="mt-1 text-2xl font-bold">{formatMoney(cents, "USD")}</p>
      {note ? <p className="mt-1 text-xs text-stone-500">{note}</p> : null}
    </div>
  );

  return (
    <div className="space-y-8">
      {summary.error ? (
        <p className="text-red-700">{summary.error}</p>
      ) : !summary.data ? (
        <p className="text-stone-500">Loading...</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {card("Money received", summary.data.grossCents)}
            {card(
              "Kept by Inkwell",
              summary.data.platformRevenueCents,
              "Before Paystack's own fees"
            )}
            {card("Earned by writers", summary.data.writerEarnedCents)}
            {card(
              "Owed to writers now",
              summary.data.owedToWritersCents,
              "Earned minus payouts"
            )}
            {card(
              `Payouts waiting (${summary.data.pendingPayouts.count})`,
              summary.data.pendingPayouts.amountCents
            )}
          </div>

          {summary.data.byPurpose.length > 0 ? (
            <div>
              <h3 className="mb-2 font-semibold">By kind of payment</h3>
              <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white text-sm">
                {summary.data.byPurpose.map((row) => (
                  <li key={row.purpose} className="flex justify-between px-4 py-2">
                    <span>
                      {PURPOSE_LABELS[row.purpose as PaymentItem["purpose"]] ?? row.purpose}{" "}
                      <span className="text-stone-500">({row.payments})</span>
                    </span>
                    <span>{formatMoney(row.grossCents, "USD")}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </>
      )}

      {settings.error ? (
        <p className="text-red-700">{settings.error}</p>
      ) : !settings.data ? null : (
        <SettingsForm initial={settings.data.settings} />
      )}
    </div>
  );
}

export function AdminPayments() {
  const { user, ready } = useAuth();
  const [tab, setTab] = useState<Tab>("overview");

  if (!ready) return <p className="p-8 text-stone-500">Loading...</p>;

  if (!user || user.adminRank !== "SUPER_ADMIN") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Payments</h1>
        <p className="mt-3 text-stone-600">
          Only the Super Admin can manage payments.
        </p>
        <Link href="/admin" className="mt-4 inline-block underline">
          Back to Admin
        </Link>
      </div>
    );
  }

  const tabs: readonly (readonly [Tab, string])[] = [
    ["overview", "Overview"],
    ["payouts", "Payouts"],
    ["gifts", "Gifts"],
    ["payments", "All payments"],
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link href="/admin" className="text-sm text-stone-500 underline">
        &larr; Admin
      </Link>
      <h1 className="mb-6 mt-3 text-3xl font-bold">Payments</h1>

      <div className="flex gap-2 border-b border-stone-200">
        {tabs.map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm ${
              tab === value
                ? "border-stone-900 font-semibold"
                : "border-transparent text-stone-500 hover:text-stone-900"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "overview" ? (
          <Overview />
        ) : tab === "payouts" ? (
          <AdminPayouts />
        ) : tab === "gifts" ? (
          <AdminGifts />
        ) : (
          <AdminPaymentsList />
        )}
      </div>
    </div>
  );
}

// Location: frontend/src/components/AdminPayments.tsx
// End of file: AdminPayments.tsx
