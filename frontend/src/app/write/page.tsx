// Project: Inkwell
// Location: frontend/src/app/write/page.tsx
// Purpose: The writer's home page (/write): the list of their stories. Only
// approved writers see it; everyone else is asked to sign in or to apply.

import { WriteDashboard } from "@/components/WriteDashboard";
import { WriterGate } from "@/components/WriterGate";

export default function WritePage() {
  return (
    <WriterGate>
      <WriteDashboard />
    </WriterGate>
  );
}

// Location: frontend/src/app/write/page.tsx
// End of file: page.tsx
