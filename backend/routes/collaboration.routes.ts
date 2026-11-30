// Project: Inkwell
// Location: backend/routes/collaboration.routes.ts
// Purpose: The co-author addresses under /api/collaborations. The writer of a
// story invites, lists and removes co-authors. An invited writer sees their
// invitations and the stories they co-write, and accepts, declines or leaves.
// Anyone can see the co-authors of a published story. "/invitations", "/mine",
// "/stories" and "/public" are fixed words, so they never clash with ids.

import { Router } from "express";
import { authenticate, getAuthUser } from "../middleware/auth";
import {
  inviteCollaborator,
  leaveCollaboration,
  listMyCollaborations,
  listMyInvitations,
  listPublicCollaborators,
  listStoryCollaborators,
  removeCollaborator,
  respondToInvitation,
} from "../services/collaborator.service";
import {
  collabMemberParamSchema,
  collabSlugParamSchema,
  collabStoryParamSchema,
  collaborationIdParamSchema,
  inviteCollaboratorSchema,
} from "../validators/collaboration.validator";
import { asyncHandler } from "../utils/asyncHandler";

export const collaborationRouter = Router();

collaborationRouter.get(
  "/public/:slug",
  asyncHandler(async (req, res) => {
    const { slug } = collabSlugParamSchema.parse(req.params);
    res.json(await listPublicCollaborators(slug));
  })
);

collaborationRouter.get(
  "/invitations",
  authenticate,
  asyncHandler(async (_req, res) => {
    res.json(await listMyInvitations(getAuthUser(res)));
  })
);

collaborationRouter.get(
  "/mine",
  authenticate,
  asyncHandler(async (_req, res) => {
    res.json(await listMyCollaborations(getAuthUser(res)));
  })
);

collaborationRouter.get(
  "/stories/:storyId",
  authenticate,
  asyncHandler(async (req, res) => {
    const { storyId } = collabStoryParamSchema.parse(req.params);
    res.json(await listStoryCollaborators(getAuthUser(res), storyId));
  })
);

collaborationRouter.post(
  "/stories/:storyId/invite",
  authenticate,
  asyncHandler(async (req, res) => {
    const { storyId } = collabStoryParamSchema.parse(req.params);
    const { username } = inviteCollaboratorSchema.parse(req.body);
    res
      .status(201)
      .json(await inviteCollaborator(getAuthUser(res), storyId, username));
  })
);

collaborationRouter.delete(
  "/stories/:storyId/members/:userId",
  authenticate,
  asyncHandler(async (req, res) => {
    const { storyId, userId } = collabMemberParamSchema.parse(req.params);
    res.json(await removeCollaborator(getAuthUser(res), storyId, userId));
  })
);

collaborationRouter.post(
  "/:collaborationId/accept",
  authenticate,
  asyncHandler(async (req, res) => {
    const { collaborationId } = collaborationIdParamSchema.parse(req.params);
    res.json(await respondToInvitation(getAuthUser(res), collaborationId, true));
  })
);

collaborationRouter.post(
  "/:collaborationId/decline",
  authenticate,
  asyncHandler(async (req, res) => {
    const { collaborationId } = collaborationIdParamSchema.parse(req.params);
    res.json(await respondToInvitation(getAuthUser(res), collaborationId, false));
  })
);

collaborationRouter.post(
  "/:collaborationId/leave",
  authenticate,
  asyncHandler(async (req, res) => {
    const { collaborationId } = collaborationIdParamSchema.parse(req.params);
    res.json(await leaveCollaboration(getAuthUser(res), collaborationId));
  })
);

// Location: backend/routes/collaboration.routes.ts
// End of file: collaboration.routes.ts