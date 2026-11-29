// Project: Inkwell
// Location: backend/routes/adminDirectory.routes.ts
// Purpose: The admin lookup addresses under /api/admin/directory. Any admin who
// can open the admin panel can use them: GET /users/:userId (one person in
// full) and GET /stories (every story, including drafts and hidden ones).

import { Router } from "express";
import {
  authenticate,
  getAuthUser,
  requireAdmin,
  requirePermission,
} from "../middleware/auth";
import {
  getUserDetail,
  listAllStories,
} from "../services/adminDirectory.service";
import {
  directoryStoriesQuerySchema,
  directoryUserParamSchema,
} from "../validators/adminDirectory.validator";
import { asyncHandler } from "../utils/asyncHandler";

export const adminDirectoryRouter = Router();

adminDirectoryRouter.use(
  authenticate,
  requireAdmin,
  requirePermission("VIEW_ADMIN_PANEL")
);

adminDirectoryRouter.get(
  "/users/:userId",
  asyncHandler(async (req, res) => {
    const { userId } = directoryUserParamSchema.parse(req.params);
    res.json(await getUserDetail(getAuthUser(res), userId));
  })
);

adminDirectoryRouter.get(
  "/stories",
  asyncHandler(async (req, res) => {
    const query = directoryStoriesQuerySchema.parse(req.query);
    res.json(await listAllStories(query));
  })
);

// Location: backend/routes/adminDirectory.routes.ts
// End of file: adminDirectory.routes.ts