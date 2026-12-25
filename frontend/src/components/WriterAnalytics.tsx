// Project: Inkwell
// Location: frontend/src/components/WriterAnalytics.tsx
// Purpose: The writer's numbers for the last 7, 30 or 90 days: reads, likes,
// comments, followers and earnings, day-by-day charts, and their top stories.
// Choosing a story shows more detail about it.

"use client";

import Link from "next/link";
import { useState } from "react";
import { barHeights } from "@/lib/adminTools";
import type {
  CreatorAnalytics,
  DayCount,
  StoryAnalytics,
} from "@/lib/analyticsTypes";
import { formatMoney } from "@/lib/money";
import { useFetch } from "@/lib/useFetch";

const RANGES = [7, 30, 90];

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4">
      <p className="text-sm text-stone-500">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}

function Chart({
  title,
  series,
  format = String,
}: {
  title: string;
  series: DayCount[];
  format?: (count: number) => string;
}) {
  const heights = barHeights(series.map((day) => day.count));
  const total = series.reduce((sum, day) => sum + day.count, 0);

  return (
    <section className="mt-8">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      <div className="rounded-xl border border-stone-200 bg-white p-4">
        {total === 0 ? (
          <p className="text-sm text-stone-500">Nothing in this period yet.</p>
        ) : (
          <>
            <div className="flex h-32 items-end gap-px">
              {series.map((day, index) => (
                <div
                  key={day.day}
                  title={`${day.day}: ${format(day.count)}`}
                  className="flex h-full flex-1 flex-col justify-end"
                >
                  <div
                    className="w-full rounded-t bg-stone-800"
                    style={{ height: `${heights[index]}%` }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-xs text-stone-500">
              <span>{series[0]?.day}</span>
              <span>{series[series.length - 1]?.day}</span>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function StoryDetail({ storyId, days }: { storyId: string; days: number }) {
  const detail = useFetch<StoryAnalytics>(
    `/creator/stories/${storyId}/analytics?days=${days}`
  );

  if (detail.error) return <p className="text-red-700">{detail.error}</p>;
  if (!detail.data) return <p className="text-stone-500">Loading...</p>;

  const { totals, viewsByDay } = detail.data;

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label={`Reads, last ${days} days`} value={totals.viewsInWindow} />
        <Stat label="Reads, all time" value={totals.allTimeViews} />
        <Stat label="Readers who started" value={totals.readersStarted} />
        <Stat label="Saved to libraries" value={totals.librarySaves} />
        <Stat label="Likes, all time" value={totals.likes} />
        <Stat label="Comments, all time" value={totals.comments} />
        <Stat label="Published chapters" value={totals.publishedChapters} />
      </div>
      <Chart title="Reads of this story" series={viewsByDay} />
    </div>
  );
}

export function WriterAnalytics() {
  const [days, setDays] = useState(30);
  const [openId, setOpenId] = useState<string | null>(null);
  const overview = useFetch<CreatorAnalytics>(
    `/creator/analytics?days=${days}`,
    { keepPrevious: true }
  );
  const data = overview.data;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link href="/write" className="text-sm text-stone-500 hover:underline">
        &larr; Your stories
      </Link>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Analytics</h1>
        <div className="flex gap-2">
          {RANGES.map((range) => (
            <button
              key={range}
              type="button"
              aria-pressed={days === range}
              onClick={() => setDays(range)}
              className={`rounded-lg border px-3 py-1.5 text-sm ${
                days === range
                  ? "border-stone-900 bg-stone-900 text-white"
                  : "border-stone-300 hover:bg-stone-100"
              }`}
            >
              {range} days
            </button>
          ))}
        </div>
      </div>

      {overview.error ? (
        <p className="mt-8 text-red-700">{overview.error}</p>
      ) : !data ? (
        <p className="mt-8 text-stone-500">Loading...</p>
      ) : (
        <>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Reads" value={data.totals.viewsInWindow} />
            <Stat label="Likes" value={data.totals.likesInWindow} />
            <Stat label="Comments" value={data.totals.commentsInWindow} />
            <Stat
              label="Earnings"
              value={formatMoney(data.totals.earningsCentsInWindow, "USD")}
            />
            <Stat label="New followers" value={data.totals.newFollowers} />
            <Stat label="All followers" value={data.totals.totalFollowers} />
            <Stat label="All-time reads" value={data.totals.allTimeViews} />
            <Stat
              label="Published stories"
              value={data.totals.publishedStories}
            />
          </div>

          <Chart title="Reads per day" series={data.viewsByDay} />
          <Chart title="New followers per day" series={data.newFollowersByDay} />
          <Chart
            title="Earnings per day"
            series={data.earningsByDay}
            format={(cents) => formatMoney(cents, "USD")}
          />

          <section className="mt-8">
            <h2 className="mb-3 text-lg font-semibold">Top stories</h2>
            {data.topStories.length === 0 ? (
              <p className="text-stone-500">You have no stories yet.</p>
            ) : (
              <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
                {data.topStories.map((story) => (
                  <li key={story.id} className="px-4 py-4">
                    <button
                      type="button"
                      aria-expanded={openId === story.id}
                      onClick={() =>
                        setOpenId(openId === story.id ? null : story.id)
                      }
                      className="w-full text-left"
                    >
                      <span className="block font-semibold">{story.title}</span>
                      <span className="mt-1 block text-sm text-stone-500">
                        {story.status.toLowerCase()} &middot; reads:{" "}
                        {story.viewsInWindow} &middot; likes:{" "}
                        {story.likesInWindow} &middot; comments:{" "}
                        {story.commentsInWindow}
                      </span>
                    </button>
                    {openId === story.id ? (
                      <div className="mt-4">
                        <StoryDetail storyId={story.id} days={days} />
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}

// Location: frontend/src/components/WriterAnalytics.tsx
// End of file: WriterAnalytics.tsx
