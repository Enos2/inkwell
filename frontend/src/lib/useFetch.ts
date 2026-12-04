// Project: Inkwell
// Location: frontend/src/lib/useFetch.ts
// Purpose: A small helper for loading information from the backend inside a
// page. useFetch("/stories") gives { data, error, loading }. Pass null to skip
// loading (for example while waiting for a login). The page reloads the
// information by itself whenever the address changes.

"use client";

import { useEffect, useState } from "react";
import { api, errorMessage } from "./api";

type Result<T> = { path: string; data: T | null; error: string | null };

export function useFetch<T>(path: string | null) {
  const [result, setResult] = useState<Result<T> | null>(null);

  useEffect(() => {
    if (path === null) return;

    const controller = new AbortController();
    api<T>(path, { signal: controller.signal })
      .then((data) => setResult({ path, data, error: null }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setResult({ path, data: null, error: errorMessage(error) });
      });

    return () => controller.abort();
  }, [path]);

  // The answer only counts if it belongs to the address being asked for now.
  const settled = result !== null && result.path === path;
  return {
    data: settled ? result.data : null,
    error: settled ? result.error : null,
    loading: path !== null && !settled,
  };
}

// Location: frontend/src/lib/useFetch.ts
// End of file: useFetch.ts
