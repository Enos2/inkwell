// Project: Inkwell
// Location: backend/services/adminDirectory.service.ts
// Purpose: Lets admins look things up. A full picture of one person (account
// status, their stories by status, reports about them, and the admin actions
// taken on them), and a list of ALL stories including drafts and hidden ones,
// which the public lists never show. Email addresses are only shown to the Super
// Admin and Senior Admins.

import type { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/errors";
import type { AuthUser } from "../utils/selects";
import type { DirectoryStoriesQuery } from "../validators/adminDirectory.validator";

export async function getUserDetail(actor: AuthUser, userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      username: true,
      displayName: true,
      email: true,
      bio: true,
      country: true,
      writerStatus: true,
      adminRank: true,
      status: true,
      statusReason: true,
      bannedUntil: true,
      premiumUntil: true,
      emailVerifiedAt: true,
      createdAt: true,
      _count: {
        select: { comments: true, followers: true, following: true },
      },
    },
  });
  if (!user) throw new AppError("User not found", 404);

  const [storiesByStatus, reportsAbout, openReportsAbout, recentReports, recentActions] =
    await Promise.all([
      prisma.story.groupBy({
        by: ["status"],
        where: { authorId: userId },
        _count: { _all: true },
      }),
      prisma.report.count({ where: { targetType: "USER", targetId: userId } }),
      prisma.report.count({
        where: { targetType: "USER", targetId: userId, status: "OPEN" },
      }),
      prisma.report.findMany({
        where: { targetType: "USER", targetId: userId },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, reason: true, status: true, createdAt: true },
      }),
      prisma.adminActionLog.findMany({
        where: { targetUserId: userId },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          id: true,
          action: true,
          details: true,
          createdAt: true,
          actor: { select: { id: true, username: true } },
        },
      }),
    ]);

  const canSeeEmail =
    actor.adminRank === "SUPER_ADMIN" || actor.adminRank === "SENIOR_ADMIN";
  const { _count, email, ...rest } = user;

  return {
    user: {
      ...rest,
      email: canSeeEmail ? email : null,
      commentCount: _count.comments,
      followerCount: _count.followers,
      followingCount: _count.following,
    },
    stories: Object.fromEntries(
      storiesByStatus.map((row) => [row.status, row._count._all])
    ),
    reports: {
      total: reportsAbout,
      open: openReportsAbout,
      recent: recentReports,
    },
    recentAdminActions: recentActions,
  };
}

export async function listAllStories(query: DirectoryStoriesQuery) {
  const where: Prisma.StoryWhereInput = {
    ...(query.status !== "all" ? { status: query.status } : {}),
    ...(query.authorId ? { authorId: query.authorId } : {}),
    ...(query.featured !== undefined ? { isFeatured: query.featured } : {}),
    ...(query.q
      ? { title: { contains: query.q, mode: "insensitive" as const } }
      : {}),
  };

  const [stories, total] = await prisma.$transaction([
    prisma.story.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        isFeatured: true,
        isMature: true,
        viewCount: true,
        createdAt: true,
        publishedAt: true,
        author: { select: { id: true, username: true, status: true } },
        _count: { select: { chapters: true, likes: true, comments: true } },
      },
    }),
    prisma.story.count({ where }),
  ]);

  return {
    stories: stories.map(({ _count, ...story }) => ({
      ...story,
      chapterCount: _count.chapters,
      likeCount: _count.likes,
      commentCount: _count.comments,
    })),
    page: query.page,
    limit: query.limit,
    total,
  };
}

// Location: backend/services/adminDirectory.service.ts
// End of file: adminDirectory.service.ts