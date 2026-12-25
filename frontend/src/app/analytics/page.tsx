// Project: Inkwell
// Location: frontend/src/app/analytics/page.tsx
// Purpose: The writer analytics page (/analytics). Only approved writers see it;
// everyone else is asked to sign in or to apply.

import { WriterAnalytics } from "@/components/WriterAnalytics";
import { WriterGate } from "@/components/WriterGate";

export default function AnalyticsPage() {
  return (
    <WriterGate>
      <WriterAnalytics />
    </WriterGate>
  );
}

// Location: frontend/src/app/analytics/page.tsx
// End of file: page.tsx

export const metadata = { title: "Analytics | Inkwell" };
