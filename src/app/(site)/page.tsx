// Title, description and the link-preview picture come from the root layout.
import type { ReactNode } from "react";
import ArrowLink from "@/components/site/ArrowLink";
import Contents, { type ContentsRow } from "@/components/site/home/Contents";
import Cover from "@/components/site/home/Cover";
import Filmstrip, { type FilmItem } from "@/components/site/home/Filmstrip";
import Brochure, { type BrochurePage } from "@/components/site/home/Brochure";
import Link from "next/link";
import { ArrowForwardIcon } from "@/components/site/SiteIcons";
import { catalogueLabel, catalogueNumber } from "@/lib/catalogue";
import { getContent } from "@/lib/content";
import { faCount, faNum, instagramUrl, phoneHref, siteDescription } from "@/lib/fa";
import { projectHref } from "@/lib/routes";
import { navCategories } from "@/lib/site-nav";
import { siteUrl } from "@/lib/site-url";
import type { Project, SiteContent } from "@/lib/types";

const hasPhoto = (p: Project) => Boolean(p.images[0]);

/** The featured works first (admin order), then the others taking turns by category, so every kind shows. */
function selection(projects: Project[]): Project[] {
  const works = projects.filter(hasPhoto);
  const featured = works.filter((p) => p.featured);
  const queues = new Map<string, Project[]>();
  for (const p of works) {
    if (p.featured) continue;
    const q = queues.get(p.categoryId) ?? [];
    q.push(p);
    queues.set(p.categoryId, q);
  }
  const rest: Project[] = [];
  const lists = [...queues.values()];
  for (let i = 0; lists.some((l) => l.length > i); i++) {
    for (const l of lists) if (l[i]) rest.push(l[i]);
  }
  return [...featured, ...rest];
}

function contentsRows(content: SiteContent): ContentsRow[] {
  const byId = new Map(content.categories.map((c) => [c.id, c]));
  return navCategories(content).map((c) => ({
    ...c,
    description: byId.get(c.id)?.description?.trim() || undefined,
    thumbs: content.projects
      .filter((p) => p.categoryId === c.id && hasPhoto(p))
      .slice(0, 3)
      .map((p) => ({ id: p.id, image: p.images[0] })),
  }));
}

function SectionTitle({
  id,
  children,
  aside,
}: {
  id: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 lg:mb-10">
      <h2 id={id} className="type-display text-fg">
        {children}
      </h2>
      {aside}
    </div>
  );
}

export default async function HomePage() {
  const content = await getContent();
  const { settings, categories, projects } = content;

  const catById = new Map(categories.map((c) => [c.id, c]));
  const rows = contentsRows(content);
  const allLabel = projects.length > 1 ? `همه‌ی ${faCount(projects.length)}` : "نمونه‌کارها";

  const film: FilmItem[] = projects.flatMap((p, i) =>
    p.images[0]
      ? [{ id: p.id, href: projectHref(p.slug), title: p.title, label: catalogueLabel(i + 1), image: p.images[0] }]
      : [],
  );
  const pages: BrochurePage[] = selection(projects)
    .slice(0, 4)
    .map((p) => {
      const cat = catById.get(p.categoryId);
      const specs = [
        cat && { label: "دسته", value: cat.title },
        p.materials?.length && { label: "متریال", value: p.materials.join("، ") },
        p.location?.trim() && { label: "محل", value: p.location.trim() },
        p.year?.trim() && { label: "سال", value: faNum(p.year.trim()) },
      ].filter((x): x is { label: string; value: string } => Boolean(x));
      return {
        id: p.id,
        href: projectHref(p.slug),
        number: catalogueLabel(catalogueNumber(content, p.id)),
        title: p.title,
        category: cat?.title,
        summary: p.summary,
        specs,
        images: p.images.slice(0, 3),
      };
    });

  const base = siteUrl();
  const schema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: settings.businessName,
    description: siteDescription(settings),
    url: base,
    image: settings.portrait ? new URL(settings.portrait.src, `${base}/`).toString() : undefined,
    telephone: settings.phone ? phoneHref(settings.phone) : undefined,
    address: settings.address || undefined,
    areaServed: settings.serviceArea || undefined,
    sameAs: settings.instagram ? [instagramUrl(settings.instagram)] : undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        // JSON.stringify does not escape "</script>"; <-escaping prevents
        // stored content from breaking out of the script element.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />

      {/* ---------- 1. The cover: who he is ---------- */}
      <Cover settings={settings} works={projects.length} categories={rows.length} />

      {/* ---------- 2. The contact sheet: every work, drifting by ---------- */}
      {film.length > 2 && (
        <div className="lg:mt-10">
          <Filmstrip items={film} label="عکس همه‌ی کارها" />
        </div>
      )}

      {/* ---------- 3. «دسته‌بندی کارها»: the categories ---------- */}
      {rows.length > 0 && (
        <section aria-labelledby="toc-title" className="page-wrap pt-section">
          <SectionTitle id="toc-title" aside={<ArrowLink href="/works">{allLabel}</ArrowLink>}>
            دسته‌بندی کارها
          </SectionTitle>
          <Contents rows={rows} />
        </section>
      )}

      {/* ---------- 4. A few chosen works, as an open brochure ---------- */}
      {pages.length > 0 && (
        <section aria-labelledby="picks-title" className="page-wrap pt-section">
          <SectionTitle id="picks-title">چند نمونه از کارهایم</SectionTitle>
          <Brochure pages={pages} />
          <Link href="/works" className="all-works group mt-10 lg:mt-14">
            <span className="font-display text-[clamp(1.75rem,1.3rem+1.8vw,3rem)] leading-[1.2]">دیدن {allLabel}</span>
            <ArrowForwardIcon size={28} className="text-brass transition-transform duration-300 group-hover:-translate-x-2" />
          </Link>
        </section>
      )}

      {/* ---------- 6. About, in two lines ---------- */}
      <section aria-labelledby="about-title" className="page-wrap pt-section">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-x-gap">
          <h2 id="about-title" className="text-small text-fg-3 lg:col-span-3">
            درباره‌ی من
          </h2>
          <div className="lg:col-span-8 lg:col-start-5">
            {settings.aboutIntro && (
              <p className="font-display text-[clamp(1.625rem,1.2rem+1.6vw,2.5rem)] leading-[1.5] text-fg">
                {settings.aboutIntro}
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
              <ArrowLink href="/about">معرفی کامل</ArrowLink>
              <ArrowLink href="/contact">راه‌های تماس</ArrowLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
