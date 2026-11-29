// Project: Inkwell
// Location: backend/routes/creator.routes.ts
// Purpose: The writer analytics addresses under /api/creator. They need a
// logged-in writer: GET /analytics?days=30 gives the overview of all their
// stories, and GET /stories/:storyId/analytics gives one story's numbers.

import { Router } from "express";
import { authenticate, getAuthUser } from "../middleware/auth";
import {
  getCreatorAnalytics,
  getStoryAnalytics,
} from "../services/creatorAnalytics.service";
import {
  analyticsQuerySchema,
  analyticsStoryParamSchema,
} from "../validators/creator.validator";
import { asyncHandler } from "../utils/asyncHandler";

export const creatorRouter = Router();

creatorRouter.use(authenticate);

creatorRouter.get(
  "/analytics",
  asyncHandler(async (req, res) => {
    const { days } = analyticsQuerySchema.parse(req.query);
    res.json(await getCreatorAnalytics(getAuthUser(res), days));
  })
);

creatorRouter.get(
  "/stories/:storyId/analytics",
  asyncHandler(async (req, res) => {
    const { storyId } = analyticsStoryParamSchema.parse(req.params);
    const { days } = analyticsQuerySchema.parse(req.query);
    res.json(await getStoryAnalytics(getAuthUser(res), storyId, days));
  })
);

// Location: backend/routes/creator.routes.ts
// End of file: creator.routes.ts