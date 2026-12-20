import Link from "next/link";
import ArrowLink from "@/components/site/ArrowLink";
import SmartImage from "@/components/site/SmartImage";
import { faNum } from "@/lib/fa";
import { categoryHref } from "@/lib/routes";
import type { ImageRef } from "@/lib/types";

export interface ContentsRow {
  id: string;
  title: string;
  slug: string;
  count: number;
  cover?: ImageRef | null;
  description?: string;
  thumbs?: { id: string; image: ImageRef }[];
}

interface Props {
  rows: ContentsRow[];
  total: number;
  quickMaterials?: string[];
}

/**
 * Four tall unboxed gallery plates directly on the dark canvas —
 * crisp 4:5 frames matching Pooya's actual photo ratios (minimal crop, zero zoom blur),
 * clear count label («۷ نمونه»), plus a quiet row of one-tap material shortcuts
 * derived from real works so Instagram visitors can find what fits their home fast.
 */
export default function Contents({ rows, total, quickMaterials = [] }: Props) {
  if (rows.length === 0) return null;

  return (
    <section aria-labelledby="categories-heading" className="page-wrap py-12 lg:py-16">
      <div className="mb-6 flex items-baseline justify-between gap-4 lg:mb-8">
        <h2 id="categories-heading" className="type-display text-fg">
          دسته‌ها
        </h2>
        <ArrowLink href="/works">همه‌ی {faNum(total)} نمونه</ArrowLink>
      </div>

      <nav aria-label="دسته‌ها">
        <ul className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {rows.map((row) => {
            const img = row.cover ?? row.thumbs?.[0]?.image;
            return (
              <li key={row.id}>
                <Link href={categoryHref(row.slug)} className="group block">
                  <div className="plate-photo aspect-[4/5] w-full">
                    {img ? (
                      <SmartImage
                        image={img}
                        fill
                        loading="eager"
                        sizes="(min-width: 1024px) 23vw, 47vw"
                        frame={4 / 5}
                        quality={75}
                      />
                    ) : (
                      <span className="grid h-full place-items-center text-caption text-fg-3">
                        بدون عکس
                      </span>
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-1/2 bg-[linear-gradient(to_top,rgb(15_13_11/0.88)_0%,rgb(15_13_11/0.34)_52%,transparent_100%)]"
                    />
                    <div className="absolute inset-x-0 bottom-0 z-[4] flex flex-col gap-0.5 p-3.5 sm:p-5">
                      <span className="font-display text-[1rem] font-medium leading-tight text-fg transition-colors group-hover:text-brass sm:text-[1.15rem]">
                        {row.title}
                      </span>
                      <span className="font-display text-micro text-brass tabular-nums">
                        {faNum(row.count)} نمونه
                      </span>
                    </div>
                  </div>
                  {row.description && (
                    <p className="mt-2.5 hidden line-clamp-2 text-caption text-fg-3 lg:block">
                      {row.description}
                    </p>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {quickMaterials.length > 0 && (
        <nav
          aria-label="جستجو بر اساس متریال"
          className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-hair pt-4 text-small"
        >
          <span className="font-display inline-flex min-h-10 items-center text-caption text-fg-3">
            بر اساس متریال
          </span>
          {quickMaterials.map((material) => (
            <Link
              key={material}
              href={`/works?q=${encodeURIComponent(material)}`}
              className="inline-flex min-h-10 items-center border-b border-transparent font-display text-small text-fg-2 transition-colors hover:border-brass hover:text-brass"
            >
              {material}
            </Link>
          ))}
        </nav>
      )}
    </section>
  );
}
