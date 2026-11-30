// Project: Inkwell
// Location: backend/services/collaborator.service.ts
// Purpose: Co-authors. The writer of a story can invite up to 5 other approved
// writers to work on it. The invited writer accepts or declines (or leaves
// later), and the writer can remove a co-author at any time. An ACCEPTED
// co-author can add, edit and delete chapters of that story. They cannot delete
// the story, change its publish status or settings, or receive its money:
// tips, gifts and memberships still go to the writer who owns the story. Everyone
// involved gets a notification.

import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/errors";
import type { AuthUser } from "../utils/selects";
import { createNotification } from "./notification.service";
import { isAccountBlocked } from "./session.service";

const MAX_COLLABORATORS = 5;

const personSelect = {
  id: true,
  username: true,
  displayName: true,
  avatarUrl: true,
} as const;

// ---------------------------------------------------------------- RULES

// True for the writer of the story and for an accepted co-author.
export async function canEditStory(
  userId: string,
  storyId: string,
  authorId: string
): Promise<boolean> {
  if (userId === authorId) return true;

  const link = await prisma.storyCollaborator.findUnique({
    where: { storyId_userId: { storyId, userId } },
    select: { status: true },
  });
  return link?.status === "ACCEPTED";
}

// Used when working on chapters: finds the story or stops with an error.
export async function findEditableStory(user: AuthUser, storyId: string) {
  const story = await prisma.story.findUnique({
    where: { id: storyId },
    select: {
      id: true,
      authorId: true,
      status: true,
      publishedAt: true,
      title: true,
      slug: true,
    },
  });
  if (!story) throw new AppError("Story not found", 404);

  if (!(await canEditStory(user.id, story.id, story.authorId))) {
    throw new AppError(
      "You can only change your own stories or stories you co-write",
      403
    );
  }
  return story;
}

async function loadOwnedStory(owner: AuthUser, storyId: string) {
  const story = await prisma.story.findUnique({
    where: { id: storyId },
    select: { id: true, authorId: true, title: true, slug: true },
  });
  if (!story) throw new AppError("Story not found", 404);
  if (story.authorId !== owner.id) {
    throw new AppError(
      "Only the writer of a story can manage its co-authors",
      403
    );
  }
  return story;
}

// ---------------------------------------------------------------- OWNER

export async function inviteCollaborator(
  owner: AuthUser,
  storyId: string,
  username: string
) {
  const story = await loadOwnedStory(owner, storyId);

  const target = await prisma.user.findUnique({
    where: { username },
    select: {
      ...personSelect,
      status: true,
      bannedUntil: true,
      writerStatus: true,
      adminRank: true,
    },
  });
  if (!target || isAccountBlocked(target)) {
    throw new AppError("User not found", 404);
  }
  if (target.id === owner.id) {
    throw new AppError("You cannot invite yourself", 400);
  }
  if (target.writerStatus !== "APPROVED" && target.adminRank !== "SUPER_ADMIN") {
    throw new AppError("Only approved writers can be invited as co-authors", 400);
  }

  const block = await prisma.userBlock.findFirst({
    where: {
      OR: [
        { blockerId: owner.id, blockedId: target.id },
        { blockerId: target.id, blockedId: owner.id },
      ],
    },
    select: { id: true },
  });
  if (block) throw new AppError("You cannot invite this person", 403);

  const existing = await prisma.storyCollaborator.findMany({
    where: { storyId },
    select: { userId: true, status: true },
  });
  const already = existing.find((row) => row.userId === target.id);
  if (already) {
    throw new AppError(
      already.status === "ACCEPTED"
        ? "This person is already a co-author"
        : "An invitation is already waiting for this person",
      409
    );
  }
  if (existing.length >= MAX_COLLABORATORS) {
    throw new AppError(
      `A story can have up to ${MAX_COLLABORATORS} co-authors`,
      400
    );
  }

  let created;
  try {
    created = await prisma.storyCollaborator.create({
      data: { storyId, userId: target.id, invitedById: owner.id },
      select: { id: true, status: true, createdAt: true },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError("An invitation was already sent to this person", 409);
    }
    throw error;
  }

  await createNotification(
    target.id,
    "SYSTEM",
    `${owner.displayName} invited you to co-write "${story.title}"`,
    "/collaborations/invitations"
  );

  return {
    collaboration: {
      ...created,
      user: {
        id: target.id,
        username: target.username,
        displayName: target.displayName,
        avatarUrl: target.avatarUrl,
      },
    },
  };
}

export async function removeCollaborator(
  owner: AuthUser,
  storyId: string,
  userId: string
) {
  const story = await loadOwnedStory(owner, storyId);

  const result = await prisma.storyCollaborator.deleteMany({
    where: { storyId, userId },
  });
  if (result.count === 0) {
    throw new AppError("That person is not a co-author of this story", 404);
  }

  await createNotification(
    userId,
    "SYSTEM",
    `You were removed as a co-author of "${story.title}"`
  );

  return { removed: true, storyId, userId };
}

// The writer (and admins) see everyone; a co-author sees the accepted ones.
export async function listStoryCollaborators(user: AuthUser, storyId: string) {
  const story = await prisma.story.findUnique({
    where: { id: storyId },
    select: { id: true, authorId: true },
  });
  if (!story) throw new AppError("Story not found", 404);

  const rows = await prisma.storyCollaborator.findMany({
    where: { storyId },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      status: true,
      createdAt: true,
      user: { select: personSelect },
    },
  });

  const seesAll = story.authorId === user.id || user.adminRank !== null;
  if (seesAll) return { collaborators: rows };

  const isCoAuthor = rows.some(
    (row) => row.user.id === user.id && row.status === "ACCEPTED"
  );
  if (!isCoAuthor) throw new AppError("Story not found", 404);

  return { collaborators: rows.filter((row) => row.status === "ACCEPTED") };
}

// ---------------------------------------------------------------- INVITED

export async function listMyInvitations(user: AuthUser) {
  const invitations = await prisma.storyCollaborator.findMany({
    where: { userId: user.id, status: "PENDING" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      createdAt: true,
      story: { select: { id: true, title: true, slug: true } },
      invitedBy: { select: personSelect },
    },
  });
  return { invitations };
}

export async function listMyCollaborations(user: AuthUser) {
  const collaborations = await prisma.storyCollaborator.findMany({
    where: { userId: user.id, status: "ACCEPTED" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      createdAt: true,
      story: {
        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
          coverUrl: true,
          author: { select: personSelect },
        },
      },
    },
  });
  return { collaborations };
}

async function findMyLink(user: AuthUser, collaborationId: string) {
  const link = await prisma.storyCollaborator.findUnique({
    where: { id: collaborationId },
    select: {
      id: true,
      userId: true,
      status: true,
      story: { select: { id: true, title: true, slug: true, authorId: true } },
    },
  });
  if (!link || link.userId !== user.id) {
    throw new AppError("Invitation not found", 404);
  }
  return link;
}

export async function respondToInvitation(
  user: AuthUser,
  collaborationId: string,
  accept: boolean
) {
  const link = await findMyLink(user, collaborationId);
  if (link.status !== "PENDING") {
    throw new AppError("You already answered this invitation", 409);
  }

  // The "still pending" check makes sure two answers at once cannot both win.
  if (!accept) {
    await prisma.storyCollaborator.deleteMany({
      where: { id: link.id, status: "PENDING" },
    });
    return { collaborationId, status: "DECLINED" };
  }

  const result = await prisma.storyCollaborator.updateMany({
    where: { id: link.id, status: "PENDING" },
    data: { status: "ACCEPTED" },
  });
  if (result.count === 0) {
    throw new AppError("You already answered this invitation", 409);
  }

  await createNotification(
    link.story.authorId,
    "SYSTEM",
    `${user.displayName} accepted your invitation to co-write "${link.story.title}"`,
    `/stories/${link.story.slug}`
  );

  return { collaborationId, status: "ACCEPTED" };
}

export async function leaveCollaboration(user: AuthUser, collaborationId: string) {
  const link = await findMyLink(user, collaborationId);
  if (link.status !== "ACCEPTED") {
    throw new AppError("You are not a co-author of this story", 400);
  }

  await prisma.storyCollaborator.delete({ where: { id: link.id } });

  await createNotification(
    link.story.authorId,
    "SYSTEM",
    `${user.displayName} left as a co-author of "${link.story.title}"`,
    `/stories/${link.story.slug}`
  );

  return { left: true, collaborationId };
}

// ---------------------------------------------------------------- PUBLIC

// The co-authors shown on a published story's page.
export async function listPublicCollaborators(slug: string) {
  const story = await prisma.story.findUnique({
    where: { slug },
    select: {
      id: true,
      status: true,
      author: { select: { status: true, bannedUntil: true } },
    },
  });
  if (
    !story ||
    story.status !== "PUBLISHED" ||
    isAccountBlocked(story.author)
  ) {
    throw new AppError("Story not found", 404);
  }

  const rows = await prisma.storyCollaborator.findMany({
    where: { storyId: story.id, status: "ACCEPTED", user: { status: "ACTIVE" } },
    orderBy: { createdAt: "asc" },
    select: { user: { select: personSelect } },
  });

  return { collaborators: rows.map((row) => row.user) };
}

// Location: backend/services/collaborator.service.ts
// End of file: collaborator.service.ts