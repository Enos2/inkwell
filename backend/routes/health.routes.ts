// Project: Inkwell
// Location: backend/routes/health.routes.ts
// Purpose: Two addresses that tell you the backend is alive. GET /api/health
// answers instantly (used by the host to check the server is running). GET
// /api/health/ready also asks the database a simple question, so you know the
// whole system works, and answers 503 if the database cannot be reached.

import { Router } from "express";
import { prisma } from "../config/prisma";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  res.json({
    status: "ok",
    service: "inkwell-backend",
    time: new Date().toISOString(),
  });
});

healthRouter.get("/ready", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ready", database: "ok" });
  } catch (error) {
    console.error("The database check failed", error);
    res.status(503).json({ status: "not ready", database: "unavailable" });
  }
});

// Location: backend/routes/health.routes.ts
// End of file: health.routes.ts