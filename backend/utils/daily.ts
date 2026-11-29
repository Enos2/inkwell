// Project: Inkwell
// Location: backend/utils/daily.ts
// Purpose: Small helpers for "per day" charts. lastDays makes the list of the
// last N days (UTC), bucketByDay counts dates per day, sumByDay adds amounts per
// day, and fillSeries turns a day-to-number map into a complete list with a zero
// for every day that had nothing, so a chart never has gaps.

import { toDayString } from "./streak";

const DAY_MS = 86_400_000;

// Oldest day first, ending today.
export function lastDays(days: number, now: Date = new Date()): string[] {
  const list: string[] = [];
  for (let back = days - 1; back >= 0; back -= 1) {
    list.push(toDayString(new Date(now.getTime() - back * DAY_MS)));
  }
  return list;
}

export function bucketByDay(dates: Date[]): Map<string, number> {
  const buckets = new Map<string, number>();
  for (const date of dates) {
    const day = toDayString(date);
    buckets.set(day, (buckets.get(day) ?? 0) + 1);
  }
  return buckets;
}

export function sumByDay(
  items: { date: Date; value: number }[]
): Map<string, number> {
  const sums = new Map<string, number>();
  for (const item of items) {
    const day = toDayString(item.date);
    sums.set(day, (sums.get(day) ?? 0) + item.value);
  }
  return sums;
}

export function fillSeries(
  days: string[],
  values: Map<string, number>
): { day: string; count: number }[] {
  return days.map((day) => ({ day, count: values.get(day) ?? 0 }));
}

// Location: backend/utils/daily.ts
// End of file: daily.ts