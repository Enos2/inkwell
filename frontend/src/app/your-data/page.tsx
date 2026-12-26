// Project: Inkwell
// Location: frontend/src/app/your-data/page.tsx
// Purpose: Download a copy of your information (/your-data).

"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { collectMyData } from "@/lib/myData";

export default function YourDataPage() {
  const { user, ready } = useAuth();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function download(username: string) {
    setBusy(true);
    setMessage("");
    const { data, missing } = await collectMyData(username);
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "inkwell-my-data.json";
    link.click();
    URL.revokeObjectURL(url);
    setMessage(missing.length ? `Downloaded, but these could not be included: ${missing.join(", ")}` : "Downloaded.");
    setBusy(false);
  }

  if (!ready) return <p className="p-8 text-stone-500">Loading...</p>;
  if (!user) {
    return (
      <p className="p-8 text-center">
        <Link href="/login" className="underline">Sign in</Link> to download your data.
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-bold">Your data</h1>
      <p className="mt-4">
        Download your account details, story list, library, reading progress,
        follows and reports as one file.
      </p>
      <p className="mt-2 text-sm text-stone-500">
        It does not include chapter text, messages, comments or payment records.
        Email us if you need those.
      </p>
      <button type="button" disabled={busy} onClick={() => download(user.username)} className="mt-6 rounded-lg bg-stone-900 px-5 py-2.5 text-white disabled:opacity-50">
        {busy ? "Collecting..." : "Download my data"}
      </button>
      <p role="status" className="mt-3">{message}</p>
    </div>
  );
}
