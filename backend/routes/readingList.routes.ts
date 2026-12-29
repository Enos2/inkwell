// Project: Inkwell
// Location: backend/routes/readingList.routes.ts
// Purpose: The /api/lists addresses.

import { Router } from "express";
import { z } from "zod";
import { authenticate, getAuthUser } from "../middleware/auth";
import { getOptionalUser, optionalAuthenticate } from "../middleware/optionalAuth";
import * as lists from "../services/readingList.service";
import { asyncHandler } from "../utils/asyncHandler";

const id = z.string().min(1).max(50);
const createBody = z.object({ title: z.string().trim().min(1).max(80) });

export const readingListRouter = Router();

readingListRouter.get("/mine", authenticate, asyncHandler(async (_req, res) => {
  res.json(await lists.myLists(getAuthUser(res).id));
}));

readingListRouter.post("/", authenticate, asyncHandler(async (req, res) => {
  const { title } = createBody.parse(req.body);
  res.status(201).json(await lists.createList(getAuthUser(res).id, title));
}));

readingListRouter.get("/:listId", optionalAuthenticate, asyncHandler(async (req, res) => {
  res.json(await lists.getList(id.parse(req.params.listId), getOptionalUser(res)?.id ?? null));
}));

readingListRouter.delete("/:listId", authenticate, asyncHandler(async (req, res) => {
  res.json(await lists.deleteList(getAuthUser(res).id, id.parse(req.params.listId)));
}));

readingListRouter.put("/:listId/stories/:storyId", authenticate, asyncHandler(async (req, res) => {
  res.json(await lists.addStory(getAuthUser(res).id, id.parse(req.params.listId), id.parse(req.params.storyId)));
}));

readingListRouter.delete("/:listId/stories/:storyId", authenticate, asyncHandler(async (req, res) => {
  res.json(await lists.removeStory(getAuthUser(res).id, id.parse(req.params.listId), id.parse(req.params.storyId)));
}));

// Location: backend/routes/readingList.routes.ts
// End of file: readingList.routes.ts

readingListRouter.patch("/:listId", authenticate, asyncHandler(async (req, res) => {
  const { title } = createBody.parse(req.body);
  res.json(await lists.renameList(getAuthUser(res).id, id.parse(req.params.listId), title));
}));
