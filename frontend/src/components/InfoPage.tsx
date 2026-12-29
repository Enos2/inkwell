// Project: Inkwell
// Location: frontend/src/components/InfoPage.tsx
// Purpose: The layout shared by the text pages: a large title and headed
// sections, set in a narrow column that is comfortable to read.

import { CONTACT_EMAIL } from "@/lib/site";

export function InfoPage({ title, sections }: { title: string; sections: [string, string][] }) {
  return (
    <article className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="border-b border-stone-300 pb-5 font-serif text-4xl font-semibold sm:text-5xl">{title}</h1>
      {sections.map(([heading, text]) => (
        <section key={heading} className="mt-8">
          <h2 className="font-serif text-xl font-semibold">{heading}</h2>
          <p className="mt-2 font-serif text-lg leading-relaxed text-stone-700">{text}</p>
        </section>
      ))}
      <p className="mt-12 border-t border-stone-300 pt-5 text-stone-600">
        Questions: <a href={`mailto:${CONTACT_EMAIL}`} className="underline">{CONTACT_EMAIL}</a>
      </p>
    </article>
  );
}

// Location: frontend/src/components/InfoPage.tsx
// End of file: InfoPage.tsx
