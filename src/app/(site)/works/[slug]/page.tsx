import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArrowLink from "@/components/site/ArrowLink";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import ProjectCard from "@/components/site/ProjectCard";
import ProjectGallery from "@/components/site/ProjectGallery";
import ShareButton from "@/components/site/ShareButton";
import { ArrowBackIcon, ArrowForwardIcon } from "@/components/site/SiteIcons";
import SmartImage from "@/components/site/SmartImage";
import StickyColumn from "@/components/site/StickyColumn";
import { findProject, getContent, projectsInCategory } from "@/lib/content";
import { faNum, joinFa, paragraphs } from "@/lib/fa";
import { categoryHref, projectHref } from "@/lib/routes";
import type { Category, Project, SiteContent } from "@/lib/types";

export const dynamicParams = true;

export async function generateStaticParams() {
  const content = await getContent();
  return content.projects.map((p) => ({ slug: p.slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

function sentence(text: string): string {
  const t = text.trim();
  return /[.!؟?…]$/.test(t) ? t : `${t}.`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const content = await getContent();
  const project = findProject(content, slug);
  if (!project) return { title: "صفحه پیدا نشد" };

  const { businessName } = content.settings;
  const category = content.categories.find((c) => c.id === project.categoryId);
  const lead = joinFa([category?.title, `ساخت ${businessName}`]);
  const about = project.summary?.trim() || paragraphs(project.description)[0] || "";
  const description = about ? `${lead}. ${sentence(about)}` : `${lead}.`;
  const title = `${project.title} | ${businessName}`;
  const cover = project.images[0];

  return {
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

function relatedWorks(content: SiteContent, project: Project): Project[] {
  const inCategory = projectsInCategory(content, project.categoryId);
  const at = inCategory.findIndex((p) => p.id === project.id);
  const after = [...inCategory.slice(at + 1), ...inCategory.slice(0, Math.max(at, 0))];
  return after.filter((p) => p.id !== project.id).slice(0, 3);
}

function otherWorks(content: SiteContent, project: Project): Project[] {
  const others = content.projects.filter((p) => p.id !== project.id);
  return [...others.filter((p) => p.featured), ...others.filter((p) => !p.featured)].slice(0, 3);
}

function NeighbourLink({ project, rel }: { project: Project; rel: "prev" | "next" }) {
  const cover = project.images[0];
  return (
    <Link
      href={projectHref(project.slug)}
      rel={rel}
      className={`group flex items-center gap-4 py-6 transition-colors hover:bg-wash-hover/30 ${
        rel === "next" ? "border-t border-hair md:border-t-0 md:border-s md:ps-8" : "md:pe-8"
      }`}
    >
      <span className="plate-photo relative aspect-square w-20 shrink-0 sm:w-22">
        {cover && <SmartImage image={cover} fill sizes="96px" frame={1} alt="" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="inline-flex items-center gap-1.5 font-display text-caption text-brass">
          {rel === "prev" ? (
            <>
              <ArrowBackIcon size={15} />
              نمونه‌ی قبلی
            </>
          ) : (
            <>
              نمونه‌ی بعدی
              <ArrowForwardIcon size={15} />
            </>
          )}
        </span>
        <span className="type-card mt-1 block truncate text-fg">
          <span className="u-reveal">{project.title}</span>
        </span>
      </span>
    </Link>
  );
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const content = await getContent();
  const project = findProject(content, slug);
  if (!project) notFound();

  const { projects, categories } = content;
  const category = categories.find((c) => c.id === project.categoryId);
  const categoryOf = new Map<string, Category>(categories.map((c) => [c.id, c]));

  const index = projects.findIndex((p) => p.id === project.id);
  const count = projects.length;
  const prev = count > 1 ? projects[(index - 1 + count) % count] : undefined;
  const next = count > 1 ? projects[(index + 1) % count] : undefined;

  const sameCategory = category ? relatedWorks(content, project) : [];
  const related = sameCategory.length > 0 ? sameCategory : otherWorks(content, project);
  const relatedTitle =
    sameCategory.length > 0 && category ? `نمونه‌های دیگر ${category.title}` : "چند نمونه‌ی دیگر";
  const relatedLink =
    sameCategory.length > 0 && category
      ? { href: categoryHref(category.slug), label: `همه‌ی نمونه‌های ${category.title}` }
      : { href: "/works", label: "همه‌ی نمونه‌ها" };

  const story = paragraphs(project.description);
  const materials = project.materials?.filter(Boolean) ?? [];
  const place = project.location?.trim();
  const year = project.year?.trim();

  return (
    <div className="page-wrap pt-6 pb-16 lg:pt-10 lg:pb-24">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
        {/* Sticky minimal info column (right in RTL) */}
        <StickyColumn className="contents lg:sticky lg:top-24 lg:order-1 lg:col-span-4 lg:block">
          <header className="order-1">
            <Breadcrumbs
              items={[
                { label: "صفحه‌ی اول", href: "/" },
                { label: "نمونه‌کارها", href: "/works" },
                ...(category ? [{ label: category.title, href: categoryHref(category.slug) }] : []),
              ]}
            />
            {category && <p className="mt-3 font-display text-caption text-brass">{category.title}</p>}
            <h1 className="type-display mt-1 text-fg">{project.title}</h1>
          </header>

          <div className="order-3 lg:mt-5">
            {project.summary && <p className="type-lead text-fg">{project.summary}</p>}

            {story.length > 0 && (
              <div className={`max-w-[46ch] space-y-3 ${project.summary ? "mt-5" : ""}`}>
                {story.map((p, i) => (
                  <p key={i} className="type-small whitespace-pre-line text-fg-2">
                    {p}
                  </p>
                ))}
              </div>
            )}

            <dl className="mt-7 divide-y divide-hair border-y border-hair text-small">
              {category && (
                <div className="grid grid-cols-[5rem_minmax(0,1fr)] items-baseline gap-3 py-3">
                  <dt className="text-caption text-fg-3">دسته</dt>
                  <dd className="font-medium text-fg">
                    <Link href={categoryHref(category.slug)} className="link hit inline-block">
                      {category.title}
                    </Link>
                  </dd>
                </div>
              )}
              {materials.length > 0 && (
                <div className="grid grid-cols-[5rem_minmax(0,1fr)] items-baseline gap-3 py-3">
                  <dt className="text-caption text-fg-3">متریال</dt>
                  <dd className="flex flex-wrap gap-x-2 gap-y-1 text-fg">
                    {materials.map((m, idx) => (
                      <span key={m}>
                        <Link
                          href={`/works?q=${encodeURIComponent(m)}`}
                          className="link hit inline-block"
                        >
                          {m}
                        </Link>
                        {idx < materials.length - 1 && (
                          <span aria-hidden="true" className="ms-2 text-hair-strong">
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                  </dd>
                </div>
              )}
              {place && (
                <div className="grid grid-cols-[5rem_minmax(0,1fr)] items-baseline gap-3 py-3">
                  <dt className="text-caption text-fg-3">محل اجرا</dt>
                  <dd className="text-fg">{place}</dd>
                </div>
              )}
              {year && (
                <div className="grid grid-cols-[5rem_minmax(0,1fr)] items-baseline gap-3 py-3">
                  <dt className="text-caption text-fg-3">سال</dt>
                  <dd className="text-fg tabular-nums">{faNum(year)}</dd>
                </div>
              )}
            </dl>

            <div className="mt-7">
              <ShareButton />
            </div>
          </div>
        </StickyColumn>

        {/* Vivid uncropped gallery stage (left in RTL, zero grey box walls) */}
        <div className="order-2 min-w-0 lg:order-2 lg:col-span-8">
          <ProjectGallery images={project.images} title={project.title} />
        </div>
      </div>

      {/* Hairline prev / next bar */}
      {(prev || next) && (
        <nav
          aria-label="نمونه‌های قبلی و بعدی"
          className="mt-14 grid grid-cols-1 border-y border-hair md:grid-cols-2 lg:mt-20"
        >
          {prev && <NeighbourLink project={prev} rel="prev" />}
          {next && <NeighbourLink project={next} rel="next" />}
        </nav>
      )}

      {/* Related models */}
      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="pt-14 lg:pt-20">
          <div className="mb-7 flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="related-heading" className="type-display text-fg">
              {relatedTitle}
            </h2>
            <ArrowLink href={relatedLink.href}>{relatedLink.label}</ArrowLink>
          </div>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((work) => (
              <ProjectCard
                key={work.id}
                project={work}
                category={categoryOf.get(work.categoryId)}
                meta="materials"
                frame="square"
                size="card"
                sizes="(min-width: 1024px) 31vw, (min-width: 640px) 47vw, 96vw"
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
