import type { Metadata } from "next";
import Link from "next/link";
import { FactRow } from "@/components/site/ContactLinks";
import { ArrowForwardIcon } from "@/components/site/SiteIcons";
import SmartImage from "@/components/site/SmartImage";
import { plateRatio, plateVars } from "@/lib/catalogue";
import { getContent } from "@/lib/content";
import { faNum, formatExperience, paragraphs } from "@/lib/fa";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getContent();
  const tagline = settings.tagline.trim().replace(/[.،؛]+$/, "");
  return {
    title: "درباره‌ی من",
    description: tagline
      ? `درباره‌ی ${settings.businessName}؛ ${tagline}.`
      : `درباره‌ی ${settings.businessName}؛ جایی که کابینت و کارهای چوبی سفارشی می‌سازم.`,
  };
}

export default async function AboutPage() {
  const { settings, projects, categories } = await getContent();
  const intro = settings.aboutIntro.trim();
  const body = paragraphs(settings.aboutBody);
  const portrait = settings.portrait;
  const years = settings.experienceYears?.trim();
  const usedCategories = categories.filter((c) => projects.some((p) => p.categoryId === c.id));

  const facts = [
    { label: "سابقه", value: years ? formatExperience(years) : null },
    { label: "محدوده‌ی کار", value: settings.serviceArea?.trim() },
    { label: "کارگاه", value: settings.address?.trim() },
    {
      label: "نمونه‌کارها",
      value:
        projects.length > 0 ? (
          <Link href="/works" className="link hit inline-block">
            {usedCategories.length > 1
              ? `${faNum(projects.length)} نمونه در ${faNum(usedCategories.length)} دسته`
              : `${faNum(projects.length)} نمونه`}
          </Link>
        ) : null,
    },
  ].filter((f) => Boolean(f.value));

  return (
    <div className="page-wrap pt-8 pb-16 lg:pt-14 lg:pb-24">
      <div className="page-grid gap-y-10 lg:gap-y-0">
        <div className="col-span-full lg:col-span-6 lg:col-start-1 lg:row-start-1">
          <p className="font-display text-caption text-brass">{settings.businessName}</p>
          <h1 className="type-display-xl mt-2 text-fg">درباره‌ی من</h1>
        </div>

        {portrait && (
          <div className="col-span-full lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:self-stretch">
            <div className="lg:sticky lg:top-24">
              <div
                className="plate-photo aspect-(--plate) max-h-[76svh] sm:max-w-(--max-w) lg:max-h-[calc(100svh-8rem)] lg:w-[min(100%,calc((100svh-8rem)*var(--plate)),var(--max-w))]"
                style={plateVars(portrait)}
              >
                <SmartImage
                  image={portrait}
                  fill
                  priority
                  sizes="(min-width: 1024px) 40vw, (min-width: 640px) 90vw, 100vw"
                  frame={plateRatio(portrait)}
                  className="[object-position:50%_18%]"
                />
              </div>
            </div>
          </div>
        )}

        <div className="col-span-full lg:col-span-6 lg:col-start-1 lg:row-start-2 lg:pt-8">
          {intro && <p className="type-lead max-w-[36ch] text-fg">{intro}</p>}
          {body.map((p, i) => (
            <p key={i} className="type-body mt-5 max-w-[48ch] whitespace-pre-line text-fg-2">
              {p}
            </p>
          ))}

          {facts.length > 0 && (
            <dl className="mt-10 border-t border-hair lg:mt-12">
              {facts.map((f) => (
                <FactRow key={f.label} label={f.label}>
                  {f.value}
                </FactRow>
              ))}
            </dl>
          )}

          {projects.length > 0 && (
            <div className="mt-10 flex flex-wrap items-center gap-6 lg:mt-12">
              <Link href="/works" className="home-cta group">
                <span>دیدن همه‌ی نمونه‌کارها</span>
                <ArrowForwardIcon size={16} className="transition-transform duration-300 group-hover:-translate-x-1" />
              </Link>
              <Link href="/contact" className="link inline-flex min-h-11 items-center font-display text-small text-fg-2">
                راه‌های تماس
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
