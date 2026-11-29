// Project: Inkwell
// Location: backend/middleware/maintenance.ts
// Purpose: When the Super Admin switches maintenance mode on, everyone except
// admins gets a 503 "back soon" reply. The site status and the login addresses
// stay open, so admins can still log in and switch maintenance off. If the
// database cannot be asked, the gate steps aside rather than taking the whole
// site down.

import type { RequestHandler } from "express";
import { getCurrentUser } from "../services/session.service";
import { getSiteStatus } from "../services/siteSettings.service";
import { asyncHandler } from "../utils/asyncHandler";

// Paths are measured from "/api".
const ALWAYS_OPEN = ["/site", "/auth"];

export const maintenanceGate: RequestHandler = asyncHandler(
  async (req, res, next) => {
    let status;
    try {
      status = await getSiteStatus();
    } catch (error) {
      console.error("Could not check maintenance mode", error);
      next();
      return;
    }

    if (!status.maintenance) {
      next();
      return;
    }

    const open = ALWAYS_OPEN.some(
      (prefix) => req.path === prefix || req.path.startsWith(`${prefix}/`)
    );
    if (open) {
      next();
      return;
    }

    const user = await getCurrentUser(req);
    if (user && user.adminRank !== null) {
      next();
      return;
    }

    res.setHeader("Retry-After", "300");
    res.status(503).json({ error: status.maintenanceMessage, maintenance: true });
  }
);

// Location: backend/middleware/maintenance.ts
// End of file: maintenance.ts