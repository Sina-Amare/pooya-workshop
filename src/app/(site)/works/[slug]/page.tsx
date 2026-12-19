import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@/components/icons";
import JobSheet from "@/components/site/JobSheet";
import ProjectGallery from "@/components/site/ProjectGallery";
import ProjectGrid from "@/components/site/ProjectGrid";
import ShareButton from "@/components/site/ShareButton";
import { findProject, getContent, projectsInCategory } from "@/lib/content";
import { faNum, joinFa, paragraphs } from "@/lib/fa";
import { categoryHref, projectHref } from "@/lib/routes";
import type { Project, SiteContent } from "@/lib/types";

export const dynamicParams = true;

export async function generateStaticParams() {
  const content = await getContent();
  return content.projects.map((p) => ({ slug: p.slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

/** Text with a closing full stop, for joining sentences. */
function sentence(text: string): string {
  const t = text.trim();
  return /[.!؟?…]$/.test(t) ? t : `${t}.`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const content = await getContent();
  const project = findProject(content, slug);
  if (!project) return { title: "این صفحه پیدا نشد" };

  const { businessName } = content.settings;
  const category = content.categories.find((c) => c.id === project.categoryId);
  // «کمد دیواری، ساخت پویا چوب. درهای ریلی …»
  const lead = joinFa([category?.title, `ساخت ${businessName}`]);
  const about = project.summary?.trim() || paragraphs(project.description)[0] || "";
  const description = about ? `${lead}. ${sentence(about)}` : `${lead}.`;
  const title = `${project.title} | ${businessName}`;
  const cover = project.images[0];

  return {
    // The root template adds « | {businessName}».
    title: project.title,
    description,
    openGraph: {
      type: "article",
      locale: "fa_IR",
      siteName: businessName,
      title,
      description,
      images: cover
        ? [{ url: cover.src, width: cover.width, height: cover.height, alt: cover.alt || project.title }]
        : undefined,
    },
    twitter: {
      card: cover ? "summary_large_image" : "summary",
      title,
      description,
      images: cover ? [cover.src] : undefined,
    },
  };
}

/** Up to 4 more works from the same category, starting after this one. */
function relatedWorks(content: SiteContent, project: Project): Project[] {
  const inCategory = projectsInCategory(content, project.categoryId);
  const at = inCategory.findIndex((p) => p.id === project.id);
  const after = [...inCategory.slice(at + 1), ...inCategory.slice(0, Math.max(at, 0))];
  return after.filter((p) => p.id !== project.id).slice(0, 4);
}

/** When the category has nothing else: other works, featured first. */
function otherWorks(content: SiteContent, project: Project): Project[] {
  const others = content.projects.filter((p) => p.id !== project.id);
  return [...others.filter((p) => p.featured), ...others.filter((p) => !p.featured)].slice(0, 4);
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const content = await getContent();
  const project = findProject(content, slug);
  if (!project) notFound();

  const { projects, categories } = content;
  const category = categories.find((c) => c.id === project.categoryId);

  const index = projects.findIndex((p) => p.id === project.id);
  const prev = index > 0 ? projects[index - 1] : undefined;
  const next = index >= 0 && index < projects.length - 1 ? projects[index + 1] : undefined;

  const sameCategory = category ? relatedWorks(content, project) : [];
  const related = sameCategory.length > 0 ? sameCategory : otherWorks(content, project);

  const story = paragraphs(project.description);
  const linkCls =
    "inline-flex min-h-11 items-center underline decoration-rule-strong decoration-1 underline-offset-[5px] transition-colors hover:text-plaque hover:decoration-plaque";

  return (
    <>
      <article className="container-site pt-2 lg:pt-6">
        <div className="flex items-center justify-between gap-3">
          <nav aria-label="مسیر" className="type-small min-w-0 text-ink-2">
            <ol className="flex flex-wrap items-center gap-x-2">
              <li>
                <Link href="/works" className={linkCls}>
                  نمونه‌کارها
                </Link>
              </li>
              {category && (
                <>
                  <li aria-hidden="true" className="text-rule-strong">
                    /
                  </li>
                  <li>
                    <Link href={categoryHref(category.slug)} className={linkCls}>
                      {category.title}
                    </Link>
                  </li>
                </>
              )}
            </ol>
          </nav>
          <ShareButton />
        </div>

        <div className="mt-3 grid gap-y-8 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr] lg:gap-x-12 xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-x-16">
          <header className="lg:col-start-2 lg:row-start-1">
            <h1 className="type-h1 lg:text-[2.75rem]">{project.title}</h1>
            {project.summary && <p className="type-lead mt-3 text-ink-2">{project.summary}</p>}
          </header>

          <div className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1">
            <ProjectGallery images={project.images} title={project.title} />
          </div>

          <div className="lg:sticky lg:top-24 lg:col-start-2 lg:row-start-2 lg:self-start">
            {story.length > 0 && (
              <section aria-labelledby="story-heading">
                <h2 id="story-heading" className="type-h2">
                  شرح کار
                </h2>
                <div className="mt-3 space-y-4">
                  {story.map((p, i) => (
                    <p key={i} className="type-body whitespace-pre-line text-ink">
                      {p}
                    </p>
                  ))}
                </div>
              </section>
            )}
            <JobSheet
              title="مشخصات کار"
              className={story.length > 0 ? "mt-8" : ""}
              rows={[
                {
                  label: "دسته",
                  value: category ? (
                    <Link
                      href={categoryHref(category.slug)}
                      className="-my-2.5 inline-flex min-h-11 items-center underline decoration-rule-strong decoration-1 underline-offset-[5px] hover:text-plaque hover:decoration-plaque"
                    >
                      {category.title}
                    </Link>
                  ) : null,
                },
                { label: "متریال", value: joinFa(project.materials ?? []) },
                { label: "محل اجرا", value: project.location?.trim() },
                { label: "سال", value: project.year?.trim() ? faNum(project.year.trim()) : null },
              ]}
            />
          </div>
        </div>
      </article>

      {(prev || next) && (
        <nav aria-label="کار قبلی و کار بعدی" className="container-site pt-12 lg:pt-16">
          <div className="grid grid-cols-2 border-y-2 border-ink">
            {prev ? (
              <Link
                href={projectHref(prev.slug)}
                className="group flex min-h-16 flex-col justify-center py-3 pe-3"
                rel="prev"
              >
                <span className="type-small flex items-center gap-1.5 text-ink-2">
                  <ArrowLeftIcon size={16} className="rotate-180" />
                  کار قبلی
                </span>
                <span className="type-caption mt-0.5 line-clamp-2 text-ink decoration-plaque decoration-2 underline-offset-[5px] group-hover:underline">
                  {prev.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                href={projectHref(next.slug)}
                className="group flex min-h-16 flex-col items-end justify-center border-s border-rule py-3 ps-3 text-end"
                rel="next"
              >
                <span className="type-small flex items-center gap-1.5 text-ink-2">
                  کار بعدی
                  <ArrowLeftIcon size={16} />
                </span>
                <span className="type-caption mt-0.5 line-clamp-2 text-ink decoration-plaque decoration-2 underline-offset-[5px] group-hover:underline">
                  {next.title}
                </span>
              </Link>
            ) : (
              <span className="border-s border-rule" />
            )}
          </div>
        </nav>
      )}

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="container-site pt-12 lg:pt-20">
          <h2 id="related-heading" className="type-h2">
            {sameCategory.length > 0 && category ? `نمونه‌های دیگر ${category.title}` : "کارهای دیگر"}
          </h2>
          <ProjectGrid
            projects={related}
            categories={categories}
            // 4 cards: 2×2 on phones, one row from 1024px; the 3-column tablet grid shows 3 (no orphan).
            className={`mt-5 lg:mt-8 ${related.length === 4 ? "sm:[&>li:nth-child(4)]:hidden lg:[&>li:nth-child(4)]:block" : ""}`}
          />
          <p className="mt-6">
            <Link
              href={sameCategory.length > 0 && category ? categoryHref(category.slug) : "/works"}
              className="link inline-flex min-h-11 items-center gap-1.5"
            >
              {sameCategory.length > 0 ? "همه کارهای این دسته" : "همه نمونه‌کارها"}
              <ArrowLeftIcon size={16} />
            </Link>
          </p>
        </section>
      )}

      <div className="pb-16 lg:pb-24" />
    </>
  );
}
