// Project: Inkwell
// Location: backend/routes/storyState.routes.ts
// Purpose: The address GET /api/story-state/:storyId. A logged-in person asks how
// they relate to a story (liked, saved, following the writer, reading progress)
// so the website can show the right buttons.

import { Router } from "express";
import { z } from "zod";
import { authenticate, getAuthUser } from "../middleware/auth";
import { getStoryState } from "../services/storyState.service";
import { asyncHandler } from "../utils/asyncHandler";

export const storyStateRouter = Router();

const storyIdParam = z.object({ storyId: z.string().min(1).max(40) });

storyStateRouter.get(
  "/:storyId",
  authenticate,
  asyncHandler(async (req, res) => {
    const { storyId } = storyIdParam.parse(req.params);
    res.json(await getStoryState(getAuthUser(res), storyId));
  })
);

// Location: backend/routes/storyState.routes.ts
// End of file: storyState.routes.ts
