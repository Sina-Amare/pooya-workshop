import Link from "next/link";
import SmartImage from "@/components/site/SmartImage";
import { faCount, faIndex } from "@/lib/fa";
import type { ImageRef } from "@/lib/types";

export interface ContentsRow {
  id: string;
  slug: string;
  title: string;
  count: number;
  cover: ImageRef | null;
  description?: string;
  /** Up to 3 photos from the category (kept for callers; tiles use the cover). */
  thumbs: { id: string; image: ImageRef }[];
}

/**
 * «دسته‌بندی کارها»: one tall photo tile per category, like the tabbed
 * sections of a printed catalogue. Number at the top, name and count at the
 * bottom over a dark fade. Two columns on phones, one row of four at lg.
 * On hover / focus the photo eases in and a thin brass mount appears.
 */
export default function Contents({ rows }: { rows: ContentsRow[] }) {
  const cols = rows.length >= 4 ? "lg:grid-cols-4" : rows.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2";
  return (
    <ol className={`grid grid-cols-2 gap-2 sm:gap-3 ${cols} lg:gap-4`}>
      {rows.map((r, i) => (
        <li key={r.id}>
          <Link
            href={`/works?cat=${encodeURIComponent(r.slug)}`}
            className="cat-tile group relative block aspect-[3/4] overflow-hidden bg-tile"
          >
            {r.cover && (
              <SmartImage
                image={r.cover}
                fill
                alt=""
                sizes="(min-width: 1024px) 24vw, 48vw"
                frame={3 / 4}
                quality={75}
                className="cat-tile-img"
              />
            )}
            <span aria-hidden="true" className="cat-tile-fade" />
            <span aria-hidden="true" className="cat-tile-mount" />
            <span aria-hidden="true" className="absolute top-3 start-3 text-caption text-brass lg:top-4 lg:start-4">
              {faIndex(i + 1)}
            </span>
            <span className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2 lg:inset-x-5 lg:bottom-5">
              <span className="min-w-0">
                <span className="block font-display text-[clamp(1.5rem,1.1rem+1.6vw,2.5rem)] leading-[1.2] text-fg">
                  {r.title}
                </span>
                <span className="mt-1 block text-caption text-fg-2">{faCount(r.count)}</span>
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="mb-1 size-5 shrink-0 text-brass transition-transform duration-300 group-hover:-translate-x-1"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M19 12H5m6-6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
