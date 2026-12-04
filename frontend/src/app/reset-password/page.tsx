// Project: Inkwell
// Location: frontend/src/app/reset-password/page.tsx
// Purpose: The page opened from the reset link in the email. The form needs to
// read the code from the address, so it sits inside a Suspense boundary, which
// this version of Next.js requires.

import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<p className="p-6 text-stone-500">Loading...</p>}>
      <ResetPasswordForm />
    </Suspense>
  );
}

// Location: frontend/src/app/reset-password/page.tsx
// End of file: page.tsx
