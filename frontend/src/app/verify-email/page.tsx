// Project: Inkwell
// Location: frontend/src/app/verify-email/page.tsx
// Purpose: The page opened from the verification link in the email. It reads the
// code from the address, so it sits inside a Suspense boundary, which this
// version of Next.js requires.

import { Suspense } from "react";
import { VerifyEmail } from "@/components/VerifyEmail";

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<p className="p-6 text-stone-500">Loading...</p>}>
      <VerifyEmail />
    </Suspense>
  );
}

// Location: frontend/src/app/verify-email/page.tsx
// End of file: page.tsx
