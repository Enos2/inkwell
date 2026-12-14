// Project: Inkwell
// Location: frontend/src/components/AdminAds.tsx
// Purpose: The ad manager (/admin/ads). Admins with the "manage ads" ability can
// create ads (a title, a picture and/or text, a link, where it shows, when it runs,
// and optionally only for certain countries or story tags), pause, resume, edit and
// delete them, and see views, clicks and the click rate of each. Admins with the
// "switch AdSense" ability can also turn Google AdSense on or off and set the
// publisher id.

"use client";

import Link from "next/link";
import { useState } from "react";
import { Field, FormMessage, primaryButton } from "@/components/AuthCard";
import { useAuth } from "@/components/AuthProvider";
import { ImageUploader } from "@/components/ImageUploader";
import {
  buildAdPayload,
  defaultAdDates,
  isoToLocalInput,
  type AdFormValues,
  type AdStatus,
  type AdminAd,
  type Placement,
} from "@/lib/ads";
import { api, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/useFetch";

const PLACEMENTS: readonly (readonly [Placement, string])[] = [
  ["TOP_BANNER", "Top of a story page"],
  ["UNDER_POST", "Under a story, before the comments"],
  ["BETWEEN_CHAPTERS", "At the end of a chapter"],
];

const STATUS_STYLES: Record<AdStatus, string> = {
  live: "bg-emerald-100 text-emerald-800",
  scheduled: "bg-sky-100 text-sky-800",
  paused: "bg-amber-100 text-amber-800",
  expired: "bg-stone-200 text-stone-700",
};

function AdForm({
  ad,
  onSaved,
  onCancel,
}: {
  ad: AdminAd | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [values, setValues] = useState<AdFormValues>(() => {
    if (ad) {
      return {
        title: ad.title,
        bodyText: ad.bodyText ?? "",
        imageUrl: ad.imageUrl ?? "",
        linkUrl: ad.linkUrl,
        placement: ad.placement,
        startsAtLocal: isoToLocalInput(ad.startsAt),
        endsAtLocal: isoToLocalInput(ad.endsAt),
        isActive: ad.isActive,
        countriesText: ad.targetCountries.join(", "),
        tagsText: ad.targetTags.join(", "),
      };
    }
    const dates = defaultAdDates();
    return {
      title: "",
      bodyText: "",
      imageUrl: "",
      linkUrl: "",
      placement: "UNDER_POST",
      startsAtLocal: dates.start,
      endsAtLocal: dates.end,
      isActive: true,
      countriesText: "",
      tagsText: "",
    };
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof AdFormValues>(key: K, value: AdFormValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }));

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    const check = buildAdPayload(values, ad ? "update" : "create");
    if (check.error || !check.payload) {
      setError(check.error);
      return;
    }

    setBusy(true);
    try {
      if (ad) {
        await api(`/admin/ads/${ad.id}`, { method: "PATCH", body: check.payload });
      } else {
        await api("/admin/ads", { method: "POST", body: check.payload });
      }
      onSaved();
    } catch (problem) {
      setError(errorMessage(problem));
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-xl border border-stone-200 bg-white p-5"
    >
      <h3 className="text-lg font-semibold">{ad ? "Edit ad" : "New ad"}</h3>
      {error ? <FormMessage kind="error">{error}</FormMessage> : null}

      <Field
        label="Title"
        required
        maxLength={100}
        value={values.title}
        onChange={(event) => set("title", event.target.value)}
      />
      <label className="block">
        <span className="text-sm font-medium text-stone-700">
          Text (optional if there is a picture)
        </span>
        <textarea
          rows={2}
          maxLength={300}
          value={values.bodyText}
          onChange={(event) => set("bodyText", event.target.value)}
          className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
        />
      </label>

      <div className="space-y-2">
        <Field
          label="Picture link (https://, optional if there is text)"
          type="url"
          value={values.imageUrl}
          onChange={(event) => set("imageUrl", event.target.value)}
        />
        <ImageUploader
          purpose="AD"
          label="Or upload a picture"
          onUploaded={(url) => set("imageUrl", url)}
        />
      </div>

      <Field
        label="Where the ad goes when someone clicks (https://)"
        type="url"
        required
        value={values.linkUrl}
        onChange={(event) => set("linkUrl", event.target.value)}
      />

      <label className="block">
        <span className="text-sm font-medium text-stone-700">Where it shows</span>
        <select
          value={values.placement}
          onChange={(event) => set("placement", event.target.value as Placement)}
          className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
        >
          {PLACEMENTS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field
          label="Starts"
          type="datetime-local"
          required
          value={values.startsAtLocal}
          onChange={(event) => set("startsAtLocal", event.target.value)}
        />
        <Field
          label="Ends"
          type="datetime-local"
          required
          value={values.endsAtLocal}
          onChange={(event) => set("endsAtLocal", event.target.value)}
        />
      </div>

      <Field
        label="Only show in these countries (2-letter codes, for example KE, UG). Empty means everywhere."
        value={values.countriesText}
        onChange={(event) => set("countriesText", event.target.value)}
      />
      <Field
        label="Only show on stories with these tags (for example romance, science-fiction). Empty means all stories."
        value={values.tagsText}
        onChange={(event) => set("tagsText", event.target.value)}
      />

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={values.isActive}
          onChange={(event) => set("isActive", event.target.checked)}
        />
        Active (untick to keep it paused)
      </label>

      <div className="flex gap-2">
        <button type="submit" disabled={busy} className={`${primaryButton} max-w-xs`}>
          {busy ? "Saving..." : ad ? "Save ad" : "Create ad"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-stone-300 px-4 py-2.5 text-sm hover:bg-stone-100"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function AdsTab() {
  const [status, setStatus] = useState<"all" | AdStatus>("all");
  const [reload, setReload] = useState(0);
  const [editing, setEditing] = useState<AdminAd | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const list = useFetch<{ ads: AdminAd[]; total: number }>(
    `/admin/ads?status=${status}&limit=50`,
    { reloadKey: reload, keepPrevious: true }
  );

  const refresh = () => setReload((count) => count + 1);

  async function run(id: string, work: () => Promise<unknown>) {
    setError(null);
    setBusyId(id);
    try {
      await work();
      refresh();
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusyId(null);
    }
  }

  if (editing) {
    return (
      <AdForm
        ad={editing === "new" ? null : editing}
        onCancel={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          refresh();
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm">
          Show
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as "all" | AdStatus)}
            className="rounded-lg border border-stone-300 px-2 py-1"
          >
            <option value="all">All</option>
            <option value="live">Live</option>
            <option value="scheduled">Scheduled</option>
            <option value="paused">Paused</option>
            <option value="expired">Expired</option>
          </select>
        </label>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="rounded-lg bg-stone-900 px-5 py-2.5 text-sm text-white hover:bg-stone-700"
        >
          New ad
        </button>
      </div>

      {error ? <FormMessage kind="error">{error}</FormMessage> : null}

      {list.error ? (
        <p className="text-red-700">{list.error}</p>
      ) : !list.data ? (
        <p className="text-stone-500">Loading...</p>
      ) : list.data.ads.length === 0 ? (
        <p className="text-stone-500">No ads here.</p>
      ) : (
        <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {list.data.ads.map((ad) => (
            <li key={ad.id} className="px-4 py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="max-w-xl">
                  <p className="font-semibold">
                    {ad.title}{" "}
                    <span
                      className={`ml-1 rounded px-2 py-0.5 text-xs font-normal ${STATUS_STYLES[ad.status]}`}
                    >
                      {ad.status}
                    </span>
                  </p>
                  <p className="text-xs text-stone-500">
                    {PLACEMENTS.find(([value]) => value === ad.placement)?.[1] ??
                      ad.placement}{" "}
                    &middot; {new Date(ad.startsAt).toLocaleDateString()} to{" "}
                    {new Date(ad.endsAt).toLocaleDateString()}
                  </p>
                  <p className="mt-1 text-sm text-stone-600">
                    {ad.views} views &middot; {ad.clicks} clicks &middot;{" "}
                    {ad.clickRatePercent}% click rate
                  </p>
                  {ad.targetCountries.length > 0 || ad.targetTags.length > 0 ? (
                    <p className="text-xs text-stone-500">
                      {ad.targetCountries.length > 0
                        ? `Countries: ${ad.targetCountries.join(", ")}. `
                        : ""}
                      {ad.targetTags.length > 0
                        ? `Tags: ${ad.targetTags.join(", ")}.`
                        : ""}
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-2 text-sm">
                  <button
                    type="button"
                    disabled={busyId === ad.id}
                    onClick={() =>
                      void run(ad.id, () =>
                        api(`/admin/ads/${ad.id}`, {
                          method: "PATCH",
                          body: { isActive: !ad.isActive },
                        })
                      )
                    }
                    className="rounded-lg border border-stone-300 px-3 py-1.5 hover:bg-stone-100 disabled:opacity-60"
                  >
                    {ad.isActive ? "Pause" : "Resume"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(ad)}
                    className="rounded-lg border border-stone-300 px-3 py-1.5 hover:bg-stone-100"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={busyId === ad.id}
                    onClick={() => {
                      if (!window.confirm(`Delete the ad "${ad.title}"? This cannot be undone.`)) {
                        return;
                      }
                      void run(ad.id, () => api(`/admin/ads/${ad.id}`, { method: "DELETE" }));
                    }}
                    className="rounded-lg border border-red-300 px-3 py-1.5 text-red-800 hover:bg-red-50 disabled:opacity-60"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AdsenseForm({ initial }: { initial: { enabled: boolean; clientId: string | null } }) {
  const [enabled, setEnabled] = useState(initial.enabled);
  const [clientId, setClientId] = useState(initial.clientId ?? "");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setDone(null);

    const id = clientId.trim();
    if (id && !/^ca-pub-\d{10,20}$/.test(id)) {
      setError("The publisher id looks like ca-pub-1234567890123456.");
      return;
    }
    if (enabled && !id) {
      setError("Add your AdSense publisher id before turning AdSense on.");
      return;
    }

    setBusy(true);
    try {
      await api("/admin/ads/adsense", {
        method: "PUT",
        body: { enabled, clientId: id || undefined },
      });
      setDone(enabled ? "AdSense is on." : "AdSense is off.");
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
      <p className="text-sm text-stone-600">
        When none of your own ads fit a spot, Google AdSense can fill it. You need an
        approved AdSense account first. Premium readers never see AdSense either.
      </p>
      {error ? <FormMessage kind="error">{error}</FormMessage> : null}
      {done ? <FormMessage kind="success">{done}</FormMessage> : null}
      <Field
        label="AdSense publisher id (ca-pub-...)"
        value={clientId}
        onChange={(event) => setClientId(event.target.value)}
      />
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(event) => setEnabled(event.target.checked)}
        />
        Turn AdSense on
      </label>
      <button type="submit" disabled={busy} className={`${primaryButton} max-w-xs`}>
        {busy ? "Saving..." : "Save"}
      </button>
    </form>
  );
}

function AdsenseTab() {
  const settings = useFetch<{ adsense: { enabled: boolean; clientId: string | null } }>(
    "/admin/ads/adsense"
  );

  if (settings.error) return <p className="text-red-700">{settings.error}</p>;
  if (!settings.data) return <p className="text-stone-500">Loading...</p>;
  return <AdsenseForm initial={settings.data.adsense} />;
}

export function AdminAds() {
  const { user, ready, permissions } = useAuth();
  const [tab, setTab] = useState<"ads" | "adsense">("ads");

  if (!ready) return <p className="p-8 text-stone-500">Loading...</p>;

  const canAds = permissions.includes("MANAGE_ADS");
  const canAdsense = permissions.includes("TOGGLE_ADSENSE");

  if (!user || user.adminRank === null || (!canAds && !canAdsense)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Ads</h1>
        <p className="mt-3 text-stone-600">You do not have permission to manage ads.</p>
        <Link href="/admin" className="mt-4 inline-block underline">
          Back to Admin
        </Link>
      </div>
    );
  }

  const activeTab = tab === "ads" && !canAds ? "adsense" : tab;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link href="/admin" className="text-sm text-stone-500 underline">
        &larr; Admin
      </Link>
      <h1 className="mb-6 mt-3 text-3xl font-bold">Ads</h1>

      <div className="flex gap-2 border-b border-stone-200">
        {canAds ? (
          <button
            type="button"
            onClick={() => setTab("ads")}
            className={`-mb-px border-b-2 px-4 py-2 text-sm ${
              activeTab === "ads"
                ? "border-stone-900 font-semibold"
                : "border-transparent text-stone-500 hover:text-stone-900"
            }`}
          >
            Your ads
          </button>
        ) : null}
        {canAdsense ? (
          <button
            type="button"
            onClick={() => setTab("adsense")}
            className={`-mb-px border-b-2 px-4 py-2 text-sm ${
              activeTab === "adsense"
                ? "border-stone-900 font-semibold"
                : "border-transparent text-stone-500 hover:text-stone-900"
            }`}
          >
            Google AdSense
          </button>
        ) : null}
      </div>

      <div className="mt-6">{activeTab === "ads" ? <AdsTab /> : <AdsenseTab />}</div>
    </div>
  );
}

// Location: frontend/src/components/AdminAds.tsx
// End of file: AdminAds.tsx
