import Link from "next/link";
import SmartImage from "@/components/site/SmartImage";
import SearchButton from "@/components/site/home/SearchButton";
import { ArrowForwardIcon } from "@/components/site/SiteIcons";
import { faNum } from "@/lib/fa";
import type { SiteSettings } from "@/lib/types";

interface Props {
  settings: SiteSettings;
  works: number;
  categories: number;
}

/**
 * The catalogue's cover: who made the works. His portrait in an arched
 * niche, his name, his own words (heroTitle / heroSubtitle), the quiet facts
 * and the two ways in: the works, and the search.
 */
export default function Cover({ settings, works, categories }: Props) {
  const name = settings.ownerName?.trim() || settings.businessName;
  const years = settings.experienceYears?.trim();
  const facts = [years && `${faNum(years)} سال سابقه`, settings.serviceArea?.trim()].filter(
    (s): s is string => Boolean(s),
  );
  const portrait = settings.portrait;
  const edition =
    works > 0 ? `${faNum(works)} کار${categories > 1 ? ` در ${faNum(categories)} دسته` : ""}` : "";

  return (
    <section aria-labelledby="cover-title" className="page-wrap pt-[calc(var(--spacing-header)+0.25rem)] lg:pt-6">
      <div className="cover relative border-t border-hair">
        {/* The cover's top line: what this is, and how many works it holds. */}
        <p className="flex items-center justify-between gap-4 border-b border-hair py-2.5 text-caption text-fg-3">
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-brass" />
            کاتالوگ کارها
          </span>
          {edition && <span className="text-fg-2">{edition}</span>}
        </p>

        <div className="grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-x-4 gap-y-6 pt-5 pb-6 lg:grid-cols-12 lg:gap-x-gap lg:gap-y-8 lg:pt-10 lg:pb-12">
          {portrait && (
            <figure className="row-start-1 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:self-stretch lg:justify-self-center">
              <div className="cover-arch media aspect-[4/5] w-full lg:h-[min(62svh,40rem)] lg:w-auto">
                <SmartImage
                  image={portrait}
                  fill
                  priority
                  sizes="(min-width: 1024px) 34vw, 52vw"
                  frame={4 / 5}
                  className="[object-position:50%_20%]"
                />
              </div>
              {portrait.alt && (
                <figcaption className="mt-2 hidden max-w-[34ch] text-caption leading-[1.7] text-fg-3 lg:block">
                  {portrait.alt}
                </figcaption>
              )}
            </figure>
          )}

          {/* Name and facts: beside the portrait on phones, above the words at lg. */}
          <div
            className={`flex flex-col justify-end lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:flex-row lg:items-end lg:justify-start lg:gap-8 ${
              portrait ? "row-start-1" : "col-span-2"
            }`}
          >
            <p className="font-display text-[clamp(4rem,2.6rem+6vw,8rem)] leading-[0.95] text-fg">{name}</p>
            {facts.length > 0 && (
              <ul className="mt-3 border-t border-hair pt-3 text-small leading-[1.9] text-fg-2 lg:mt-0 lg:mb-3 lg:border-t-0 lg:border-s lg:ps-6 lg:pt-0">
                {facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="col-span-2 lg:col-span-7 lg:col-start-1 lg:row-start-2 lg:self-end">
            <h1
              id="cover-title"
              className="font-display text-[clamp(2rem,1.45rem+2.4vw,3.6rem)] leading-[1.3] text-balance text-fg lg:max-w-[18ch]"
            >
              {settings.heroTitle}
            </h1>
            {settings.heroSubtitle && (
              <p className="mt-3 max-w-[44ch] text-[0.9375rem] leading-[1.95] text-fg-2 lg:mt-5 lg:text-[1.0625rem]">
                {settings.heroSubtitle}
              </p>
            )}
            <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-2 lg:mt-9">
              <Link href="/works" className="home-cta group">
                دیدن نمونه‌کارها
                <ArrowForwardIcon size={20} className="transition-transform duration-300 group-hover:-translate-x-1" />
              </Link>
              <SearchButton className="home-search-link">جستجو در کارها</SearchButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
