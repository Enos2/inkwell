// Project: Inkwell
// Location: frontend/src/lib/analyticsTypes.ts
// Purpose: The shapes of the answers from the writer analytics addresses
// (/api/creator/...).

export type DayCount = { day: string; count: number };

export type AnalyticsStory = {
  id: string;
  title: string;
  slug: string;
  status: "DRAFT" | "PUBLISHED" | "HIDDEN";
  viewsInWindow: number;
  likesInWindow: number;
  commentsInWindow: number;
  allTimeViews: number;
};

export type CreatorAnalytics = {
  windowDays: number;
  totals: {
    publishedStories: number;
    allTimeViews: number;
    viewsInWindow: number;
    likesInWindow: number;
    commentsInWindow: number;
    newFollowers: number;
    totalFollowers: number;
    earningsCentsInWindow: number;
  };
  viewsByDay: DayCount[];
  newFollowersByDay: DayCount[];
  earningsByDay: DayCount[];
  topStories: AnalyticsStory[];
};

export type StoryAnalytics = {
  totals: {
    allTimeViews: number;
    viewsInWindow: number;
    likes: number;
    comments: number;
    librarySaves: number;
    readersStarted: number;
    publishedChapters: number;
  };
  viewsByDay: DayCount[];
};

// Location: frontend/src/lib/analyticsTypes.ts
// End of file: analyticsTypes.ts
