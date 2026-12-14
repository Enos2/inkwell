// Project: Inkwell
// Location: frontend/src/lib/upload.ts
// Purpose: Uploads a picture straight from the browser to Cloudinary. First the
// Inkwell backend checks who is asking and hands back a signed permission slip
// (POST /uploads/sign); then the picture goes to Cloudinary together with that
// slip, and Cloudinary answers with the picture's web address. The picture never
// passes through the Inkwell server. If picture uploads are not set up yet, the
// backend says so and that message is shown.

import { api } from "./api";

export type UploadPurpose = "AVATAR" | "COVER" | "AD";

type SignReply = { uploadUrl: string; fields: Record<string, string | number> };

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

type Deps = {
  sign?: (purpose: UploadPurpose) => Promise<SignReply>;
  send?: typeof fetch;
};

export async function uploadImage(
  file: File,
  purpose: UploadPurpose,
  deps: Deps = {}
): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose a picture file (JPG, PNG, WebP or GIF).");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("That picture is too large. Please choose one under 5 MB.");
  }

  const sign =
    deps.sign ??
    ((chosen: UploadPurpose) =>
      api<SignReply>("/uploads/sign", {
        method: "POST",
        body: { purpose: chosen },
      }));
  const send = deps.send ?? fetch;

  const slip = await sign(purpose);

  const form = new FormData();
  for (const [key, value] of Object.entries(slip.fields)) {
    form.append(key, String(value));
  }
  form.append("file", file);

  let response: Response;
  try {
    response = await send(slip.uploadUrl, { method: "POST", body: form });
  } catch {
    throw new Error("Could not reach the picture service. Please try again.");
  }

  let data: { secure_url?: string; error?: { message?: string } } | null = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok || !data?.secure_url) {
    throw new Error(
      data?.error?.message ?? "The picture could not be uploaded. Please try again."
    );
  }
  return data.secure_url;
}

// Location: frontend/src/lib/upload.ts
// End of file: upload.ts
