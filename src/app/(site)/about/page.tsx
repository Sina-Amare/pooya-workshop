import type { Metadata } from "next";
import Link from "next/link";
import ArrowLink from "@/components/site/ArrowLink";
import { FactRow } from "@/components/site/ContactLinks";
import SmartImage from "@/components/site/SmartImage";
import { plateRatio, plateVars } from "@/lib/catalogue";
import { getContent } from "@/lib/content";
import { faNum, paragraphs } from "@/lib/fa";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getContent();
  const tagline = settings.tagline.trim().replace(/[.،؛]+$/, "");
  return {
    title: "درباره من",
    description: tagline
      ? `آشنایی با ${settings.ownerName} و کارگاه ${settings.businessName}؛ ${tagline}.`
      : `آشنایی با ${settings.ownerName} و کارگاه ${settings.businessName}.`,
  };
}

/**
 * «درباره من»: the portrait big, the about texts (a Markazi lead, then
 * Vazirmatn body), a few plain facts and the way to the works. Phones: title,
 * the portrait full-bleed, the text. Desktop: text on the right, the portrait
 * on the left, staying in view while the text scrolls.
 */
export default async function AboutPage() {
  const { settings, projects, categories } = await getContent();
  const intro = settings.aboutIntro.trim();
  const body = paragraphs(settings.aboutBody);
  const portrait = settings.portrait;
  const years = settings.experienceYears?.trim();
  const usedCategories = categories.filter((c) => projects.some((p) => p.categoryId === c.id));

  const facts = [
    { label: "سابقه", value: years ? `${faNum(years)} سال` : null },
    { label: "محدوده کار", value: settings.serviceArea?.trim() },
    { label: "کارگاه", value: settings.address?.trim() },
    {
      label: "نمونه‌کارها",
      value:
        projects.length > 0 ? (
          <Link href="/works" className="link hit inline-block">
            {usedCategories.length > 1
              ? `${faNum(projects.length)} کار در ${faNum(usedCategories.length)} دسته`
              : `${faNum(projects.length)} کار`}
          </Link>
        ) : null,
    },
  ].filter((f) => Boolean(f.value));

  return (
    <div className="page-wrap pt-8 lg:pt-12">
      <div className="page-grid gap-y-10 lg:gap-y-0">
        <h1 className="type-display-xl col-span-full text-fg lg:col-span-6 lg:col-start-1 lg:row-start-1">
          درباره من
        </h1>

        {portrait && (
          <div className="col-span-full -mx-margin sm:mx-0 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:self-stretch">
            <div className="lg:sticky lg:top-8">
              <div
                className="media aspect-(--plate) max-h-[88svh] sm:max-w-(--max-w) lg:w-[min(100%,calc(88svh*var(--plate)),var(--max-w))]"
                style={plateVars(portrait)}
              >
                <SmartImage
                  image={portrait}
                  fill
                  priority
                  sizes="(min-width: 1024px) 40vw, (min-width: 640px) 90vw, 100vw"
                  frame={plateRatio(portrait)}
                  className="[object-position:50%_22%]"
                />
              </div>
            </div>
          </div>
        )}

        <div className="col-span-full lg:col-span-6 lg:col-start-1 lg:row-start-2 lg:pt-12">
          {intro && <p className="type-lead max-w-[30ch] text-fg">{intro}</p>}
          {body.map((p, i) => (
            <p key={i} className="type-body mt-6 max-w-[46ch] whitespace-pre-line text-fg-2">
              {p}
            </p>
          ))}

          {facts.length > 0 && (
            <dl className="mt-12 border-t border-hair lg:mt-16">
              {facts.map((f) => (
                <FactRow key={f.label} label={f.label}>
                  {f.value}
                </FactRow>
              ))}
            </dl>
          )}

          {projects.length > 0 && (
            <div className="mt-12 lg:mt-16">
              <ArrowLink href="/works" size="title">
                دیدن نمونه‌کارها
              </ArrowLink>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
