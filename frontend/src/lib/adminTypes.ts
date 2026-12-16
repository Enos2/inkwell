// Project: Inkwell
// Location: frontend/src/lib/adminTypes.ts
// Purpose: The shapes of the information the backend sends to the admin screens:
// the admin team and their abilities, the activity log, the dashboard numbers and
// the people list used for moderation (see API.md).

import type { AdminRank } from "./types";

export type PermissionInfo = { name: string; description: string };

export type AdminMember = {
  id: string;
  username: string;
  displayName: string;
  email: string;
  adminRank: AdminRank;
  status: "ACTIVE" | "SUSPENDED" | "BANNED";
  createdAt: string;
  overrides: { permission: string; allowed: boolean }[];
  effectivePermissions: string[];
};

export type LogEntry = {
  id: string;
  action: string;
  details: unknown;
  createdAt: string;
  actor: { id: string; username: string; adminRank: AdminRank | null } | null;
  targetUser: { id: string; username: string } | null;
};

export type ModeratedUser = {
  id: string;
  username: string;
  displayName: string;
  writerStatus: "NONE" | "PENDING" | "APPROVED";
  adminRank: AdminRank | null;
  status: "ACTIVE" | "SUSPENDED" | "BANNED";
  statusReason: string | null;
  bannedUntil: string | null;
  createdAt: string;
  blockedNow: boolean;
};

export type UserDetail = {
  user: {
    id: string;
    username: string;
    displayName: string;
    email: string | null;
    bio: string | null;
    country: string | null;
    writerStatus: string;
    adminRank: AdminRank | null;
    status: string;
    statusReason: string | null;
    bannedUntil: string | null;
    premiumUntil: string | null;
    emailVerifiedAt: string | null;
    createdAt: string;
    commentCount: number;
    followerCount: number;
    followingCount: number;
  };
  stories: Record<string, number>;
  reports: { total: number; open: number };
  recentAdminActions: {
    id: string;
    action: string;
    createdAt: string;
    actor: { id: string; username: string } | null;
  }[];
};

export type DashboardData = {
  generatedAt: string;
  people: {
    totalUsers: number;
    newLast7Days: number;
    newLast30Days: number;
    writers: number;
    pendingWriterApplications: number;
    premiumReaders: number;
    activeMembers: number;
  };
  content: {
    publishedStories: number;
    draftStories: number;
    hiddenStories: number;
    publishedChapters: number;
    comments: number;
  };
  attention: { openReports: number; pendingWriterApplications: number };
  running: { liveAds: number; activeChallenges: number };
  signupsLast14Days: { day: string; count: number }[];
  money: {
    currency: string;
    grossLast30DaysCents: number;
    paymentsLast30Days: number;
    pendingPayouts: { count: number; amountCents: number };
  } | null;
};

// Location: frontend/src/lib/adminTypes.ts
// End of file: adminTypes.ts
