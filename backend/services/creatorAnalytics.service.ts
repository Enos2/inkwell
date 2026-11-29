// Project: Inkwell
// Location: backend/services/creatorAnalytics.service.ts
// Purpose: The numbers a writer sees about their own work: views (counted once
// per reader per day), likes, comments, new followers and earnings for the last
// 7 to 90 days, day-by-day charts, and their best stories. A writer can only see
// analytics of their own stories. Earnings are in US dollar cents, after the
// platform fee.

import { prisma } from "../config/prisma";
import { AppError } from "../utils/errors";
import { bucketByDay, fillSeries, lastDays, sumByDay } from "../utils/daily";
import type { AuthUser } from "../utils/selects";
import { toDayString } from "../utils/streak";

const ROW_LIMIT = 20000;

function startOfWindow(days: string[]): Date {
  return new Date(`${days[0]}T00:00:00.000Z`);
}

export async function getCreatorAnalytics(user: AuthUser, windowDays: number) {
  const days = lastDays(windowDays);
  const since = startOfWindow(days);

  const stories = await prisma.story.findMany({
    where: { authorId: user.id },
    select: { id: true, title: true, slug: true, status: true, viewCount: true },
    take: 1000,
  });
  const storyIds = stories.map((story) => story.id);

  const [
    viewsByDay,
    viewsByStory,
    likesByStory,
    commentsByStory,
    followRows,
    totalFollowers,
    earningRows,
  ] = await Promise.all([
    storyIds.length === 0
      ? []
      : prisma.storyView.groupBy({
          by: ["day"],
          where: { storyId: { in: storyIds }, day: { gte: since } },
          _count: { _all: true },
        }),
    storyIds.length === 0
      ? []
      : prisma.storyView.groupBy({
          by: ["storyId"],
          where: { storyId: { in: storyIds }, day: { gte: since } },
          _count: { _all: true },
        }),
    storyIds.length === 0
      ? []
      : prisma.like.groupBy({
          by: ["storyId"],
          where: { storyId: { in: storyIds }, createdAt: { gte: since } },
          _count: { _all: true },
        }),
    storyIds.length === 0
      ? []
      : prisma.comment.groupBy({
          by: ["storyId"],
          where: {
            storyId: { in: storyIds },
            status: "VISIBLE",
            createdAt: { gte: since },
          },
          _count: { _all: true },
        }),
    prisma.follow.findMany({
      where: { followingId: user.id, createdAt: { gte: since } },
      select: { createdAt: true },
      take: ROW_LIMIT,
    }),
    prisma.follow.count({ where: { followingId: user.id } }),
    prisma.ledgerEntry.findMany({
      where: {
        userId: user.id,
        type: { in: ["TIP", "GIFT", "MEMBERSHIP"] },
        createdAt: { gte: since },
      },
      select: { createdAt: true, amountCents: true },
      take: ROW_LIMIT,
    }),
  ]);

  const viewsDaily = new Map(
    viewsByDay.map((row) => [toDayString(row.day), row._count._all] as const)
  );
  const viewsPerStory = new Map(
    viewsByStory.map((row) => [row.storyId, row._count._all] as const)
  );
  const likesPerStory = new Map<string, number>();
  for (const row of likesByStory) {
    if (row.storyId) likesPerStory.set(row.storyId, row._count._all);
  }
  const commentsPerStory = new Map(
    commentsByStory.map((row) => [row.storyId, row._count._all] as const)
  );

  const sum = (values: Iterable<number>) => {
    let total = 0;
    for (const value of values) total += value;
    return total;
  };

  const topStories = stories
    .map((story) => ({
      id: story.id,
      title: story.title,
      slug: story.slug,
      status: story.status,
      viewsInWindow: viewsPerStory.get(story.id) ?? 0,
      likesInWindow: likesPerStory.get(story.id) ?? 0,
      commentsInWindow: commentsPerStory.get(story.id) ?? 0,
      allTimeViews: story.viewCount,
    }))
    .sort((a, b) => b.viewsInWindow - a.viewsInWindow || b.allTimeViews - a.allTimeViews)
    .slice(0, 10);

  return {
    windowDays,
    totals: {
      publishedStories: stories.filter((story) => story.status === "PUBLISHED").length,
      allTimeViews: sum(stories.map((story) => story.viewCount)),
      viewsInWindow: sum(viewsDaily.values()),
      likesInWindow: sum(likesPerStory.values()),
      commentsInWindow: sum(commentsPerStory.values()),
      newFollowers: followRows.length,
      totalFollowers,
      earningsCentsInWindow: sum(earningRows.map((row) => row.amountCents)),
    },
    viewsByDay: fillSeries(days, viewsDaily),
    newFollowersByDay: fillSeries(
      days,
      bucketByDay(followRows.map((row) => row.createdAt))
    ),
    earningsByDay: fillSeries(
      days,
      sumByDay(
        earningRows.map((row) => ({ date: row.createdAt, value: row.amountCents }))
      )
    ),
    topStories,
    currency: "USD",
  };
}

export async function getStoryAnalytics(
  user: AuthUser,
  storyId: string,
  windowDays: number
) {
  const story = await prisma.story.findUnique({
    where: { id: storyId },
    select: { id: true, authorId: true, title: true, slug: true, status: true, viewCount: true },
  });
  if (!story) throw new AppError("Story not found", 404);
  if (story.authorId !== user.id) {
    throw new AppError("You can only see analytics of your own stories", 403);
  }

  const days = lastDays(windowDays);
  const since = startOfWindow(days);

  const [viewsByDay, likes, comments, librarySaves, readersStarted, publishedChapters] =
    await Promise.all([
      prisma.storyView.groupBy({
        by: ["day"],
        where: { storyId, day: { gte: since } },
        _count: { _all: true },
      }),
      prisma.like.count({ where: { storyId } }),
      prisma.comment.count({ where: { storyId, status: "VISIBLE" } }),
      prisma.libraryEntry.count({ where: { storyId } }),
      prisma.readingProgress.count({ where: { storyId } }),
      prisma.chapter.count({ where: { storyId, status: "PUBLISHED" } }),
    ]);

  const viewsDaily = new Map(
    viewsByDay.map((row) => [toDayString(row.day), row._count._all] as const)
  );
  let viewsInWindow = 0;
  for (const count of viewsDaily.values()) viewsInWindow += count;

  return {
    story: {
      id: story.id,
      title: story.title,
      slug: story.slug,
      status: story.status,
    },
    windowDays,
    totals: {
      allTimeViews: story.viewCount,
      viewsInWindow,
      likes,
      comments,
      librarySaves,
      readersStarted,
      publishedChapters,
    },
    viewsByDay: fillSeries(days, viewsDaily),
  };
}

// Location: backend/services/creatorAnalytics.service.ts
// End of file: creatorAnalytics.service.ts