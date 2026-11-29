// Project: Inkwell
// Location: backend/routes/upload.routes.ts
// Purpose: The address POST /api/uploads/sign. A logged-in person asks
// permission to upload a picture (AVATAR, COVER or AD) and gets the signed
// fields for Cloudinary. Each internet address may ask 60 times an hour.

import { rateLimit } from "express-rate-limit";
import { Router } from "express";
import { authenticate, getAuthUser } from "../middleware/auth";
import { createUploadSignature } from "../services/upload.service";
import { signUploadSchema } from "../validators/upload.validator";
import { asyncHandler } from "../utils/asyncHandler";

export const uploadRouter = Router();

const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 60,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many upload requests. Please try again later" },
});

uploadRouter.post(
  "/sign",
  authenticate,
  uploadLimiter,
  asyncHandler(async (req, res) => {
    const { purpose } = signUploadSchema.parse(req.body);
    res.json(await createUploadSignature(getAuthUser(res), purpose));
  })
);

// Location: backend/routes/upload.routes.ts
// End of file: upload.routes.ts