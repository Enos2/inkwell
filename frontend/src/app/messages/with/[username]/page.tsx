// Project: Inkwell
// Location: frontend/src/app/messages/with/[username]/page.tsx
// Purpose: The page for writing a first message to a person. It reads the
// username from the web address, so it sits inside a Suspense boundary, which this
// version of Next.js requires.

import { Suspense } from "react";
import { NewMessage } from "@/components/NewMessage";

export default function NewMessagePage() {
  return (
    <Suspense fallback={<p className="p-8 text-stone-500">Loading...</p>}>
      <NewMessage />
    </Suspense>
  );
}

// Location: frontend/src/app/messages/with/[username]/page.tsx
// End of file: page.tsx
