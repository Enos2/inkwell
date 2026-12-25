// Project: Inkwell
// Location: frontend/src/app/challenges/[slug]/page.tsx
// Purpose: One writing challenge. Reading the address needs a Suspense boundary.

import { Suspense } from "react";
import { ChallengeView } from "@/components/ChallengeView";

export default function ChallengePage() {
  return (
    <Suspense fallback={<p className="p-8 text-stone-500">Loading...</p>}>
      <ChallengeView />
    </Suspense>
  );
}

// Location: frontend/src/app/challenges/[slug]/page.tsx
// End of file: page.tsx
