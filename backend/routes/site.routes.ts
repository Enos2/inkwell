// Project: Inkwell
// Location: backend/routes/site.routes.ts
// Purpose: Site-wide notices. GET /api/site/status (anyone) tells the website
// whether maintenance mode is on and what the announcement banner says. Under
// /api/admin/site, only the Super Admin can set or remove the announcement
// (PUT /announcement) and switch maintenance mode on or off (PUT /maintenance).

import { Router } from "express";
import {
  authenticate,
  getAuthUser,
  requireAdmin,
  requireSuperAdmin,
} from "../middleware/auth";
import {
  getSiteStatus,
  setAnnouncement,
  setMaintenance,
} from "../services/siteSettings.service";
import {
  setAnnouncementSchema,
  setMaintenanceSchema,
} from "../validators/site.validator";
import { asyncHandler } from "../utils/asyncHandler";

export const siteRouter = Router();
export const adminSiteRouter = Router();

siteRouter.get(
  "/status",
  asyncHandler(async (_req, res) => {
    res.json({ status: await getSiteStatus() });
  })
);

adminSiteRouter.use(authenticate, requireAdmin, requireSuperAdmin);

adminSiteRouter.put(
  "/announcement",
  asyncHandler(async (req, res) => {
    const input = setAnnouncementSchema.parse(req.body);
    res.json(await setAnnouncement(getAuthUser(res), input));
  })
);

adminSiteRouter.put(
  "/maintenance",
  asyncHandler(async (req, res) => {
    const input = setMaintenanceSchema.parse(req.body);
    res.json(await setMaintenance(getAuthUser(res), input));
  })
);

// Location: backend/routes/site.routes.ts
// End of file: site.routes.ts