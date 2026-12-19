import type { Metadata } from "next";
import Link from "next/link";
import JobSheet from "@/components/site/JobSheet";
import PhotoBox from "@/components/site/PhotoBox";
import { getContent } from "@/lib/content";
import { faNum, paragraphs } from "@/lib/fa";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getContent();
  const tagline = settings.tagline.trim().replace(/[.،؛]+$/, "");
  return {
    title: "درباره من",
    description: tagline
      ? `آشنایی با ${settings.ownerName} و کارگاه ${settings.businessName}، ${tagline}.`
      : `آشنایی با ${settings.ownerName} و کارگاه ${settings.businessName}.`,
  };
}

export default async function AboutPage() {
  const { settings, projects, categories } = await getContent();
  const intro = settings.aboutIntro.trim();
  const body = paragraphs(settings.aboutBody);
  const portrait = settings.portrait;
  const years = settings.experienceYears?.trim();
  const usedCategories = categories.filter((c) => projects.some((p) => p.categoryId === c.id));

  return (
    <div className="container-site pt-4 pb-16 lg:pt-12 lg:pb-24">
      <div
        className={
          portrait
            ? "grid gap-y-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-x-16 xl:grid-cols-[minmax(0,1fr)_26rem]"
            : ""
        }
      >
        {portrait && (
          <div className="-mx-4 sm:mx-0 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:self-start">
            <PhotoBox
              image={portrait}
              priority
              sizes="(min-width: 1280px) 416px, (min-width: 1024px) 352px, 100vw"
              maxHLg="calc(100vh - 8rem)"
              className="sm:rounded-img"
              imgClassName="[object-position:50%_22%]"
            />
          </div>
        )}

        <div className="max-w-[40rem] lg:col-start-1 lg:row-start-1">
          <h1 className="type-h1">درباره من</h1>
          {intro && <p className="type-lead mt-4 text-ink">{intro}</p>}
          {body.length > 0 && (
            <div className="mt-4 space-y-4">
              {body.map((p, i) => (
                <p key={i} className="type-body whitespace-pre-line text-ink-2">
                  {p}
                </p>
              ))}
            </div>
          )}

          <JobSheet
            className="mt-8"
            rows={[
              { label: "سابقه", value: years ? `${faNum(years)} سال` : null },
              { label: "محدوده کار", value: settings.serviceArea?.trim() },
              { label: "کارگاه", value: settings.address?.trim() },
              {
                label: "نمونه‌کارها",
                value:
                  projects.length > 0 ? (
                    <Link
                      href="/works"
                      className="-my-2.5 inline-flex min-h-11 items-center tabular-nums underline decoration-rule-strong decoration-1 underline-offset-[5px] hover:text-plaque hover:decoration-plaque"
                    >
                      {usedCategories.length > 1
                        ? `${faNum(projects.length)} کار در ${faNum(usedCategories.length)} دسته`
                        : `${faNum(projects.length)} کار`}
                    </Link>
                  ) : null,
              },
            ]}
          />

          {projects.length > 0 && (
            <Link href="/works" className="btn btn-outline mt-8 w-full sm:w-auto">
              دیدن نمونه‌کارها
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
