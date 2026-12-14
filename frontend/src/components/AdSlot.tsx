// Project: Inkwell
// Location: frontend/src/components/AdSlot.tsx
// Purpose: One advertising spot on a page. It asks the backend which ad to show
// there (matching the reader's country and the story's tags), shows one of your
// own ads with a "Sponsored" label, counts the view, and sends clicks through the
// backend so they are counted too. When there is no ad of your own and AdSense is
// switched on, it loads Google AdSense instead. Premium readers see nothing at
// all, and so does everyone when no ad is available.

"use client";

import { useEffect, useRef } from "react";
import { API_URL, api } from "@/lib/api";
import {
  adClickHref,
  loadAdsense,
  whatToShow,
  type Placement,
  type ServeAdsReply,
} from "@/lib/ads";
import { useFetch } from "@/lib/useFetch";

export function AdSlot({
  placement,
  tags = [],
}: {
  placement: Placement;
  tags?: string[];
}) {
  const tagText = tags.slice(0, 10).join(",");
  const reply = useFetch<ServeAdsReply>(
    `/ads?placement=${placement}&limit=1${tagText ? `&tags=${encodeURIComponent(tagText)}` : ""}`
  );

  const choice = whatToShow(reply.data);
  const adId = choice.kind === "house" ? choice.ad.id : null;
  const adsenseId = choice.kind === "adsense" ? choice.clientId : null;

  // Count one view per time the ad is put on a page.
  const counted = useRef<string | null>(null);
  useEffect(() => {
    if (!adId || counted.current === adId) return;
    counted.current = adId;
    void api(`/ads/${adId}/view`, { method: "POST" }).catch(() => undefined);
  }, [adId]);

  useEffect(() => {
    if (adsenseId) loadAdsense(adsenseId);
  }, [adsenseId]);

  if (choice.kind !== "house") return null;
  const { ad } = choice;

  return (
    <aside
      aria-label="Advertisement"
      className="my-8 rounded-xl border border-stone-200 bg-white p-4 text-stone-900"
    >
      <p className="mb-2 text-[11px] uppercase tracking-wide text-stone-400">
        Sponsored
      </p>
      <a
        href={adClickHref(API_URL, ad.clickUrl)}
        target="_blank"
        rel="sponsored noopener noreferrer"
        className="block"
      >
        {ad.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={ad.imageUrl}
            alt={ad.title}
            loading="lazy"
            className="mb-2 max-h-64 w-full rounded-lg object-cover"
          />
        ) : null}
        <span className="font-semibold">{ad.title}</span>
        {ad.bodyText ? (
          <span className="mt-1 block text-sm text-stone-600">{ad.bodyText}</span>
        ) : null}
      </a>
    </aside>
  );
}

// Location: frontend/src/components/AdSlot.tsx
// End of file: AdSlot.tsx
