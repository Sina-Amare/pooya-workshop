import type { Metadata } from "next";
import WorksExplorer from "@/components/site/WorksExplorer";
import { getContent } from "@/lib/content";
import { faNum } from "@/lib/fa";

/** «الف، ب، پ و ت» */
function listFa(items: string[]): string {
  if (items.length < 2) return items.join("");
  return `${items.slice(0, -1).join("، ")} و ${items[items.length - 1]}`;
}

export async function generateMetadata(): Promise<Metadata> {
  const { settings, categories, projects } = await getContent();
  const titles = categories
    .filter((c) => projects.some((p) => p.categoryId === c.id))
    .map((c) => c.title);
  const description = titles.length
    ? `عکس نمونه‌کارهای ${settings.businessName}: ${listFa(titles)}؛ با شرح و متریال هر کار.`
    : `عکس نمونه‌کارهای ${settings.businessName}؛ با شرح و متریال هر کار.`;
  // og:title/description follow these; the link-preview picture comes from the root layout.
  return { title: "نمونه‌کارها", description };
}

/**
 * «نمونه‌کارها» (spec §8.2): the big page title and its lead, then the
 * explorer (sticky category filter, «عکس‌ها | فهرست» view switch, the
 * chapters of plates or the catalogue index).
 */
export default async function WorksPage() {
  const { categories, projects } = await getContent();
  const used = categories.filter((c) => projects.some((p) => p.categoryId === c.id)).length;

  return (
    <>
      <div className="page-wrap pt-8 lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-gap lg:pt-12">
        <h1 className="type-display-xl text-fg lg:col-span-7">نمونه‌کارها</h1>
        {projects.length > 0 && (
          <p className="type-body mt-4 max-w-[40ch] text-fg-2 lg:col-span-4 lg:col-start-9 lg:mt-0 lg:mb-4">
            {used > 1
              ? `${faNum(projects.length)} کار در ${faNum(used)} دسته. `
              : `${faNum(projects.length)} کار. `}
            روی هر عکس بزنید تا شرح و متریالش را ببینید.
          </p>
        )}
      </div>
      {projects.length > 0 ? (
        <WorksExplorer projects={projects} categories={categories} />
      ) : (
        <p className="page-wrap type-lead pt-12 text-fg-2">هنوز کاری نگذاشته‌ام.</p>
      )}
    </>
  );
}
