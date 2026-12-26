// Project: Inkwell
// Location: frontend/src/components/InfoPage.tsx
// Purpose: The layout shared by the text pages: a title and headed sections.

import { CONTACT_EMAIL } from "@/lib/site";

export function InfoPage({ title, sections }: { title: string; sections: [string, string][] }) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">{title}</h1>
      {sections.map(([heading, text]) => (
        <section key={heading} className="mt-6">
          <h2 className="text-lg font-semibold">{heading}</h2>
          <p className="mt-2 text-stone-700">{text}</p>
        </section>
      ))}
      <p className="mt-8 text-sm text-stone-500">
        Questions: <a href={`mailto:${CONTACT_EMAIL}`} className="underline">{CONTACT_EMAIL}</a>
      </p>
    </article>
  );
}
