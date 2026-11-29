// Project: Inkwell
// Location: backend/services/upload.service.ts
// Purpose: Lets the website upload pictures straight to Cloudinary without
// them passing through the Inkwell server (so uploads cost the server nothing).
// The backend only checks who is asking and signs a short-lived permission slip.
// Avatars: any logged-in person. Covers: approved writers. Ad pictures: admins
// with the MANAGE_ADS ability. Every person uploads into their own folder. To
// limit file types and size, create a signed upload preset in the Cloudinary
// console and put its name in CLOUDINARY_UPLOAD_PRESET.

import { env } from "../config/env";
import { signCloudinaryParams } from "../utils/cloudinary";
import { AppError } from "../utils/errors";
import type { AuthUser } from "../utils/selects";
import type { UploadPurpose } from "../validators/upload.validator";
import { userHasPermission } from "./permission.service";
import { canWrite } from "./storyAccess.service";

function folderFor(user: AuthUser, purpose: UploadPurpose): string {
  if (purpose === "AD") return "inkwell/ads";
  if (purpose === "COVER") return `inkwell/covers/${user.id}`;
  return `inkwell/avatars/${user.id}`;
}

export async function createUploadSignature(
  user: AuthUser,
  purpose: UploadPurpose
) {
  const cloudName = env.CLOUDINARY_CLOUD_NAME;
  const apiKey = env.CLOUDINARY_API_KEY;
  const apiSecret = env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new AppError("Image uploads are not set up yet", 503);
  }

  if (purpose === "COVER" && !canWrite(user)) {
    throw new AppError("Only approved writers can upload covers", 403);
  }
  if (purpose === "AD") {
    const allowed = await userHasPermission(user.id, user.adminRank, "MANAGE_ADS");
    if (!allowed) {
      throw new AppError("You do not have permission to upload ad pictures", 403);
    }
  }

  const params: Record<string, string | number> = {
    folder: folderFor(user, purpose),
    timestamp: Math.floor(Date.now() / 1000),
  };
  if (env.CLOUDINARY_UPLOAD_PRESET) {
    params.upload_preset = env.CLOUDINARY_UPLOAD_PRESET;
  }

  const signature = signCloudinaryParams(params, apiSecret);

  return {
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    // The website sends these fields, plus the picture in a field named "file".
    fields: { ...params, api_key: apiKey, signature },
    note: "Send these fields and the picture (field name: file) as a form to uploadUrl. The reply holds secure_url, the address to save.",
  };
}

// Location: backend/services/upload.service.ts
// End of file: upload.service.ts