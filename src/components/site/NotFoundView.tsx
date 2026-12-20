import Link from "next/link";
import ProjectCard from "@/components/site/ProjectCard";
import { ArrowForwardIcon } from "@/components/site/SiteIcons";
import { suggestedWorks } from "@/lib/home-selection";
import type { Category, Project } from "@/lib/types";

interface Props {
  projects: Project[];
  categories: Category[];
}

export default function NotFoundView({ projects, categories }: Props) {
  const picks = suggestedWorks({ projects, categories }, 4);
  const catById = new Map(categories.map((c) => [c.id, c]));
  return (
    <div className="page-wrap pt-10 pb-16 lg:pt-16 lg:pb-24">
      <div className="max-w-2xl pb-10">
        <p aria-hidden="true" className="font-display text-6xl font-light text-brass/55 lg:text-8xl">
          ۴۰۴
        </p>
        <h1 className="type-display mt-3 text-fg">صفحه پیدا نشد</h1>
        <p className="type-body mt-3 max-w-[44ch] text-fg-2">
          شاید آدرس اشتباه است، یا این صفحه را از سایت برداشته‌ام.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href="/works" className="home-cta group">
            <span>دیدن نمونه‌کارها</span>
            <ArrowForwardIcon size={16} className="transition-transform group-hover:-translate-x-1" />
          </Link>
          <Link href="/" className="btn">
            صفحه‌ی اول
          </Link>
        </div>
      </div>

      {picks.length > 0 && (
        <section aria-labelledby="picks-heading" className="border-t border-hair pt-12 lg:pt-16">
          <h2 id="picks-heading" className="type-title mb-7 text-fg">
            چند نمونه‌ی دیگر
          </h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 lg:grid-cols-4 lg:gap-x-6">
            {picks.map((p) => (
              <ProjectCard
                key={p.id}
                project={p}
                category={catById.get(p.categoryId)}
                meta="materials"
                frame="portrait"
                size="compact"
                sizes="(min-width: 1024px) 22vw, 48vw"
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
