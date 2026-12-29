// Project: Inkwell
// Location: frontend/src/components/AuthCard.tsx
// Purpose: The frame for sign-in style forms (a closed book beside the form), plus
// the labelled input field used inside it. Shared by the login, register, forgot
// password and reset password pages so they all look the same.

import type { InputHTMLAttributes } from "react";

export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="grid overflow-hidden rounded-lg border border-stone-200 bg-white shadow-lg md:grid-cols-[2fr_3fr]">
        {/* A closed book beside the form, on wider screens */}
        <div aria-hidden="true" className="relative hidden flex-col justify-end p-8 pl-12 text-white md:flex" style={{ backgroundColor: "#1f3a5f" }}>
          <span className="absolute inset-y-0 left-5 w-px bg-white/30" />
          <p className="font-serif text-4xl leading-tight">Every story starts with one chapter.</p>
          <p className="mt-4 font-serif text-white/70">Inkwell</p>
        </div>
        <div className="p-8 sm:p-10">
          <h1 className="font-serif text-3xl font-semibold">{title}</h1>
          {subtitle ? <p className="mt-2 text-sm text-stone-600">{subtitle}</p> : null}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function Field({
  label,
  ...props
}: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-stone-700">{label}</span>
      <input
        {...props}
        className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/20"
      />
    </label>
  );
}

export function FormMessage({
  kind,
  children,
}: {
  kind: "error" | "success";
  children: React.ReactNode;
}) {
  return (
    <p
      role={kind === "error" ? "alert" : "status"}
      className={`rounded-lg px-3 py-2 text-sm ${
        kind === "error"
          ? "bg-red-50 text-red-800"
          : "bg-emerald-50 text-emerald-800"
      }`}
    >
      {children}
    </p>
  );
}

export const primaryButton =
  "w-full rounded-lg bg-stone-900 px-4 py-2.5 font-medium text-white hover:bg-stone-700 disabled:opacity-60";

// Location: frontend/src/components/AuthCard.tsx
// End of file: AuthCard.tsx
