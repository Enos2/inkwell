// Project: Inkwell
// Location: frontend/src/components/BookCover.tsx
// Purpose: A story's book: its picture, or a cloth-bound cover with the title set
// on it. Used on story cards and the story page.

// The address picks the cloth colour, so a story keeps its colour everywhere.
const CLOTHS = ["#1f3a5f", "#5b2333", "#1e4d45", "#463866", "#6b4a1f", "#27343f"];

const clothFor = (slug: string) =>
  CLOTHS[[...slug].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % CLOTHS.length];

type Props = {
  story: { slug: string; title: string; coverUrl: string | null; author: { displayName: string } };
  className?: string;
};

export function BookCover({ story, className = "" }: Props) {
  return (
    <div
      className={`relative aspect-[2/3] overflow-hidden rounded-r-md rounded-l-sm shadow-md ${className}`}
      style={{ backgroundColor: clothFor(story.slug) }}
    >
      {story.coverUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={story.coverUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full flex-col justify-between p-4 pl-6 text-white">
          <span className="book-title line-clamp-5 text-2xl leading-tight break-words">{story.title}</span>
          <span className="text-sm text-white/80">{story.author.displayName}</span>
        </div>
      )}
      {/* The crease along the spine */}
      <span aria-hidden="true" className="absolute inset-y-0 left-2 w-px bg-white/30" />
    </div>
  );
}

// Location: frontend/src/components/BookCover.tsx
// End of file: BookCover.tsx
