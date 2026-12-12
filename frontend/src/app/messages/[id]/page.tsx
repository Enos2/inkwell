// Project: Inkwell
// Location: frontend/src/app/messages/[id]/page.tsx
// Purpose: One conversation. It reads the conversation from the web address, so it
// sits inside a Suspense boundary, which this version of Next.js requires.

import { Suspense } from "react";
import { ChatView } from "@/components/ChatView";

export default function ChatPage() {
  return (
    <Suspense fallback={<p className="p-8 text-stone-500">Loading...</p>}>
      <ChatView />
    </Suspense>
  );
}

// Location: frontend/src/app/messages/[id]/page.tsx
// End of file: page.tsx
