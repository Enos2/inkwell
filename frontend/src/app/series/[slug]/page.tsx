// Project: Inkwell
// Location: frontend/src/app/series/[slug]/page.tsx
// Purpose: One series. Reading the address needs a Suspense boundary.

import { Suspense } from "react";
import { SeriesView } from "@/components/SeriesView";

export default function OneSeriesPage() {
  return (
    <Suspense fallback={<p className="p-8 text-stone-500">Loading...</p>}>
      <SeriesView />
    </Suspense>
  );
}

// Location: frontend/src/app/series/[slug]/page.tsx
// End of file: page.tsx
