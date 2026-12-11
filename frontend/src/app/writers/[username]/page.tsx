// Project: Inkwell
// Location: frontend/src/app/writers/[username]/page.tsx
// Purpose: A person's public page. It reads the username from the web address,
// so it sits inside a Suspense boundary, which this version of Next.js requires.

import { Suspense } from "react";
import { ProfileView } from "@/components/ProfileView";

export default function WriterPage() {
  return (
    <Suspense fallback={<p className="p-8 text-stone-500">Loading...</p>}>
      <ProfileView />
    </Suspense>
  );
}

// Location: frontend/src/app/writers/[username]/page.tsx
// End of file: page.tsx
