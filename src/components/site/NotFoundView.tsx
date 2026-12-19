import Link from "next/link";
import ProjectGrid from "@/components/site/ProjectGrid";
import type { Category, Project } from "@/lib/types";

interface Props {
  projects: Project[];
  categories: Category[];
}

/**
 * The 404 content: a Tehran house plaque «پلاک ۴۰۴», a plain line, the way
 * back, then up to 4 works (featured first) so a lost visitor still sees work.
 * Used by app/not-found.tsx (unknown URLs) and (site)/not-found.tsx (notFound()).
 */
export default function NotFoundView({ projects, categories }: Props) {
  const picks = [...projects.filter((p) => p.featured), ...projects.filter((p) => !p.featured)].slice(
    0,
    4,
  );
  return (
    <div className="container-site pt-10 pb-16 lg:pt-16 lg:pb-24">
      <div className="flex flex-col items-center text-center">
        {/* A Tehran house plaque reading «پلاک ۴۰۴» (decorative). */}
        <div
          aria-hidden="true"
          className="plaque-plate grid h-[150px] w-[220px] place-items-center rounded-[14px] [--ring-at:6px] [--ring-w:3px] lg:h-[210px] lg:w-[320px]"
        >
          <div className="flex flex-col items-center">
            <span className="text-[15px] leading-6 font-semibold lg:text-[17px]">پلاک</span>
            <span className="sign mt-1 text-[84px] leading-[0.9] lg:text-[120px]">۴۰۴</span>
          </div>
        </div>
        <h1 className="type-h1 mt-8 lg:mt-10">این کوچه پلاک ۴۰۴ ندارد.</h1>
        <p className="type-lead mt-3 text-ink-2">شاید نشانی عوض شده باشد.</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <Link href="/works" className="btn btn-ink">
            نمونه‌کارها
          </Link>
          <Link href="/" className="link inline-flex min-h-11 items-center">
            صفحه اول
          </Link>
        </div>
      </div>

      {picks.length > 0 && (
        <section aria-labelledby="picks-heading" className="pt-14 lg:pt-20">
          <h2 id="picks-heading" className="type-h2">
            شاید دنبال این‌ها بودید
          </h2>
          <ProjectGrid
            projects={picks}
            categories={categories}
            priorityCount={2}
            // 4 cards: 2×2 on phones, one row from 1024px; the 3-column tablet grid shows 3 (no orphan).
            className={`mt-5 lg:mt-8 ${picks.length === 4 ? "sm:[&>li:nth-child(4)]:hidden lg:[&>li:nth-child(4)]:block" : ""}`}
          />
        </section>
      )}
    </div>
  );
}
