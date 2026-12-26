// Project: Inkwell
// Location: frontend/src/lib/useUnsavedWarning.ts
// Purpose: Tracks whether a form has changed since it was last saved, and makes
// the browser ask before the tab is closed or reloaded with changes unsaved.

import { useEffect, useState } from "react";

export function useUnsavedWarning(snapshot: string) {
  const [clean, setClean] = useState(snapshot);
  const dirty = snapshot !== clean;

  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return { dirty, markSaved: () => setClean(snapshot) };
}

// Location: frontend/src/lib/useUnsavedWarning.ts
// End of file: useUnsavedWarning.ts
