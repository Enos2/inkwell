// Project: Inkwell
// Location: frontend/src/app/writing-guide/page.tsx
// Purpose: A short guide for new writers (/writing-guide).

import Link from "next/link";

export const metadata = { title: "Writing guide | Inkwell" };

const steps: [string, string][] = [
  ["Apply to write", "Open Write and send your application. You can publish once it is approved."],
  ["Set up your story", "Give it a clear title, a short synopsis that makes a promise, a cover and a few accurate tags."],
  ["Write the first chapter", "Open with something happening. Keep paragraphs short, since many readers use phones."],
  ["Publish on a rhythm", "A steady schedule you can keep is better than a burst you cannot. Chapters can be scheduled."],
  ["Mark mature work", "Label adult themes so readers can choose."],
  ["Meet your readers", "Answer comments, and be gracious with criticism."],
];

export default function WritingGuidePage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">Writing guide</h1>
      <ol className="mt-6 space-y-4">
        {steps.map(([title, text], index) => (
          <li key={title} className="rounded-xl border border-stone-200 bg-white p-4">
            <h2 className="font-semibold">{index + 1}. {title}</h2>
            <p className="mt-1 text-stone-700">{text}</p>
          </li>
        ))}
      </ol>
      <Link href="/write" className="mt-8 inline-block rounded-lg bg-stone-900 px-5 py-2.5 text-white">
        Start writing
      </Link>
    </article>
  );
}
