// Project: Inkwell
// Location: frontend/src/components/AdminGifts.tsx
// Purpose: The gift menu for the Super Admin: every gift readers can send (an emoji,
// a name and a price from $0.50 to $500), with a way to change a price, switch a
// gift off or on, add a new gift, or add the four starter gifts (Rose, Coffee,
// Crown, Trophy) when the menu is empty.

"use client";

import { useState } from "react";
import { Field, FormMessage, primaryButton } from "@/components/AuthCard";
import { api, errorMessage } from "@/lib/api";
import { formatMoney, parseAmountToCents, type GiftType } from "@/lib/money";
import { useFetch } from "@/lib/useFetch";

const MIN_CENTS = 50;
const MAX_CENTS = 50_000;

function NewGiftForm({ onCreated }: { onCreated: () => void }) {
  const [emoji, setEmoji] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    const priceCents = parseAmountToCents(price);
    if (priceCents === null || priceCents < MIN_CENTS || priceCents > MAX_CENTS) {
      setError("The price must be between $0.50 and $500.00.");
      return;
    }

    setBusy(true);
    try {
      await api("/admin/payments/gift-types", {
        method: "POST",
        body: { name: name.trim(), emoji: emoji.trim(), priceCents },
      });
      setEmoji("");
      setName("");
      setPrice("");
      onCreated();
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
      <h3 className="font-semibold">Add a gift</h3>
      {error ? <FormMessage kind="error">{error}</FormMessage> : null}
      <div className="grid gap-3 sm:grid-cols-3">
        <Field
          label="Emoji"
          required
          maxLength={8}
          value={emoji}
          onChange={(event) => setEmoji(event.target.value)}
        />
        <Field
          label="Name"
          required
          maxLength={30}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <Field
          label="Price in US dollars"
          inputMode="decimal"
          required
          value={price}
          onChange={(event) => setPrice(event.target.value)}
        />
      </div>
      <button type="submit" disabled={busy} className={`${primaryButton} max-w-xs`}>
        {busy ? "Adding..." : "Add gift"}
      </button>
    </form>
  );
}

export function AdminGifts() {
  const [reload, setReload] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const list = useFetch<{ giftTypes: GiftType[] }>("/admin/payments/gift-types", {
    reloadKey: reload,
    keepPrevious: true,
  });

  const refresh = () => setReload((count) => count + 1);

  async function run(work: () => Promise<unknown>) {
    setError(null);
    setBusy(true);
    try {
      await work();
      refresh();
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  function changePrice(gift: GiftType) {
    const text = window.prompt(
      `New price for ${gift.name} in US dollars (0.50 to 500)`,
      (gift.priceCents / 100).toFixed(2)
    );
    if (text === null) return;
    const priceCents = parseAmountToCents(text);
    if (priceCents === null || priceCents < MIN_CENTS || priceCents > MAX_CENTS) {
      setError("The price must be between $0.50 and $500.00.");
      return;
    }
    void run(() =>
      api(`/admin/payments/gift-types/${gift.id}`, {
        method: "PATCH",
        body: { priceCents },
      })
    );
  }

  return (
    <div className="space-y-4">
      {error ? <FormMessage kind="error">{error}</FormMessage> : null}

      {list.error ? (
        <p className="text-red-700">{list.error}</p>
      ) : !list.data ? (
        <p className="text-stone-500">Loading...</p>
      ) : list.data.giftTypes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 p-8 text-center">
          <p className="text-stone-600">There are no gifts yet.</p>
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void run(() =>
                api("/admin/payments/gift-types/seed-defaults", { method: "POST" })
              )
            }
            className="mt-4 rounded-lg bg-stone-900 px-5 py-2.5 text-white hover:bg-stone-700 disabled:opacity-60"
          >
            Add the 4 starter gifts
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {list.data.giftTypes.map((gift) => (
            <li
              key={gift.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <div className={gift.isActive ? "" : "opacity-50"}>
                <span className="mr-2 text-2xl">{gift.emoji}</span>
                <span className="font-medium">{gift.name}</span>{" "}
                <span className="text-stone-500">
                  &middot; {formatMoney(gift.priceCents, "USD")}
                  {!gift.isActive ? " \u00b7 switched off" : ""}
                </span>
              </div>
              <div className="flex gap-2 text-sm">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => changePrice(gift)}
                  className="rounded-lg border border-stone-300 px-3 py-1.5 hover:bg-stone-100 disabled:opacity-60"
                >
                  Change price
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void run(() =>
                      api(`/admin/payments/gift-types/${gift.id}`, {
                        method: "PATCH",
                        body: { isActive: !gift.isActive },
                      })
                    )
                  }
                  className="rounded-lg border border-stone-300 px-3 py-1.5 hover:bg-stone-100 disabled:opacity-60"
                >
                  {gift.isActive ? "Switch off" : "Switch on"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <NewGiftForm onCreated={refresh} />
    </div>
  );
}

// Location: frontend/src/components/AdminGifts.tsx
// End of file: AdminGifts.tsx
