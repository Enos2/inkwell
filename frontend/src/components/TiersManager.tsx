// Project: Inkwell
// Location: frontend/src/components/TiersManager.tsx
// Purpose: Where a writer creates and manages their membership tiers. A tier has a
// name, a description and a price from $1 to $100 for 30 days; readers who join a
// tier can open the writer's members-only chapters. A tier can be edited, switched
// off (people already in it keep their time) and switched back on.

"use client";

import Link from "next/link";
import { useState } from "react";
import { Field, FormMessage, primaryButton } from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { api, errorMessage } from "@/lib/api";
import { formatMoney, parseAmountToCents } from "@/lib/money";
import { useFetch } from "@/lib/useFetch";
import type { MyTier } from "@/lib/walletTypes";

const MIN_CENTS = 100;
const MAX_CENTS = 10_000;

function TierForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial: { name: string; description: string; price: string };
  submitLabel: string;
  onSubmit: (values: {
    name: string;
    description: string;
    priceCents: number;
  }) => Promise<void>;
  onCancel?: () => void;
}) {
  const [name, setName] = useState(initial.name);
  const [description, setDescription] = useState(initial.description);
  const [price, setPrice] = useState(initial.price);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    const priceCents = parseAmountToCents(price);
    if (priceCents === null || priceCents < MIN_CENTS || priceCents > MAX_CENTS) {
      setError("The price must be between $1.00 and $100.00.");
      return;
    }

    setBusy(true);
    try {
      await onSubmit({ name: name.trim(), description: description.trim(), priceCents });
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error ? <FormMessage kind="error">{error}</FormMessage> : null}
      <Field
        label="Tier name"
        required
        maxLength={40}
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <label className="block">
        <span className="text-sm font-medium text-stone-700">
          What members get (optional)
        </span>
        <textarea
          rows={3}
          maxLength={500}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
        />
      </label>
      <Field
        label="Price in US dollars for 30 days ($1 to $100)"
        inputMode="decimal"
        required
        value={price}
        onChange={(event) => setPrice(event.target.value)}
      />
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className={`${primaryButton} max-w-xs`}>
          {busy ? "Saving..." : submitLabel}
        </button>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-stone-300 px-4 py-2.5 text-sm hover:bg-stone-100"
          >
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}

function TierRow({ tier, onChanged }: { tier: MyTier; onChanged: () => void }) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function toggleActive() {
    setError(null);
    setBusy(true);
    try {
      await api(`/memberships/tiers/${tier.id}`, {
        method: "PATCH",
        body: { isActive: !tier.isActive },
      });
      onChanged();
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  if (editing) {
    return (
      <li className="px-4 py-4">
        <TierForm
          initial={{
            name: tier.name,
            description: tier.description ?? "",
            price: (tier.priceCents / 100).toFixed(2),
          }}
          submitLabel="Save tier"
          onCancel={() => setEditing(false)}
          onSubmit={async (values) => {
            await api(`/memberships/tiers/${tier.id}`, {
              method: "PATCH",
              body: {
                name: values.name,
                description: values.description || null,
                priceCents: values.priceCents,
              },
            });
            setEditing(false);
            onChanged();
          }}
        />
      </li>
    );
  }

  return (
    <li className="px-4 py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-md">
          <p className="font-semibold">
            {tier.name}{" "}
            {!tier.isActive ? (
              <span className="ml-2 rounded bg-stone-200 px-2 py-0.5 text-xs font-normal">
                switched off
              </span>
            ) : null}
          </p>
          {tier.description ? (
            <p className="text-sm text-stone-600">{tier.description}</p>
          ) : null}
          <p className="mt-1 text-sm text-stone-500">
            {formatMoney(tier.priceCents, "USD")} for 30 days &middot;{" "}
            {tier.activeMembers} active {tier.activeMembers === 1 ? "member" : "members"}
          </p>
        </div>
        <div className="flex gap-2 text-sm">
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="rounded-lg border border-stone-300 px-3 py-1.5 hover:bg-stone-100"
          >
            Edit
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={toggleActive}
            className="rounded-lg border border-stone-300 px-3 py-1.5 hover:bg-stone-100 disabled:opacity-60"
          >
            {tier.isActive ? "Switch off" : "Switch on"}
          </button>
        </div>
      </div>
      {error ? (
        <div className="mt-3">
          <FormMessage kind="error">{error}</FormMessage>
        </div>
      ) : null}
    </li>
  );
}

export function TiersManager() {
  const { user, ready } = useAuth();
  const [reload, setReload] = useState(0);
  const [creating, setCreating] = useState(false);

  const list = useFetch<{ tiers: MyTier[]; durationDays: number }>(
    user ? "/memberships/my-tiers" : null,
    { reloadKey: reload, keepPrevious: true }
  );

  if (!ready) return <p className="p-8 text-stone-500">Loading...</p>;

  const isWriter =
    !!user && (user.writerStatus === "APPROVED" || user.adminRank === "SUPER_ADMIN");

  if (!user || !isWriter) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Membership tiers</h1>
        <p className="mt-3 text-stone-600">
          Only approved writers can set up memberships.
        </p>
        <Link
          href={user ? "/write" : "/login"}
          className="mt-6 inline-block rounded-lg bg-stone-900 px-5 py-2.5 text-white hover:bg-stone-700"
        >
          {user ? "Become a writer" : "Sign in"}
        </Link>
      </div>
    );
  }

  const refresh = () => setReload((count) => count + 1);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/wallet" className="text-sm text-stone-500 underline">
        &larr; Wallet
      </Link>
      <h1 className="mb-2 mt-3 text-3xl font-bold">Membership tiers</h1>
      <p className="text-sm text-stone-600">
        Readers who join a tier can open your members-only chapters (tick &ldquo;Members
        only&rdquo; on a chapter).
      </p>

      <div className="mt-6">
        {list.error ? (
          <p className="text-red-700">{list.error}</p>
        ) : !list.data ? (
          <p className="text-stone-500">Loading...</p>
        ) : list.data.tiers.length === 0 ? (
          <p className="text-stone-500">You have no tiers yet.</p>
        ) : (
          <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
            {list.data.tiers.map((tier) => (
              <TierRow key={tier.id} tier={tier} onChanged={refresh} />
            ))}
          </ul>
        )}
      </div>

      <div className="mt-8">
        {creating ? (
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <h2 className="mb-3 text-lg font-semibold">New tier</h2>
            <TierForm
              initial={{ name: "", description: "", price: "3.00" }}
              submitLabel="Create tier"
              onCancel={() => setCreating(false)}
              onSubmit={async (values) => {
                await api("/memberships/tiers", {
                  method: "POST",
                  body: {
                    name: values.name,
                    description: values.description || undefined,
                    priceCents: values.priceCents,
                  },
                });
                setCreating(false);
                refresh();
              }}
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="rounded-lg bg-stone-900 px-5 py-2.5 text-white hover:bg-stone-700"
          >
            Add a tier
          </button>
        )}
      </div>
    </div>
  );
}

// Location: frontend/src/components/TiersManager.tsx
// End of file: TiersManager.tsx
