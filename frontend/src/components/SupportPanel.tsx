// Project: Inkwell
// Location: frontend/src/components/SupportPanel.tsx
// Purpose: The "Support this writer" box on a writer's page. Three ways to help:
// a Tip (any amount from $1 to $500, or the same in shillings), a Gift (a small
// fixed-price present like a Rose or a Coffee) and a Membership (a monthly tier
// the writer set up). People choose to pay in US dollars or Kenyan shillings, see
// the exact price in that currency, and are then sent to pay. The writer receives
// their share after the Inkwell fee shown in the box.

"use client";

import Link from "next/link";
import { useState } from "react";
import { FormMessage, primaryButton } from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { SandboxBox, useCheckout } from "@/components/checkout";
import {
  chargeToUsd,
  formatMoney,
  parseAmountToCents,
  usdToCharge,
  type Currency,
  type PaymentConfig,
  type Tier,
} from "@/lib/money";
import type { Profile } from "@/lib/types";
import { useFetch } from "@/lib/useFetch";

type Tab = "tip" | "gift" | "membership";

export function SupportPanel({
  writer,
}: {
  writer: Pick<Profile, "id" | "username" | "displayName">;
}) {
  const { user, ready } = useAuth();
  const config = useFetch<PaymentConfig>("/payments/config");
  const tiers = useFetch<{ tiers: Tier[] }>(
    `/memberships/writers/${writer.username}/tiers`
  );
  const checkout = useCheckout();

  const [tab, setTab] = useState<Tab>("tip");
  const [currency, setCurrency] = useState<Currency>("USD");
  const [amount, setAmount] = useState("5");
  const [message, setMessage] = useState("");
  const [giftId, setGiftId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [formError, setFormError] = useState<string | null>(null);

  if (!ready) return null;

  const box = "mt-10 rounded-xl border border-stone-200 bg-white p-6";

  if (!user) {
    return (
      <section className={box}>
        <h2 className="text-xl font-semibold">Support {writer.displayName}</h2>
        <p className="mt-2 text-sm text-stone-600">
          <Link href="/login" className="underline">
            Sign in
          </Link>{" "}
          to send a tip, a gift or join as a member.
        </p>
      </section>
    );
  }

  if (config.error || !config.data) {
    return (
      <section className={box}>
        <h2 className="text-xl font-semibold">Support {writer.displayName}</h2>
        <p className="mt-2 text-sm text-stone-500">
          {config.error ?? "Loading..."}
        </p>
      </section>
    );
  }

  const settings = config.data;

  if (!settings.paymentsEnabled) {
    return (
      <section className={box}>
        <h2 className="text-xl font-semibold">Support {writer.displayName}</h2>
        <p className="mt-2 text-sm text-stone-500">
          Payments are not switched on yet. Please check back soon.
        </p>
      </section>
    );
  }

  const kesOk = settings.currencies.some((c) => c.code === "KES" && c.available);
  const activeCurrency: Currency = currency === "KES" && !kesOk ? "USD" : currency;
  const money = (usdCents: number) =>
    formatMoney(usdToCharge(usdCents, activeCurrency, settings.kesPerUsd), activeCurrency);

  const selectedGift = settings.giftTypes.find((g) => g.id === giftId) ?? null;

  function sendTip(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);

    const cents = parseAmountToCents(amount);
    if (cents === null) {
      setFormError("Enter an amount like 5 or 5.50.");
      return;
    }
    const usd = chargeToUsd(cents, activeCurrency, settings.kesPerUsd);
    if (usd < settings.tips.minUsdCents || usd > settings.tips.maxUsdCents) {
      setFormError(
        `A tip must be between ${money(settings.tips.minUsdCents)} and ${money(settings.tips.maxUsdCents)}.`
      );
      return;
    }
    void checkout.start("/payments/tip", {
      username: writer.username,
      amountCents: cents,
      currency: activeCurrency,
      message: message.trim() || undefined,
    });
  }

  function sendGift(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);
    if (!selectedGift) {
      setFormError("Choose a gift first.");
      return;
    }
    void checkout.start("/payments/gift", {
      username: writer.username,
      giftTypeId: selectedGift.id,
      quantity,
      currency: activeCurrency,
    });
  }

  const tabButton = (value: Tab, label: string) => (
    <button
      type="button"
      onClick={() => {
        setTab(value);
        setFormError(null);
      }}
      className={`-mb-px border-b-2 px-4 py-2 text-sm ${
        tab === value
          ? "border-stone-900 font-semibold"
          : "border-transparent text-stone-500 hover:text-stone-900"
      }`}
    >
      {label}
    </button>
  );

  return (
    <section className={box}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Support {writer.displayName}</h2>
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
      </div>
      <p className="mt-1 text-xs text-stone-500">
        {settings.writerSharePercent}% of every payment goes to the writer.
      </p>

      <div className="mt-4 flex gap-2 border-b border-stone-200">
        {tabButton("tip", "Tip")}
        {tabButton("gift", "Gift")}
        {tabButton("membership", "Membership")}
      </div>

      <div className="mt-5 space-y-4">
        {formError || checkout.error ? (
          <FormMessage kind="error">{formError ?? checkout.error}</FormMessage>
        ) : null}

        {checkout.pending ? (
          <SandboxBox
            pending={checkout.pending}
            busy={checkout.busy}
            error={null}
            onComplete={() => void checkout.finishSandbox()}
            onCancel={checkout.cancel}
          />
        ) : tab === "tip" ? (
          <form onSubmit={sendTip} className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {[300, 500, 1000, 2000].map((usd) => (
                <button
                  key={usd}
                  type="button"
                  onClick={() =>
                    setAmount(
                      (usdToCharge(usd, activeCurrency, settings.kesPerUsd) / 100).toFixed(0)
                    )
                  }
                  className="rounded-full bg-stone-100 px-3 py-1 text-sm hover:bg-stone-200"
                >
                  {money(usd)}
                </button>
              ))}
            </div>
            <label className="block">
              <span className="text-sm font-medium text-stone-700">
                Amount ({activeCurrency})
              </span>
              <input
                inputMode="decimal"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-stone-700">
                A kind word (optional)
              </span>
              <textarea
                rows={2}
                maxLength={300}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
              />
            </label>
            <button
              type="submit"
              disabled={checkout.busy}
              className={`${primaryButton} max-w-xs`}
            >
              {checkout.busy ? "Starting..." : "Send tip"}
            </button>
          </form>
        ) : tab === "gift" ? (
          <form onSubmit={sendGift} className="space-y-3">
            {settings.giftTypes.length === 0 ? (
              <p className="text-sm text-stone-500">No gifts are available yet.</p>
            ) : (
              <>
                <div className="flex flex-wrap gap-2">
                  {settings.giftTypes.map((gift) => (
                    <button
                      key={gift.id}
                      type="button"
                      onClick={() => setGiftId(gift.id)}
                      className={`rounded-xl border px-4 py-3 text-center text-sm ${
                        giftId === gift.id
                          ? "border-stone-900 bg-stone-900 text-white"
                          : "border-stone-300 hover:bg-stone-100"
                      }`}
                    >
                      <span className="block text-2xl">{gift.emoji}</span>
                      <span className="block font-medium">{gift.name}</span>
                      <span className="block text-xs opacity-80">
                        {money(gift.priceCents)}
                      </span>
                    </button>
                  ))}
                </div>
                <label className="flex items-center gap-2 text-sm">
                  How many
                  <select
                    value={quantity}
                    onChange={(event) => setQuantity(Number(event.target.value))}
                    className="rounded-lg border border-stone-300 px-2 py-1"
                  >
                    {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
                {selectedGift ? (
                  <p className="text-sm text-stone-600">
                    Total: <strong>{money(selectedGift.priceCents * quantity)}</strong>
                  </p>
                ) : null}
                <button
                  type="submit"
                  disabled={checkout.busy}
                  className={`${primaryButton} max-w-xs`}
                >
                  {checkout.busy ? "Starting..." : "Send gift"}
                </button>
              </>
            )}
          </form>
        ) : (
          <div className="space-y-3">
            {tiers.error ? (
              <p className="text-sm text-red-700">{tiers.error}</p>
            ) : !tiers.data ? (
              <p className="text-sm text-stone-500">Loading...</p>
            ) : tiers.data.tiers.length === 0 ? (
              <p className="text-sm text-stone-500">
                {writer.displayName} has not set up memberships yet.
              </p>
            ) : (
              tiers.data.tiers.map((tier) => (
                <div
                  key={tier.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 p-4"
                >
                  <div className="max-w-md">
                    <p className="font-semibold">{tier.name}</p>
                    {tier.description ? (
                      <p className="text-sm text-stone-600">{tier.description}</p>
                    ) : null}
                    <p className="mt-1 text-xs text-stone-500">
                      {money(tier.priceCents)} for {settings.membershipDays} days.
                      Unlocks this writer&apos;s members-only chapters.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={checkout.busy}
                    onClick={() =>
                      void checkout.start("/payments/membership", {
                        tierId: tier.id,
                        currency: activeCurrency,
                      })
                    }
                    className="rounded-lg bg-stone-900 px-4 py-2 text-sm text-white hover:bg-stone-700 disabled:opacity-60"
                  >
                    Join
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </section>
  );
}

// Location: frontend/src/components/SupportPanel.tsx
// End of file: SupportPanel.tsx
