// Project: Inkwell
// Location: backend/utils/cloudinary.ts
// Purpose: Signs an image upload for Cloudinary. The website then uploads the
// picture straight to Cloudinary (it never passes through our server), and
// Cloudinary only accepts it if the signature matches. The rule (from
// Cloudinary's documentation): leave out file, cloud_name, resource_type and
// api_key, sort the other parameters by name, join them as name=value with "&",
// add the API secret at the end, and take the SHA-1 hash as hexadecimal text.

import { createHash } from "crypto";

const NOT_SIGNED = new Set(["file", "cloud_name", "resource_type", "api_key"]);

export function signCloudinaryParams(
  params: Record<string, string | number>,
  apiSecret: string
): string {
  const toSign = Object.keys(params)
    .filter((key) => !NOT_SIGNED.has(key))
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return createHash("sha1")
    .update(toSign + apiSecret)
    .digest("hex");
}

// Location: backend/utils/cloudinary.ts
// End of file: cloudinary.ts