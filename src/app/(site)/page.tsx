import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowLeftIcon } from "@/components/icons";
import Byline from "@/components/site/Byline";
import PhotoBox from "@/components/site/PhotoBox";
import ProjectGrid from "@/components/site/ProjectGrid";
import SmartImage from "@/components/site/SmartImage";
import { getContent } from "@/lib/content";
import { faCount, faNum, instagramUrl, joinFa, phoneHref, siteDescription } from "@/lib/fa";
import { categoryHref } from "@/lib/routes";
import { siteUrl } from "@/lib/site-url";
import type { Category, ImageRef, Project } from "@/lib/types";

/** Works on the home grid from 1024px (2 rows of 4); below 1024px the grid shows the first 6. */
const HOME_WORKS = 8;

/**
 * Columns of category tiles for n categories: 2 on phones (an odd last tile
 * spans the row), up to 4 from 640px, up to 6 in one row from 1024px.
 */
function tileLayout(n: number) {
  const sm = n <= 2 ? 3 : n <= 4 ? n : 3;
  const lg = n <= 2 ? 4 : n <= 6 ? n : ([4, 5, 3].find((c) => n % c === 0) ?? 4);
  // Real tile widths: content is 100vw − 32px on phones, 100vw − 48px from
  // 640px, at most 1120px from 1024px; gaps are 12px, then 16px.
  const sizes = (wide: boolean) =>
    [
      `(min-width: 1024px) ${Math.ceil((1120 - (lg - 1) * 16) / lg)}px`,
      `(min-width: 640px) ${Math.ceil(100 / sm)}vw`,
      wide ? "100vw" : "50vw",
    ].join(", ");
  return { sm, lg, sizes };
}

/** Link previews (Instagram DMs, Telegram…) show the home image. */
export async function generateMetadata(): Promise<Metadata> {
  const { settings, projects } = await getContent();
  const image =
    settings.heroImage ?? projects.find((p) => p.featured)?.images[0] ?? settings.portrait;
  if (!image) return {};
  return {
    openGraph: {
      type: "website",
      locale: "fa_IR",
      siteName: settings.businessName,
      images: [{ url: image.src, width: image.width, height: image.height, alt: image.alt ?? "" }],
    },
  };
}

interface Tile {
  category: Category;
  count: number;
  image?: ImageRef;
}

/**
 * The works on the home page: what the owner marked «در صفحه اول هم باشد»
 * first, then the newest of each category in turn, so every kind of work
 * shows up. A work whose photo is already a category tile goes last (it is
 * on the page already, as that tile), so no photo appears twice on one screen.
 */
function pickHomeWorks(projects: Project[], tiles: Tile[], limit: number): Project[] {
  const tileSrcs = new Set(tiles.map((t) => t.image?.src).filter(Boolean));
  const repeats = projects.filter((p) => tileSrcs.has(p.images[0]?.src));
  const fresh = projects.filter((p) => !tileSrcs.has(p.images[0]?.src));

  const picked = fresh.filter((p) => p.featured).slice(0, limit);
  const rest = fresh.filter((p) => !p.featured);
  const order = [...new Set(rest.map((p) => p.categoryId))];
  const queues = order.map((id) => rest.filter((p) => p.categoryId === id));
  while (picked.length < limit && queues.some((q) => q.length > 0)) {
    for (const queue of queues) {
      const next = queue.shift();
      if (next && picked.length < limit) picked.push(next);
    }
  }
  return [...picked, ...repeats].slice(0, limit);
}

export default async function HomePage() {
  const content = await getContent();
  const { settings, categories, projects } = content;

  // Category entry points: only categories that have work in them.
  const tiles: Tile[] = categories
    .map((category) => {
      const items = projects.filter((p) => p.categoryId === category.id);
      return {
        category,
        count: items.length,
        image: category.cover ?? items.find((p) => p.images[0])?.images[0],
      };
    })
    .filter((t) => t.count > 0);

  const works = pickHomeWorks(projects, tiles, HOME_WORKS);
  const layout = tileLayout(tiles.length);

  const years = settings.experienceYears?.trim();
  const bylineLine = joinFa([years && `${faNum(years)} سال سابقه`, settings.serviceArea], " · ");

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

      {/* ---------- Who: face, name, one line ---------- */}
      <section className="container-site pt-3 sm:pt-8 lg:pt-10 xl:pt-14">
        <Byline
          name={settings.ownerName ? `${settings.ownerName}، نجار` : settings.businessName}
          line={bylineLine}
          portrait={settings.portrait}
          priority
        />
        <div className="xl:grid xl:grid-cols-12 xl:items-end xl:gap-x-10">
          <h1 className="type-hero mt-3.5 max-w-[18em] lg:mt-6 xl:col-span-7">
            {settings.heroTitle}
          </h1>
          {settings.heroSubtitle && (
            <p className="type-lead mt-2 max-w-[40rem] text-ink-2 lg:mt-3 xl:col-span-5 xl:mt-0 xl:pb-1.5">
              {settings.heroSubtitle}
            </p>
          )}
        </div>
      </section>

      {/* ---------- What he makes: one photo per category ---------- */}
      {tiles.length > 0 && (
        <section aria-labelledby="home-categories" className="container-site pt-8 lg:pt-14">
          <h2 id="home-categories" className="type-h2">
            کارهایی که می‌سازم
          </h2>
          <ul
            className="mt-3 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-[repeat(var(--sm-cols),minmax(0,1fr))] lg:mt-5 lg:grid-cols-[repeat(var(--lg-cols),minmax(0,1fr))] lg:gap-x-4"
            style={{ "--sm-cols": layout.sm, "--lg-cols": layout.lg } as CSSProperties}
          >
            {tiles.map(({ category, count, image }, i) => {
              // On phones an odd last tile takes the whole row (as a wide photo).
              const wide = tiles.length % 2 === 1 && i === tiles.length - 1;
              return (
                <li key={category.id} className={`min-w-0 ${wide ? "max-sm:col-span-2" : ""}`}>
                  <Link href={categoryHref(category.slug)} className="group block">
                    <div
                      className={`relative overflow-hidden rounded-img bg-tile ${
                        wide ? "aspect-[2/1] sm:aspect-square" : "aspect-square"
                      }`}
                    >
                      {image && (
                        <SmartImage
                          image={image}
                          alt=""
                          fill
                          priority
                          sizes={layout.sizes(wide)}
                          className="object-cover"
                        />
                      )}
                    </div>
                    <h3 className="type-title mt-2 text-ink decoration-plaque decoration-2 underline-offset-[6px] group-hover:underline">
                      {category.title}
                    </h3>
                    <p className="type-small tabular-nums text-ink-2">{faCount(count)}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* ---------- A few works, then all of them ---------- */}
      {works.length > 0 && (
        <section aria-labelledby="home-works" className="container-site pt-12 lg:pt-20">
          <h2 id="home-works" className="type-h2">
            چند نمونه کار
          </h2>
          <ProjectGrid
            projects={works}
            categories={categories}
            // 6 works below 1024px (3 rows of 2, 2 rows of 3), 8 from 1024px (2 rows of 4).
            className="mt-3 lg:mt-5 max-lg:[&>li:nth-child(n+7)]:hidden"
          />
          <Link
            href="/works"
            className="group mt-8 flex min-h-14 items-center justify-between gap-4 border-t-2 border-ink text-plaque transition-colors hover:text-plaque-deep lg:mt-10"
          >
            <span className="type-title decoration-2 underline-offset-[6px] group-hover:underline">
              {projects.length > 1 ? `همه ${faCount(projects.length)}` : "نمونه‌کارها"}
            </span>
            <ArrowLeftIcon size={22} className="shrink-0" />
          </Link>
        </section>
      )}

      {/* ---------- Who made them ---------- */}
      {settings.aboutIntro && (
        <section
          aria-labelledby="home-about"
          className="container-site pt-12 pb-14 lg:pt-20 lg:pb-24"
        >
          <div className="grid gap-6 md:grid-cols-12 md:items-center md:gap-x-8 lg:gap-x-10">
            {settings.portrait && (
              <div className="md:col-span-5">
                <PhotoBox
                  image={settings.portrait}
                  sizes="(min-width: 1024px) 440px, (min-width: 768px) 290px, (min-width: 640px) 500px, 92vw"
                  maxH="60svh"
                  maxHLg="min(70vh, 560px)"
                  className="rounded-img"
                  imgClassName="[object-position:50%_22%]"
                />
              </div>
            )}
            <div
              className={
                settings.portrait ? "md:col-span-7 lg:col-span-6 lg:col-start-7" : "md:col-span-8"
              }
            >
              <h2 id="home-about" className="type-h2">
                درباره من
              </h2>
              <p className="type-lead mt-2 max-w-[36rem] text-ink">{settings.aboutIntro}</p>
              <Link href="/about" className="link mt-5 inline-flex min-h-11 items-center">
                بیشتر درباره من و کارگاهم
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
