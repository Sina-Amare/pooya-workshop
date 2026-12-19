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
  const image = projects.find((p) => p.featured)?.images[0] ?? projects[0]?.images[0];
  return {
    title: "نمونه‌کارها",
    description,
    openGraph: {
      type: "website",
      locale: "fa_IR",
      siteName: settings.businessName,
      title: `نمونه‌کارها | ${settings.businessName}`,
      description,
      ...(image
        ? {
            images: [
              { url: image.src, width: image.width, height: image.height, alt: image.alt ?? "" },
            ],
          }
        : {}),
    },
  };
}

export default async function WorksPage() {
  const { categories, projects } = await getContent();
  const used = categories.filter((c) => projects.some((p) => p.categoryId === c.id)).length;

  return (
    <>
      <div className="container-site pt-5 pb-4 sm:pt-8 lg:pt-12 lg:pb-6">
        <h1 className="type-h1">نمونه‌کارها</h1>
        {projects.length > 0 && (
          <p className="type-body mt-2 max-w-[40rem] text-ink-2 lg:mt-3">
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
        <p className="container-site type-lead pt-4 pb-16 text-ink-2">هنوز کاری نگذاشته‌ام.</p>
      )}
    </>
  );
}
