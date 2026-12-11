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

export type StoryStatus = "DRAFT" | "PUBLISHED" | "HIDDEN";

export type StoryDetailReply = {
  story: StoryCardData & { status: StoryStatus; updatedAt: string };
  chapters: ChapterSummary[];
};

// A story as listed for its own writer (includes drafts and hidden stories).
export type MyStory = StoryCardData & {
  status: StoryStatus;
  isFeatured: boolean;
  updatedAt: string;
};

export type MyStoriesReply = {
  stories: MyStory[];
  page: number;
  limit: number;
  total: number;
};

export type ChapterReply = {
  story: { id: string; title: string; slug: string; author: Person };
  chapter: {
    id: string;
    storyId: string;
    number: number;
    title: string;
    content: string;
    videoUrl: string | null;
    videoEmbedUrl: string | null;
    status: "DRAFT" | "SCHEDULED" | "PUBLISHED";
    scheduledAt: string | null;
    publishedAt: string | null;
    isMembersOnly: boolean;
    wordCount: number;
  };
  previous: { number: number; title: string } | null;
  next: { number: number; title: string } | null;
};

// How the logged-in person relates to a story (see GET /story-state/:storyId).
export type StoryState = {
  liked: boolean;
  inLibrary: boolean;
  followingAuthor: boolean;
  isAuthor: boolean;
  authorId: string;
  progress: {
    position: number;
    chapterNumber: number;
    chapterTitle: string;
  } | null;
};

export type CommentData = {
  id: string;
  storyId: string;
  chapterId: string | null;
  parentId: string | null;
  paragraphIndex: number | null;
  body: string;
  createdAt: string;
  updatedAt: string;
  author: Person;
  likeCount: number;
  replyCount: number;
  likedByMe: boolean;
  replies?: CommentData[];
};

export type NotificationItem = {
  id: string;
  type: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
};

export type LibraryItem = {
  addedAt: string;
  story: Pick<
    StoryCardData,
    | "id"
    | "title"
    | "slug"
    | "synopsis"
    | "coverUrl"
    | "language"
    | "isMature"
    | "viewCount"
    | "publishedAt"
    | "author"
    | "chapterCount"
    | "likeCount"
  >;
  progress: {
    chapterId: string;
    position: number;
    chapter: { number: number; title: string };
  } | null;
};

// A public profile (see GET /users/:username).
export type Profile = {
  id: string;
  username: string;
  displayName: string;
  bio: string | null;
  avatarUrl: string | null;
  country: string | null;
  isWriter: boolean;
  joinedAt: string;
  socialLinks: { platform: string; url: string }[];
  followerCount: number;
  followingCount: number;
  storyCount: number;
  isMe: boolean;
  followedByMe: boolean;
};

// A person waiting to be approved as a writer.
export type WriterApplication = {
  id: string;
  username: string;
  displayName: string;
  bio: string | null;
  country: string | null;
  createdAt: string;
};

// A short preview of whatever a report points at. Which fields are present
// depends on the kind of thing reported.
export type ReportTarget = {
  id?: string;
  title?: string;
  slug?: string;
  status?: string;
  number?: number;
  body?: string;
  username?: string;
  displayName?: string;
  author?: { id: string; username: string };
  story?: { title: string; slug: string };
};

export type ReportItem = {
  id: string;
  targetType: "STORY" | "CHAPTER" | "COMMENT" | "USER";
  targetId: string;
  category: string;
  details: string | null;
  status: "OPEN" | "RESOLVED" | "DISMISSED";
  handledNote: string | null;
  createdAt: string;
  resolvedAt: string | null;
  reporter: { id: string; username: string; displayName: string };
  handledBy: { id: string; username: string } | null;
  target: ReportTarget | null;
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
