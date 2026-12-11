// Project: Inkwell
// Location: frontend/src/components/ImageUploader.tsx
// Purpose: A "Choose a picture" button. The picture is uploaded to Cloudinary and
// the new picture address is handed to the page, which decides what to do with it
// (for example show it as the avatar). It shows progress and any problem.

"use client";

import { useRef, useState } from "react";
import { FormMessage } from "@/components/AuthCard";
import { errorMessage } from "@/lib/api";
import { uploadImage, type UploadPurpose } from "@/lib/upload";

export function ImageUploader({
  purpose,
  label = "Upload a picture",
  onUploaded,
}: {
  purpose: UploadPurpose;
  label?: string;
  onUploaded: (url: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError(null);
    setBusy(true);
    try {
      onUploaded(await uploadImage(file, purpose));
    } catch (problem) {
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <input
        ref={input}
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="hidden"
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => input.current?.click()}
        className="rounded-lg border border-stone-300 px-4 py-2 text-sm hover:bg-stone-100 disabled:opacity-60"
      >
        {busy ? "Uploading..." : label}
      </button>
      {error ? <FormMessage kind="error">{error}</FormMessage> : null}
    </div>
  );
}

// Location: frontend/src/components/ImageUploader.tsx
// End of file: ImageUploader.tsx
