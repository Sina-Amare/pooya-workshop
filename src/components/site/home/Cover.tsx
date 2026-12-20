import Link from "next/link";
import { ArrowForwardIcon, SearchIcon } from "@/components/site/SiteIcons";
import SmartImage from "@/components/site/SmartImage";
import { faNum, formatExperience } from "@/lib/fa";
import { categoryHref } from "@/lib/routes";
import type { SiteSettings } from "@/lib/types";
import type { NavCategory } from "@/lib/site-nav";

interface Props {
  settings: SiteSettings;
  categories: NavCategory[];
  totalWorks: number;
}

/**
 * Editorial Dark Atelier Hero featuring Pooya's full workshop portrait
 * blended softly into the velvet obsidian ground, concise Estedad typography,
 * direct entry into the works, and a quiet bottom index of all 4 categories.
 */
export default function Cover({ settings, categories, totalWorks }: Props) {
  const headline = settings.heroTitle?.trim() || settings.businessName;
  const sub = settings.heroSubtitle?.trim();
  const years = settings.experienceYears?.trim();
  const metaParts = [
    settings.serviceArea?.trim(),
    years && `${formatExperience(years)} سابقه`,
  ].filter((x): x is string => Boolean(x));
  const portrait = settings.portrait;

  return (
    <section aria-label="معرفی" className="relative overflow-x-clip border-b border-hair">
      <div className="page-wrap grid grid-cols-1 lg:min-h-[min(calc(100svh-4.75rem),44rem)] lg:grid-cols-12 lg:items-stretch">
        {/* Pooya's workshop portrait (right on top on mobile, left cinematic half on desktop) */}
        {portrait && (
          <div className="relative -mx-[var(--spacing-margin)] aspect-[4/4.3] w-[calc(100%+2*var(--spacing-margin))] max-h-[54svh] overflow-hidden bg-tile sm:mx-0 sm:mt-4 sm:aspect-[4/3] sm:w-full sm:rounded-[3px] lg:order-2 lg:col-span-6 lg:my-6 lg:aspect-auto lg:max-h-none lg:min-h-[34rem]">
            <SmartImage
              image={portrait}
              fill
              priority
              sizes="(min-width: 1024px) 48vw, 100vw"
              frame={4 / 5}
              quality={85}
              className="[object-position:50%_18%]"
            />
            {/* Soft velvet vignette so the portrait dissolves into the dark canvas cleanly */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,#141210_0%,rgb(20_18_16/0.18)_28%,transparent_55%)] lg:bg-[linear-gradient(to_left,rgb(20_18_16/0.26)_0%,transparent_26%,transparent_80%,rgb(20_18_16/0.18)_100%)]"
            />
          </div>
        )}

        {/* Crisp minimal introduction column */}
        <div className="relative z-10 flex flex-col justify-between pt-2 pb-8 lg:order-1 lg:col-span-6 lg:pt-14 lg:pb-6 lg:pe-14">
          <div className="my-auto">
            {metaParts.length > 0 && (
              <p className="font-display text-caption font-medium text-brass">
                {metaParts.join(" · ")}
              </p>
            )}

            <h1 className="type-hero mt-3 max-w-[19ch] text-fg lg:mt-4">
              {headline}
            </h1>

            {sub && (
              <p className="type-body mt-4 max-w-[46ch] text-fg-2">
                {sub}
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3 lg:mt-9">
              <Link href="/works" className="home-cta group">
                <span>
                  {totalWorks > 0 ? `دیدن ${faNum(totalWorks)} نمونه‌کار` : "دیدن نمونه‌کارها"}
                </span>
                <ArrowForwardIcon
                  size={17}
                  className="transition-transform duration-300 group-hover:-translate-x-1"
                />
              </Link>
              <Link href="/works?focus=search" className="home-search-link">
                <SearchIcon size={15} />
                <span>جستجو</span>
              </Link>
            </div>
          </div>

          {/* Quiet bottom hairline quick-index into categories (desktop) */}
          {categories.length > 0 && (
            <nav
              aria-label="دسته‌های کار"
              className="mt-8 hidden flex-wrap items-center gap-x-6 gap-y-2 border-t border-hair pt-5 lg:mt-10 lg:flex"
            >
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={categoryHref(c.slug)}
                  className="group inline-flex items-baseline gap-1.5 font-display text-small text-fg-2 transition-colors hover:text-fg"
                >
                  <span className="u-reveal">{c.title}</span>
                  <span className="text-micro text-brass tabular-nums">{faNum(c.count)}</span>
                </Link>
              ))}
            </nav>
          )}
        </div>
      </div>
    </section>
  );
}
