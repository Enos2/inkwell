// Project: Inkwell
// Location: frontend/src/app/series/page.tsx
// Purpose: A writer's series manager (/series). Approved writers only.

import { SeriesManager } from "@/components/SeriesManager";
import { WriterGate } from "@/components/WriterGate";

export default function SeriesPage() {
  return (
    <WriterGate>
      <SeriesManager />
    </WriterGate>
  );
}

// Location: frontend/src/app/series/page.tsx
// End of file: page.tsx

export const metadata = { title: "Your series | Inkwell" };
