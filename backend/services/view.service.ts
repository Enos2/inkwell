// Project: Inkwell
// Location: backend/services/view.service.ts
// Purpose: Counts story views fairly. One reader counts once per story per day:
// the first time they open a chapter that day a view is added, and refreshing
// the page does nothing. The day-by-day records are also what the creator
// analytics charts are drawn from.

import { prisma } from "../config/prisma";
import { toDayString } from "../utils/streak";

export async function recordStoryView(
  storyId: string,
  viewerKey: string
): Promise<boolean> {
  const day = new Date(`${toDayString(new Date())}T00:00:00.000Z`);

  // The (story, reader, day) combination is unique, so a repeat adds nothing.
  const created = await prisma.storyView.createMany({
    data: [{ storyId, viewerKey, day }],
    skipDuplicates: true,
  });
  if (created.count === 0) return false;

  await prisma.story.update({
    where: { id: storyId },
    data: { viewCount: { increment: 1 } },
  });
  return true;
}

// Location: backend/services/view.service.ts
// End of file: view.service.ts