// Project: Inkwell
// Location: frontend/src/lib/types.ts
// Purpose: The shapes of the information the backend sends, so the website
// knows what each reply contains. They match the backend (see API.md).

export type AdminRank =
  | "SUPER_ADMIN"
  | "SENIOR_ADMIN"
  | "AD_MANAGER"
  | "MODERATOR"
  | "EDITOR"
  | "SUPPORT";

export type User = {
  id: string;
  email: string;
  username: string;
  displayName: string;
  bio: string | null;
  avatarUrl: string | null;
  country: string | null;
  writerStatus: "NONE" | "PENDING" | "APPROVED";
  adminRank: AdminRank | null;
  status: "ACTIVE" | "SUSPENDED" | "BANNED";
  premiumUntil: string | null;
  emailVerifiedAt: string | null;
  createdAt: string;
};

export type Person = {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
};

export type StoryCardData = {
  id: string;
  kind: "STORY" | "ARTICLE";
  title: string;
  slug: string;
  synopsis: string | null;
  coverUrl: string | null;
  language: string;
  isMature: boolean;
  viewCount: number;
  publishedAt: string | null;
  author: Person;
  tags: { name: string; slug: string }[];
  likeCount: number;
  chapterCount: number;
};

export type ChapterSummary = {
  id: string;
  number: number;
  title: string;
  status: "DRAFT" | "SCHEDULED" | "PUBLISHED";
  wordCount: number;
  isMembersOnly: boolean;
  publishedAt: string | null;
};

export type StoryDetailReply = {
  story: StoryCardData & { status: string };
  chapters: ChapterSummary[];
};

export type ChapterReply = {
  story: { id: string; title: string; slug: string; author: Person };
  chapter: {
    id: string;
    storyId: string;
    number: number;
    title: string;
    content: string;
    videoEmbedUrl: string | null;
    isMembersOnly: boolean;
    wordCount: number;
  };
  previous: { number: number; title: string } | null;
  next: { number: number; title: string } | null;
};

export type SiteStatus = {
  maintenance: boolean;
  maintenanceMessage: string | null;
  announcement: { text: string; level: "info" | "warning" | "success" } | null;
};

export type ReaderPrefs = {
  theme: "light" | "dark" | "sepia" | "system";
  fontSize: number;
  fontFamily: "serif" | "sans" | "mono" | "dyslexia";
  lineHeight: number;
  textAlign: "left" | "justify";
  pageWidth: "narrow" | "medium" | "wide";
  showMature: boolean;
  language: string;
};

export const DEFAULT_READER_PREFS: ReaderPrefs = {
  theme: "system",
  fontSize: 18,
  fontFamily: "serif",
  lineHeight: 1.7,
  textAlign: "left",
  pageWidth: "medium",
  showMature: false,
  language: "en",
};

// Location: frontend/src/lib/types.ts
// End of file: types.ts
