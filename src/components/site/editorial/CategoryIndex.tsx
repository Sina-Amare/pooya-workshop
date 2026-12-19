import Link from "next/link";
import SmartImage from "@/components/site/SmartImage";
import { ArrowForwardIcon } from "@/components/site/SiteIcons";
import { faCount } from "@/lib/fa";
import { categoryHref } from "@/lib/routes";
import type { NavCategory } from "@/lib/site-nav";

interface Props {
  /** navCategories(content) plus each category's description. */
  categories: (NavCategory & { description?: string })[];
  className?: string;
}

/**
 * «کارهایی که می‌سازم» (spec §5.4): a typographic index, not a card grid.
 * Each row is one link: a 4:5 thumb, the name in Markazi (underline reveal on
 * hover), the count in brass, the description from md, and a forward arrow
 * that turns brass and nudges forward on hover. Two columns from xl.
 */
export default function CategoryIndex({ categories, className }: Props) {
  if (categories.length === 0) return null;
  return (
    <ul className={`border-t border-hair xl:grid xl:grid-cols-2 xl:gap-x-24 ${className ?? ""}`}>
      {categories.map((c) => (
        <li key={c.id} className="border-b border-hair">
          <Link
            href={categoryHref(c.slug)}
            className="group grid grid-cols-[6.5rem_minmax(0,1fr)_auto] items-center gap-x-6 py-4 md:grid-cols-[8rem_minmax(0,1fr)_auto] md:gap-x-8 md:py-6 lg:grid-cols-[10rem_minmax(0,1fr)_auto] lg:py-8"
          >
            <span className="media aspect-[4/5]">
              {c.cover && (
                <SmartImage
                  image={c.cover}
                  fill
                  alt=""
                  sizes="(min-width: 1024px) 160px, (min-width: 768px) 128px, 104px"
                  frame={4 / 5}
                />
              )}
            </span>
            <span className="min-w-0">
              <span className="type-title block text-fg">
                <span className="u-reveal">{c.title}</span>
              </span>
              <span className="mt-1 block text-caption leading-[1.7] text-brass">{faCount(c.count)}</span>
              {c.description && (
                <span className="mt-2 hidden max-w-[40ch] text-small leading-loose text-fg-3 md:block">
                  {c.description}
                </span>
              )}
            </span>
            <span className="text-fg-3 transition-[color,transform] duration-[200ms,350ms] ease-atelier group-hover:text-brass motion-safe:group-hover:-translate-x-1.5">
              <ArrowForwardIcon />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
