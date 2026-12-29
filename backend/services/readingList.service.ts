// Project: Inkwell
// Location: backend/services/readingList.service.ts
// Purpose: Readers' own named story lists. Anyone with a list's address can read
// it; only its owner can change it. Stories that are unpublished or by banned
// authors are never shown, and mature ones only to the list's owner.

import { prisma } from "../config/prisma";
import { AppError } from "../utils/errors";
import { formatStoryCard, liveStoryWhere, storyCardSelect } from "./storyCard";

async function assertOwner(userId: string, id: string) {
  const list = await prisma.readingList.findFirst({ where: { id, userId } });
  if (!list) throw new AppError("Reading list not found", 404);
}

export async function myLists(userId: string) {
  const lists = await prisma.readingList.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      // Count only what the list would show.
      _count: { select: { items: { where: { story: liveStoryWhere(true) } } } },
    },
  });
  return { lists };
}

export async function createList(userId: string, title: string) {
  if ((await prisma.readingList.count({ where: { userId } })) >= 50) {
    throw new AppError("You can have up to 50 reading lists", 400);
  }
  return prisma.readingList.create({ data: { userId, title }, select: { id: true } });
}

export async function getList(id: string, viewerId: string | null) {
  const list = await prisma.readingList.findUnique({
    where: { id },
    select: { title: true, userId: true, user: { select: { displayName: true } } },
  });
  if (!list) throw new AppError("Reading list not found", 404);
  const isMine = list.userId === viewerId;
  const items = await prisma.readingListItem.findMany({
    where: { listId: id, story: liveStoryWhere(isMine) },
    orderBy: { addedAt: "asc" },
    select: { story: { select: storyCardSelect } },
  });
  return {
    title: list.title,
    owner: list.user.displayName,
    isMine,
    stories: items.map((item) => formatStoryCard(item.story)),
  };
}

export async function deleteList(userId: string, id: string) {
  await assertOwner(userId, id);
  await prisma.readingList.delete({ where: { id } });
  return { ok: true };
}

export async function addStory(userId: string, listId: string, storyId: string) {
  await assertOwner(userId, listId);
  const story = await prisma.story.findFirst({ where: { id: storyId, ...liveStoryWhere(true) } });
  if (!story) throw new AppError("Story not found", 404);
  await prisma.readingListItem.upsert({
    where: { listId_storyId: { listId, storyId } },
    create: { listId, storyId },
    update: {},
  });
  return { ok: true };
}

export async function removeStory(userId: string, listId: string, storyId: string) {
  await assertOwner(userId, listId);
  await prisma.readingListItem.deleteMany({ where: { listId, storyId } });
  return { ok: true };
}

// Location: backend/services/readingList.service.ts
// End of file: readingList.service.ts

export async function renameList(userId: string, id: string, title: string) {
  await assertOwner(userId, id);
  await prisma.readingList.update({ where: { id }, data: { title } });
  return { ok: true };
}
