// Project: Inkwell
// Location: frontend/src/app/analytics/download/page.tsx
// Purpose: A writer downloads 90 days of daily numbers as a spreadsheet file
// (/analytics/download).

"use client";

import { WriterGate } from "@/components/WriterGate";
import type { CreatorAnalytics } from "@/lib/analyticsTypes";
import { useFetch } from "@/lib/useFetch";

function toCsv(data: CreatorAnalytics) {
  const rows = data.viewsByDay.map((day, index) =>
    [day.day, day.count, data.newFollowersByDay[index]?.count ?? 0, ((data.earningsByDay[index]?.count ?? 0) / 100).toFixed(2)].join(",")
  );
  return ["date,reads,new followers,earnings (USD)", ...rows].join("\n");
}

function Download() {
  const report = useFetch<CreatorAnalytics>("/creator/analytics?days=90");

  function save(data: CreatorAnalytics) {
    const url = URL.createObjectURL(new Blob([toCsv(data)], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "inkwell-analytics.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-3xl font-bold">Download your numbers</h1>
      <p className="mt-3">Reads, new followers and earnings for each of the last 90 days.</p>
      {report.error ? <p className="mt-4 text-red-700">{report.error}</p> : null}
      <button type="button" disabled={!report.data} onClick={() => report.data && save(report.data)} className="mt-6 rounded-lg bg-stone-900 px-5 py-2.5 text-white disabled:opacity-50">
        Download CSV
      </button>
    </div>
  );
}

export default function AnalyticsDownloadPage() {
  return (
    <WriterGate>
      <Download />
    </WriterGate>
  );
}
