// Project: Inkwell
// Location: frontend/src/app/global-error.tsx
// Purpose: The last resort, shown if the page frame itself crashes.

"use client";

export default function GlobalError({ retry }: { error: Error; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "sans-serif", textAlign: "center", padding: "4rem 1rem" }}>
        <h1>Inkwell hit a problem</h1>
        <p>Please try again in a moment.</p>
        <button type="button" onClick={() => retry()}>Try again</button>
      </body>
    </html>
  );
}
