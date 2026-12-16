// Project: Inkwell
// Location: frontend/src/components/AdminDashboard.tsx
// Purpose: The admin dashboard: how many people and writers there are, how many
// are new, how many stories and comments exist, what needs attention (open
// reports, writer applications waiting), what is running (live ads, writing
// challenges), a 14-day sign-up chart, and, for the Super Admin only, the money of
// the last 30 days.

"use client";

import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { barHeights } from "@/lib/adminTools";
import type { DashboardData } from "@/lib/adminTypes";
import { formatMoney } from "@/lib/money";
import { useFetch } from "@/lib/useFetch";

function Stat({
  label,
  value,
  href,
  alert = false,
}: {
  label: string;
  value: string | number;
  href?: string;
  alert?: boolean;
}) {
  const body = (
    <div
      className={`rounded-xl border p-4 ${
        alert ? "border-red-300 bg-red-50" : "border-stone-200 bg-white"
      }`}
    >
      <p className="text-sm text-stone-500">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
  return href ? (
    <Link href={href} className="block hover:opacity-80">
      {body}
    </Link>
  ) : (
    body
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );
}

function Body() {
  const dashboard = useFetch<DashboardData>("/admin/dashboard");

  if (dashboard.error) return <p className="text-red-700">{dashboard.error}</p>;
  if (!dashboard.data) return <p className="text-stone-500">Loading...</p>;

  const data = dashboard.data;
  const heights = barHeights(data.signupsLast14Days.map((day) => day.count));

  return (
    <>
      <Group title="Needs your attention">
        <Stat
          label="Open reports"
          value={data.attention.openReports}
          href="/admin"
          alert={data.attention.openReports > 0}
        />
        <Stat
          label="Writer applications waiting"
          value={data.attention.pendingWriterApplications}
          href="/admin"
          alert={data.attention.pendingWriterApplications > 0}
        />
      </Group>

      <Group title="People">
        <Stat label="People" value={data.people.totalUsers} />
        <Stat label="New in the last 7 days" value={data.people.newLast7Days} />
        <Stat label="New in the last 30 days" value={data.people.newLast30Days} />
        <Stat label="Writers" value={data.people.writers} />
        <Stat label="Premium readers" value={data.people.premiumReaders} />
        <Stat label="Active members" value={data.people.activeMembers} />
      </Group>

      <Group title="Stories">
        <Stat label="Published stories" value={data.content.publishedStories} />
        <Stat label="Drafts" value={data.content.draftStories} />
        <Stat label="Hidden stories" value={data.content.hiddenStories} />
        <Stat label="Published chapters" value={data.content.publishedChapters} />
        <Stat label="Comments" value={data.content.comments} />
      </Group>

      <Group title="Running now">
        <Stat label="Live ads" value={data.running.liveAds} href="/admin/ads" />
        <Stat label="Active challenges" value={data.running.activeChallenges} />
      </Group>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold">New people, last 14 days</h2>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="flex h-32 items-end gap-1">
            {data.signupsLast14Days.map((day, index) => (
              <div
                key={day.day}
                title={`${day.day}: ${day.count}`}
                className="flex h-full flex-1 flex-col justify-end"
              >
                <div
                  className="w-full rounded-t bg-stone-800"
                  style={{ height: `${heights[index]}%` }}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-xs text-stone-500">
            <span>{data.signupsLast14Days[0]?.day}</span>
            <span>{data.signupsLast14Days[data.signupsLast14Days.length - 1]?.day}</span>
          </div>
        </div>
      </section>

      {data.money ? (
        <Group title="Money, last 30 days (Super Admin only)">
          <Stat
            label="Money received"
            value={formatMoney(data.money.grossLast30DaysCents, "USD")}
          />
          <Stat label="Payments" value={data.money.paymentsLast30Days} />
          <Stat
            label={`Payouts waiting (${data.money.pendingPayouts.count})`}
            value={formatMoney(data.money.pendingPayouts.amountCents, "USD")}
            href="/admin/payments"
            alert={data.money.pendingPayouts.count > 0}
          />
        </Group>
      ) : null}

      <p className="mt-8 text-xs text-stone-400">
        Updated {new Date(data.generatedAt).toLocaleString()}
      </p>
    </>
  );
}

export function AdminDashboard() {
  return (
    <AdminShell title="Dashboard" allow={["VIEW_ADMIN_PANEL"]}>
      <Body />
    </AdminShell>
  );
}

// Location: frontend/src/components/AdminDashboard.tsx
// End of file: AdminDashboard.tsx
