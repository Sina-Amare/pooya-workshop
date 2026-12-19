import ArrowLink from "@/components/site/ArrowLink";
import Plate from "@/components/site/editorial/Plate";
import SectionHead from "@/components/site/SectionHead";
import { catalogueNumber } from "@/lib/catalogue";
import { suggestedWorks } from "@/lib/home-selection";
import type { Category, Project } from "@/lib/types";

interface Props {
  projects: Project[];
  categories: Category[];
}

/**
 * The 404 content in the atelier language: a big quiet «۴۰۴», the plain line
 * «صفحه پیدا نشد», the way back, then up to 4 works as catalogue
 * plates (featured first, one per category) so a lost visitor still sees work.
 * Used by app/not-found.tsx (unknown URLs) and (site)/not-found.tsx (notFound()).
 */
export default function NotFoundView({ projects, categories }: Props) {
  const picks = suggestedWorks({ projects, categories }, 4);
  const catById = new Map(categories.map((c) => [c.id, c]));
  return (
    <div className="page-wrap pt-8 lg:pt-12">
      <div className="page-grid gap-y-6 lg:items-end">
        <p
          aria-hidden="true"
          className="col-span-full font-display text-[clamp(8rem,4.6rem+14vw,17rem)] leading-[0.9] font-medium text-hair-strong lg:col-span-5"
        >
          ۴۰۴
        </p>
        <div className="col-span-full lg:col-span-6 lg:col-start-7 lg:pb-6">
          <h1 className="type-display text-fg">صفحه پیدا نشد</h1>
          <p className="type-body mt-4 text-fg-2">شاید آدرس اشتباه است، یا این صفحه را از سایت برداشته‌ام.</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-10 gap-y-2">
            <ArrowLink href="/works">نمونه‌کارها</ArrowLink>
            <ArrowLink href="/">صفحه‌ی اول</ArrowLink>
          </div>
        </div>
      </div>

      {picks.length > 0 && (
        <section aria-labelledby="picks-heading" className="mt-24 border-t border-hair pt-12 lg:mt-32 lg:pt-16">
          <SectionHead title="شاید دنبال یکی از این کارها بودید" id="picks-heading" size="title" />
          <div className="page-grid gap-y-12">
            {picks.map((p, i) => (
              <Plate
                key={p.id}
                project={p}
                number={catalogueNumber(projects, p.id)}
                category={catById.get(p.categoryId)}
                frame="portrait"
                titleSize="compact"
                sizes="(min-width: 1024px) 22vw, 50vw"
                className={`col-span-3 ${i % 2 === 1 ? "max-lg:mt-16" : ""} lg:col-span-3`}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
