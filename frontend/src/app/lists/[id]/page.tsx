import { Suspense } from "react";
import { OneList } from "@/components/ReadingLists";

export default function Page() {
  return (
    <Suspense fallback={<p className="p-8">Loading...</p>}>
      <OneList />
    </Suspense>
  );
}
