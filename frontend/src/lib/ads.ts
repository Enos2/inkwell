// Project: Inkwell
// Location: frontend/src/lib/ads.ts
// Purpose: Everything about ads that does not need a screen: the shapes of the
// information the backend sends, deciding what to show in an ad spot (one of your
// own ads, Google AdSense, or nothing), building the safe click address, loading
// AdSense, and checking the admin's ad form with the same rules as the backend.
// Ads are never shown to Premium readers: the backend tells the website that.

export type Placement = "TOP_BANNER" | "SIDEBAR" | "BETWEEN_CHAPTERS" | "UNDER_POST";

export type ServedAd = {
  id: string;
  title: string;
  imageUrl: string | null;
  bodyText: string | null;
  placement: Placement;
  sponsored: boolean;
  clickUrl: string;
};

export type ServeAdsReply = {
  ads: ServedAd[];
  adFree: boolean;
  adsense: { enabled: boolean; clientId: string | null };
};

export type AdStatus = "live" | "scheduled" | "expired" | "paused";

export type AdminAd = {
  id: string;
  title: string;
  imageUrl: string | null;
  bodyText: string | null;
  linkUrl: string;
  placement: Placement;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
  targetCountries: string[];
  targetTags: string[];
  views: number;
  clicks: number;
  clickRatePercent: number;
  status: AdStatus;
  createdAt: string;
  createdBy: { id: string; username: string } | null;
};

export type WhatToShow =
  | { kind: "house"; ad: ServedAd }
  | { kind: "adsense"; clientId: string }
  | { kind: "none" };

// Your own ad wins. If there is none, AdSense (when switched on). Premium readers
// and failed requests show nothing.
export function whatToShow(reply: ServeAdsReply | null): WhatToShow {
  if (!reply || reply.adFree) return { kind: "none" };
  const ad = reply.ads[0];
  if (ad) return { kind: "house", ad };
  if (reply.adsense.enabled && reply.adsense.clientId) {
    return { kind: "adsense", clientId: reply.adsense.clientId };
  }
  return { kind: "none" };
}

// The backend gives a click address like "/api/ads/ID/click". Clicks must go
// through the backend (so they are counted), so the address is joined to the
// backend's own web address.
export function adClickHref(apiUrl: string, clickUrl: string): string {
  if (clickUrl.startsWith("https://")) return clickUrl;
  if (!clickUrl.startsWith("/")) return "#";
  try {
    return new URL(apiUrl).origin + clickUrl;
  } catch {
    return "#";
  }
}

export function adsenseScriptUrl(clientId: string): string | null {
  if (!/^ca-pub-\d{10,20}$/.test(clientId)) return null;
  return `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`;
}

// Adds the Google AdSense script to the page once. With it, Google places its own
// ads ("auto ads").
export function loadAdsense(clientId: string): void {
  const src = adsenseScriptUrl(clientId);
  if (!src || typeof document === "undefined") return;
  if (document.querySelector("script[data-inkwell-adsense]")) return;

  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  script.crossOrigin = "anonymous";
  script.dataset.inkwellAdsense = "true";
  document.head.appendChild(script);
}

// ---------------------------------------------------------------- admin form

export function splitList(text: string, upper = false): string[] {
  return text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => (upper ? item.toUpperCase() : item.toLowerCase()));
}

// Turns a saved time into the text a date-time input understands (local time).
export function isoToLocalInput(iso: string): string {
  const date = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// A new ad starts now and runs for 30 days.
export function defaultAdDates(now: number = Date.now()): { start: string; end: string } {
  return {
    start: isoToLocalInput(new Date(now).toISOString()),
    end: isoToLocalInput(new Date(now + 30 * 86_400_000).toISOString()),
  };
}

export type AdFormValues = {
  title: string;
  bodyText: string;
  imageUrl: string;
  linkUrl: string;
  placement: Placement;
  startsAtLocal: string;
  endsAtLocal: string;
  isActive: boolean;
  countriesText: string;
  tagsText: string;
};

export type AdPayload = {
  title: string;
  imageUrl: string | null | undefined;
  bodyText: string | null | undefined;
  linkUrl: string;
  placement: Placement;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
  targetCountries: string[];
  targetTags: string[];
};

const isHttps = (value: string) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

// mode "update" sends null for an empty image or text (which clears it); mode
// "create" leaves them out.
export function buildAdPayload(
  values: AdFormValues,
  mode: "create" | "update"
): { error: string | null; payload: AdPayload | null } {
  const fail = (error: string) => ({ error, payload: null });

  const title = values.title.trim();
  const bodyText = values.bodyText.trim();
  const imageUrl = values.imageUrl.trim();
  const linkUrl = values.linkUrl.trim();

  if (!title) return fail("Give the ad a title.");
  if (!imageUrl && !bodyText) return fail("An ad needs a picture or some text.");
  if (imageUrl && !isHttps(imageUrl)) return fail("The picture link must start with https://");
  if (!isHttps(linkUrl)) return fail("The ad link must start with https://");

  const start = new Date(values.startsAtLocal);
  const end = new Date(values.endsAtLocal);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return fail("Choose when the ad starts and ends.");
  }
  if (end.getTime() <= start.getTime()) return fail("The end must be after the start.");

  const countries = splitList(values.countriesText, true);
  if (countries.some((code) => !/^[A-Z]{2}$/.test(code))) {
    return fail("Use 2-letter country codes separated by commas, for example KE, UG, TZ.");
  }
  const tags = splitList(values.tagsText);
  if (tags.some((tag) => tag.length < 2 || tag.length > 30)) {
    return fail("Each tag needs 2 to 30 characters.");
  }

  return {
    error: null,
    payload: {
      title,
      imageUrl: imageUrl || (mode === "update" ? null : undefined),
      bodyText: bodyText || (mode === "update" ? null : undefined),
      linkUrl,
      placement: values.placement,
      startsAt: start.toISOString(),
      endsAt: end.toISOString(),
      isActive: values.isActive,
      targetCountries: countries,
      targetTags: tags,
    },
  };
}

// Location: frontend/src/lib/ads.ts
// End of file: ads.ts
