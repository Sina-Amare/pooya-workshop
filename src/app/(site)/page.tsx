// Title, description and the link-preview picture come from the root layout.
import ArrowLink from "@/components/site/ArrowLink";
import ProjectCard from "@/components/site/ProjectCard";
import CatalogueDeck, { type DeckItem } from "@/components/site/home/CatalogueDeck";
import Contents, { type ContentsRow } from "@/components/site/home/Contents";
import Cover from "@/components/site/home/Cover";
import { catalogueLabel, catalogueNumber } from "@/lib/catalogue";
import { getContent } from "@/lib/content";
import { faNum, instagramUrl, phoneHref, siteDescription } from "@/lib/fa";
import { projectHref } from "@/lib/routes";
import { topMaterials } from "@/lib/search";
import { navCategories } from "@/lib/site-nav";
import { siteUrl } from "@/lib/site-url";
import type { Project, SiteContent } from "@/lib/types";

const hasPhoto = (p: Project) => Boolean(p.images[0]);

/** Featured works first (admin order), then round-robin across categories so every kind shows. */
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

export default async function HomePage() {
  const content = await getContent();
  const { settings, categories, projects } = content;

  const catById = new Map(categories.map((c) => [c.id, c]));
  const navCats = navCategories(content);
  const rows = contentsRows(content);
  const picked = selection(projects);
  const quickMaterials = topMaterials(
    projects.map((p) => ({ materials: p.materials?.filter(Boolean) ?? [] })),
    7,
  );

  // Open coated-paper brochure: 6 diverse works across categories.
  const deckWorks = picked.slice(0, 6);
  const deckItems: DeckItem[] = deckWorks.map((p) => {
    const cat = catById.get(p.categoryId);
    return {
      id: p.id,
      href: projectHref(p.slug),
      number: catalogueLabel(catalogueNumber(content, p.id)),
      title: p.title,
      category: cat?.title,
      categorySlug: cat?.slug,
      summary: p.summary,
      materials: p.materials?.filter(Boolean) ?? [],
      images: p.images,
    };
  });

  // Six distinct balanced square plates (2 rows of 3 on desktop) — zero crop distortion or upscale blur.
  const shownIds = new Set(deckWorks.map((p) => p.id));
  const gallery = picked.filter((p) => !shownIds.has(p.id)).slice(0, 6);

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
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />

      {/* 1. Pooya's full portrait hero */}
      <Cover settings={settings} categories={navCats} totalWorks={projects.length} />

      {/* 2. Clear 4-room categories + real one-tap material shortcuts */}
      {rows.length > 0 && (
        <Contents rows={rows} total={projects.length} quickMaterials={quickMaterials} />
      )}

      {/* 3. Open glossy coated-paper monograph spread (steady square photos, zero blur) */}
      {deckItems.length > 0 && (
        <section
          aria-labelledby="deck-title"
          className="border-y border-hair bg-[#171411] py-12 lg:py-20"
        >
          <div className="page-wrap">
            <CatalogueDeck items={deckItems} />
          </div>
        </section>
      )}

      {/* 4. Crisp balanced square showcase (6 distinct works, 2×3 desktop) */}
      {gallery.length > 0 && (
        <section aria-labelledby="gallery-title" className="page-wrap py-14 lg:py-20">
          <div className="mb-7 flex items-baseline justify-between gap-4 lg:mb-10">
            <h2 id="gallery-title" className="type-display text-fg">
              نمونه‌های دیگر
            </h2>
            <ArrowLink href="/works">همه‌ی {faNum(projects.length)} نمونه</ArrowLink>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {gallery.map((p) => (
              <ProjectCard
                key={p.id}
                project={p}
                category={catById.get(p.categoryId)}
                meta="catalogue"
                frame="square"
                loading="eager"
                sizes="(min-width: 1024px) 31vw, (min-width: 640px) 47vw, 96vw"
              />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
