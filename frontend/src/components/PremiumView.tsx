// Project: Inkwell
// Location: frontend/src/components/PremiumView.tsx
// Purpose: The Premium page. Premium removes all ads while reading, for 30 days at
// a time, and buying it again adds 30 more days. Shows the price in US dollars or
// Kenyan shillings, whether the person already has Premium and until when, and the
// button to pay.

"use client";

import Link from "next/link";
import { useState } from "react";
import { FormMessage } from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { SandboxBox, useCheckout } from "@/components/checkout";
import {
  formatMoney,
  isInFuture,
  usdToCharge,
  type Currency,
  type PaymentConfig,
} from "@/lib/money";
import { useFetch } from "@/lib/useFetch";

export function PremiumView() {
  const { user, ready } = useAuth();
  const config = useFetch<PaymentConfig>("/payments/config");
  const checkout = useCheckout();
  const [currency, setCurrency] = useState<Currency>("USD");

  if (!ready) return <p className="p-8 text-stone-500">Loading...</p>;

  const settings = config.data;
  const kesOk = !!settings?.currencies.some((c) => c.code === "KES" && c.available);
  const activeCurrency: Currency = currency === "KES" && !kesOk ? "USD" : currency;

  const until = user?.premiumUntil ? new Date(user.premiumUntil) : null;
  const active = isInFuture(user?.premiumUntil ?? null);

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <h1 className="text-3xl font-bold">Inkwell Premium</h1>
      <p className="mt-3 text-stone-600">
        Read without ads. Premium lasts {settings?.premium.days ?? 30} days, and buying
        it again adds another {settings?.premium.days ?? 30} days.
      </p>

      <div className="mt-8 rounded-xl border border-stone-200 bg-white p-6">
        {config.error ? (
          <FormMessage kind="error">{config.error}</FormMessage>
        ) : !settings ? (
          <p className="text-stone-500">Loading...</p>
        ) : !settings.paymentsEnabled ? (
          <p className="text-stone-600">
            Payments are not switched on yet. Please check back soon.
          </p>
        ) : !user ? (
          <p className="text-stone-600">
            <Link href="/login" className="underline">
              Sign in
            </Link>{" "}
            to get Premium.
          </p>
        ) : (
          <div className="space-y-4">
            {active ? (
              <FormMessage kind="success">
                You have Premium until {until?.toLocaleDateString()}.
              </FormMessage>
            ) : null}

            <p className="text-3xl font-bold">
              {formatMoney(
                usdToCharge(settings.premium.priceCents, activeCurrency, settings.kesPerUsd),
                activeCurrency
              )}
              <span className="text-base font-normal text-stone-500">
                {" "}
                / {settings.premium.days} days
              </span>
            </p>

            {kesOk ? (
              <label className="flex items-center gap-2 text-sm">
                Pay in
                <select
                  value={activeCurrency}
                  onChange={(event) => setCurrency(event.target.value as Currency)}
                  className="rounded-lg border border-stone-300 px-2 py-1"
                >
                  <option value="USD">US dollars</option>
                  <option value="KES">Kenyan shillings (M-Pesa, cards)</option>
                </select>
              </label>
            ) : null}

            {checkout.error ? (
              <FormMessage kind="error">{checkout.error}</FormMessage>
            ) : null}

            {checkout.pending ? (
              <SandboxBox
                pending={checkout.pending}
                busy={checkout.busy}
                error={null}
                onComplete={() => void checkout.finishSandbox()}
                onCancel={checkout.cancel}
              />
            ) : (
              <button
                type="button"
                disabled={checkout.busy}
                onClick={() =>
                  void checkout.start("/payments/premium", { currency: activeCurrency })
                }
                className="w-full rounded-lg bg-stone-900 px-4 py-3 font-medium text-white hover:bg-stone-700 disabled:opacity-60"
              >
                {checkout.busy ? "Starting..." : active ? "Add 30 more days" : "Get Premium"}
              </button>
            )}
          </div>
        )}
      </div>

      <p className="mt-6 text-sm text-stone-500">
        <Link href="/payments" className="underline">
          See your payments
        </Link>
      </p>
    </div>
  );
}

// Location: frontend/src/components/PremiumView.tsx
// End of file: PremiumView.tsx
