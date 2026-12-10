// Project: Inkwell
// Location: backend/services/storyState.service.ts
// Purpose: Tells the website how the logged-in person relates to one story, so
// its buttons show the right state: have they liked it, saved it to their
// library, do they follow its writer, are they the writer, and where did they
// stop reading. A story the person is not allowed to see looks "not found".

import { prisma } from "../config/prisma";
import { AppError } from "../utils/errors";
import type { AuthUser } from "../utils/selects";
import { isOwnerOrAdmin } from "./storyAccess.service";

export async function getStoryState(user: AuthUser, storyId: string) {
  const story = await prisma.story.findUnique({
    where: { id: storyId },
    select: { id: true, authorId: true, status: true },
  });
  if (!story) throw new AppError("Story not found", 404);
  if (story.status !== "PUBLISHED" && !isOwnerOrAdmin(user, story.authorId)) {
    throw new AppError("Story not found", 404);
  }

  const isAuthor = story.authorId === user.id;

  const [like, saved, follow, progress] = await Promise.all([
    prisma.like.findUnique({
      where: { userId_storyId: { userId: user.id, storyId } },
      select: { id: true },
    }),
    prisma.libraryEntry.findUnique({
      where: { userId_storyId: { userId: user.id, storyId } },
      select: { id: true },
    }),
    isAuthor
      ? Promise.resolve(null)
      : prisma.follow.findUnique({
          where: {
            followerId_followingId: {
              followerId: user.id,
              followingId: story.authorId,
            },
          },
          select: { id: true },
        }),
    prisma.readingProgress.findUnique({
      where: { userId_storyId: { userId: user.id, storyId } },
      select: {
        position: true,
        chapter: { select: { number: true, title: true } },
      },
    }),
  ]);

  return {
    liked: like !== null,
    inLibrary: saved !== null,
    followingAuthor: follow !== null,
    isAuthor,
    authorId: story.authorId,
    progress: progress
      ? {
          position: progress.position,
          chapterNumber: progress.chapter.number,
          chapterTitle: progress.chapter.title,
        }
      : null,
  };
}

// Location: backend/services/storyState.service.ts
// End of file: storyState.service.ts
