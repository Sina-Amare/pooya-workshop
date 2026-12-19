import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import ProjectCard, { WorkIndex } from "@/components/site/ProjectCard";
import ProjectGallery from "@/components/site/ProjectGallery";
import SectionHead from "@/components/site/SectionHead";
import ShareButton from "@/components/site/ShareButton";
import ArrowLink from "@/components/site/ArrowLink";
import { ArrowBackIcon, ArrowForwardIcon } from "@/components/site/SiteIcons";
import SmartImage from "@/components/site/SmartImage";
import StickyColumn from "@/components/site/StickyColumn";
import { catalogueLabel, catalogueNumber, catalogueTotal } from "@/lib/catalogue";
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

/** Text with a closing full stop, for joining sentences. */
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
  // «کمد دیواری، ساخت کارگاه پویا. درهای ریلی …»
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

/** Up to 3 more works from the same category, starting after this one. */
function relatedWorks(content: SiteContent, project: Project): Project[] {
  const inCategory = projectsInCategory(content, project.categoryId);
  const at = inCategory.findIndex((p) => p.id === project.id);
  const after = [...inCategory.slice(at + 1), ...inCategory.slice(0, Math.max(at, 0))];
  return after.filter((p) => p.id !== project.id).slice(0, 3);
}

/** When the category has nothing else: other works, featured first. */
function otherWorks(content: SiteContent, project: Project): Project[] {
  const others = content.projects.filter((p) => p.id !== project.id);
  return [...others.filter((p) => p.featured), ...others.filter((p) => !p.featured)].slice(0, 3);
}

/** «→ کار قبلی» / «کار بعدی ←» with a 4:5 thumb, the catalogue number and the title (spec §5.13). */
function NeighbourLink({ project, n, rel }: { project: Project; n: number; rel: "prev" | "next" }) {
  const cover = project.images[0];
  return (
    <Link
      href={projectHref(project.slug)}
      rel={rel}
      className={`grid grid-cols-[4.5rem_minmax(0,1fr)] grid-rows-[1fr_auto_auto_1fr] items-center gap-x-6 py-6 [grid-template-areas:'thumb_.''thumb_label''thumb_title''thumb_..'] md:grid-cols-[6rem_minmax(0,1fr)] md:py-8 ${
        rel === "next" ? "border-t border-hair md:border-t-0 md:border-s md:ps-8" : "md:pe-8"
      }`}
    >
      <span className="media aspect-[4/5] [grid-area:thumb]">
        {cover && <SmartImage image={cover} fill sizes="(min-width: 768px) 96px, 72px" frame={4 / 5} alt="" />}
      </span>
      <span className="inline-flex items-center gap-2 text-caption leading-[1.7] text-fg-3 [grid-area:label]">
        {rel === "prev" ? (
          <>
            <ArrowBackIcon size={16} />
            کار قبلی
          </>
        ) : (
          <>
            کار بعدی
            <ArrowForwardIcon size={16} />
          </>
        )}
      </span>
      <span className="type-card mt-1 text-fg [grid-area:title] md:type-title">
        {n > 0 && <WorkIndex n={n} />}
        <span className="u-reveal">{project.title}</span>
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

  // The catalogue: one stable number per work (its place in the admin's order).
  const number = catalogueNumber(content, project.id);
  const total = catalogueTotal(content);

  // Previous / next wrap around at the ends of the list.
  const index = projects.findIndex((p) => p.id === project.id);
  const count = projects.length;
  const prev = count > 1 ? projects[(index - 1 + count) % count] : undefined;
  const next = count > 1 ? projects[(index + 1) % count] : undefined;

  const sameCategory = category ? relatedWorks(content, project) : [];
  const related = sameCategory.length > 0 ? sameCategory : otherWorks(content, project);
  const relatedTitle =
    sameCategory.length > 0 && category ? `نمونه‌های دیگر ${category.title}` : "چند کار دیگر";
  const relatedLink =
    sameCategory.length > 0 && category
      ? { href: categoryHref(category.slug), label: "همه‌ی کارهای این دسته" }
      : { href: "/works", label: "همه‌ی نمونه‌کارها" };

  const story = paragraphs(project.description);
  const materials = project.materials?.filter(Boolean) ?? [];
  const place = project.location?.trim();
  const year = project.year?.trim();

  return (
    <>
      {/* Phones: head → photos → text (the info column is display:contents and
          its parts take order 1 and 3). From lg: a sticky info column on the
          right (cols 1–4) and the photos in cols 6–12. */}
      <div className="page-wrap grid grid-cols-1 lg:grid-cols-12 lg:items-start lg:gap-x-gap lg:pt-8">
        <StickyColumn className="contents lg:sticky lg:top-8 lg:col-span-4 lg:col-start-1 lg:row-start-1 lg:block">
          <header className="order-1 pt-8 lg:pt-0">
            <Breadcrumbs
              items={[
                { label: "صفحه‌ی اول", href: "/" },
                { label: "نمونه‌کارها", href: "/works" },
                ...(category ? [{ label: category.title, href: categoryHref(category.slug) }] : []),
              ]}
            />
            <h1 className="type-display mt-2 text-fg">{project.title}</h1>
            {number > 0 && (
              <p className="mt-3 flex items-baseline gap-2 text-caption leading-[1.7] text-fg-3">
                <span>شماره</span>
                <span className="idx">{catalogueLabel(number)}</span>
                <span>از {faNum(total)}</span>
              </p>
            )}
          </header>

          <div className="order-3 mt-12">
            {project.summary && <p className="type-lead text-fg">{project.summary}</p>}

            {story.length > 0 && (
              <section aria-labelledby="story-heading" className={project.summary ? "mt-12" : ""}>
                <h2 id="story-heading" className="mb-3 text-caption leading-[1.7] font-normal text-fg-3">
                  شرح کار
                </h2>
                <div className="max-w-[48ch] space-y-4">
                  {story.map((p, i) => (
                    <p key={i} className="type-body whitespace-pre-line text-fg-2">
                      {p}
                    </p>
                  ))}
                </div>
              </section>
            )}

            <section aria-labelledby="specs-heading" className="mt-12">
              <h2 id="specs-heading" className="mb-3 text-caption leading-[1.7] font-normal text-fg-3">
                مشخصات کار
              </h2>
              <dl className="border-t border-hair">
                {category && (
                  <div className="grid grid-cols-[6rem_minmax(0,1fr)] items-baseline gap-4 border-b border-hair py-4">
                    <dt className="text-caption leading-[1.7] text-fg-3">دسته</dt>
                    <dd className="text-ui leading-[1.7] text-fg">
                      <Link href={categoryHref(category.slug)} className="link hit inline-block">
                        {category.title}
                      </Link>
                    </dd>
                  </div>
                )}
                {materials.length > 0 && (
                  <div className="grid grid-cols-[6rem_minmax(0,1fr)] items-baseline gap-4 border-b border-hair py-4">
                    <dt className="text-caption leading-[1.7] text-fg-3">متریال</dt>
                    <dd className="text-ui leading-[1.7] text-fg">
                      <ul className="space-y-1">
                        {materials.map((m, i) => (
                          <li key={`${m}-${i}`}>{m}</li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                )}
                {place && (
                  <div className="grid grid-cols-[6rem_minmax(0,1fr)] items-baseline gap-4 border-b border-hair py-4">
                    <dt className="text-caption leading-[1.7] text-fg-3">محل اجرا</dt>
                    <dd className="text-ui leading-[1.7] text-fg">{place}</dd>
                  </div>
                )}
                {year && (
                  <div className="grid grid-cols-[6rem_minmax(0,1fr)] items-baseline gap-4 border-b border-hair py-4">
                    <dt className="text-caption leading-[1.7] text-fg-3">سال</dt>
                    <dd className="text-ui leading-[1.7] text-fg">{faNum(year)}</dd>
                  </div>
                )}
              </dl>
            </section>

            <div className="mt-8">
              <ShareButton />
            </div>
          </div>
        </StickyColumn>

        <div className="order-2 mt-8 min-w-0 lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:mt-0">
          <ProjectGallery images={project.images} title={project.title} />
        </div>
      </div>

      {prev && next && (
        <div className="page-wrap">
          <nav
            aria-label="کار قبلی و بعدی"
            className="mt-section grid border-y border-hair md:grid-cols-2"
          >
            <NeighbourLink project={prev} n={catalogueNumber(content, prev.id)} rel="prev" />
            <NeighbourLink project={next} n={catalogueNumber(content, next.id)} rel="next" />
          </nav>
        </div>
      )}

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="page-wrap pt-section">
          <SectionHead
            title={relatedTitle}
            id="related-heading"
            size="title"
            className="mb-8"
            link={relatedLink}
          />
          {/* Phones: a sideways rail of 4:5 plates (the next one peeks in);
              from md: three columns, starting from the right. */}
          <div className="scrollbar-none relative -mx-margin grid snap-x snap-mandatory auto-cols-[72%] grid-flow-col gap-gap overflow-x-auto scroll-px-margin px-margin md:mx-0 md:grid-flow-row md:grid-cols-3 md:gap-x-12 md:overflow-visible md:px-0">
            {related.map((p) => (
              <ProjectCard
                key={p.id}
                project={p}
                index={catalogueNumber(content, p.id)}
                category={categoryOf.get(p.categoryId)}
                meta="catalogue"
                frame="portrait"
                sizes="(min-width: 768px) 30vw, 72vw"
                className="snap-start"
              />
            ))}
          </div>
          <ArrowLink href={relatedLink.href} className="mt-6 md:hidden">
            {relatedLink.label}
          </ArrowLink>
        </section>
      )}
    </>
  );
}
