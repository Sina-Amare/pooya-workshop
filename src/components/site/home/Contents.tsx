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
  /** Up to 3 photos from the category, for the phone row. */
  thumbs: { id: string; image: ImageRef }[];
}

/**
 * «دسته‌بندی کارها»: the categories as a catalogue's table of contents. Number, name,
 * a dotted leader, the count. At lg the category's cover floats beside the
 * row on hover / focus; on phones each row shows three small photos.
 */
export default function Contents({ rows }: { rows: ContentsRow[] }) {
  return (
    <ol className="border-t border-hair">
      {rows.map((r, i) => (
        <li key={r.id}>
          <Link
            href={`/works?cat=${encodeURIComponent(r.slug)}`}
            className="toc-row group relative grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-baseline border-b border-hair py-4 lg:grid-cols-[4rem_minmax(0,1fr)_auto] lg:py-6"
          >
            <span aria-hidden="true" className="idx text-[0.8125rem]">
              {faIndex(i + 1)}
            </span>
            <span className="flex min-w-0 items-baseline gap-3">
              <span className="font-display text-[clamp(1.875rem,1.4rem+2vw,3.5rem)] leading-[1.25] text-fg transition-colors group-hover:text-brass group-focus-visible:text-brass">
                {r.title}
              </span>
              <span aria-hidden="true" className="toc-leader" />
            </span>
            <span className="ps-3 text-small text-fg-2">{faCount(r.count)}</span>
            {r.description && (
              <span className="col-start-2 hidden max-w-[52ch] pt-1 text-small leading-[1.8] text-fg-3 lg:block">
                {r.description}
              </span>
            )}

            {r.thumbs.length > 0 && (
              <span aria-hidden="true" className="col-start-2 col-end-4 mt-3 grid grid-cols-3 gap-1.5 lg:hidden">
                {r.thumbs.map((t) => (
                  <span key={t.id} className="media aspect-[4/3]">
                    <SmartImage image={t.image} fill alt="" sizes="30vw" frame={4 / 3} quality={60} />
                  </span>
                ))}
              </span>
            )}

            {r.cover && (
              <span aria-hidden="true" className="toc-preview">
                <span className="media aspect-[4/5] w-full">
                  <SmartImage image={r.cover} fill alt="" sizes="240px" frame={4 / 5} quality={60} />
                </span>
              </span>
            )}
          </Link>
        </li>
      ))}
    </ol>
  );
}
