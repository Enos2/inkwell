// Project: Inkwell
// Location: frontend/src/app/coauthors/page.tsx
// Purpose: Invite and manage co-authors (/coauthors). Approved writers only.

import { CoAuthors } from "@/components/CoAuthors";
import { WriterGate } from "@/components/WriterGate";

export default function CoAuthorsPage() {
  return (
    <WriterGate>
      <CoAuthors />
    </WriterGate>
  );
}

// Location: frontend/src/app/coauthors/page.tsx
// End of file: page.tsx

export const metadata = { title: "Co-authors | Inkwell" };
