// Title, description and the link-preview picture come from the root layout.
import type { CSSProperties } from "react";
import Link from "next/link";
import ArrowLink from "@/components/site/ArrowLink";
import CategoryIndex from "@/components/site/editorial/CategoryIndex";
import Plate, { PlateMeta, plateMeta } from "@/components/site/editorial/Plate";
import { WorkCaption } from "@/components/site/ProjectCard";
import SectionHead from "@/components/site/SectionHead";
import SmartImage from "@/components/site/SmartImage";
import { catalogueLabel, catalogueNumber, plateRatio, plateVars } from "@/lib/catalogue";
import { getContent } from "@/lib/content";
import { faCount, faNum, instagramUrl, paragraphs, phoneHref, siteDescription } from "@/lib/fa";
import { homeSelection, type HomeModule } from "@/lib/home-selection";
import { projectHref } from "@/lib/routes";
import { navCategories } from "@/lib/site-nav";
import { siteUrl } from "@/lib/site-url";
import type { Category, Project, SiteContent } from "@/lib/types";

/**
 * The hero title as non-breaking phrases (spec §2): split after «،» and
 * before a closing «در …» place phrase:
 * «ساخت کابینت آشپزخانه،» «کمد دیواری و کافی‌بار» «در تهران».
 * A phrase longer than the first line can hold is left free to wrap.
 */
function heroPhrases(title: string): { text: string; keep: boolean }[] {
  const parts = title
    .trim()
    .split(/(?<=[،,])\s+/)
    .flatMap((part) => {
      const at = part.lastIndexOf(" در ");
      return at > 0 ? [part.slice(0, at), part.slice(at + 1)] : [part];
    })
    .filter(Boolean);
  return parts.map((text) => ({ text, keep: text.length <= 22 }));
}

/** The feature's description: the work's first paragraph if it is short enough, else its summary. */
function featureText(p: Project): string | undefined {
  const first = paragraphs(p.description)[0];
  if (first && first.length <= 260) return first;
  return p.summary?.trim() || first;
}

const HERO_FADE =
  "linear-gradient(180deg, rgb(0 0 0 / 0.1) 0, rgb(0 0 0 / 0.25) 45px, #000 110px, #000 64%, transparent 100%)";

export default async function HomePage() {
  const content = await getContent();
  const { settings, categories, projects } = content;
  const { hero, heroImage, modules } = homeSelection(content);

  const catById = new Map(categories.map((c) => [c.id, c]));
  const index = navCategories(content).map((c) => ({
    ...c,
    description: catById.get(c.id)?.description,
  }));
  const allLabel = projects.length > 1 ? `همه ${faCount(projects.length)}` : "نمونه‌کارها";

  const years = settings.experienceYears?.trim();
  const who = [years && `${faNum(years)} سال سابقه`, settings.serviceArea?.trim()].filter(
    (s): s is string => Boolean(s),
  );
  const name = settings.ownerName?.trim() ? `${settings.ownerName.trim()}، نجار` : settings.businessName;
  const aboutBody = paragraphs(settings.aboutBody);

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

      {/* ---------- Hero: a photo of the work + who he is (spec §8.1) ---------- */}
      <section
        aria-labelledby="hero-title"
        className="relative lg:grid lg:grid-cols-[max(0px,calc((100%-90rem)/2))_minmax(0,1.2fr)_minmax(0,1fr)] lg:items-stretch"
      >
        {heroImage &&
          (() => {
            const frameCls =
              "media h-[min(144vw,80svh)] [-webkit-mask-image:var(--fade)] [mask-image:var(--fade)] lg:col-start-3 lg:row-start-1 lg:h-[min(88svh,calc(100svh-5.5rem-2rem))] lg:min-h-[560px] lg:[-webkit-mask-image:none] lg:[mask-image:none]";
            const img = (
              <SmartImage
                image={heroImage}
                fill
                priority
                sizes="(min-width: 1024px) 46vw, 100vw"
                frame={{ base: 0.69, lg: 0.85 }}
                quality={75}
                className="[object-position:50%_30%] lg:[object-position:50%_40%]"
              />
            );
            const style = { "--fade": HERO_FADE } as CSSProperties;
            // The photo repeats the «در عکس» link below it for pointers only.
            return hero ? (
              <Link
                href={projectHref(hero.slug)}
                tabIndex={-1}
                aria-hidden="true"
                className={frameCls}
                style={style}
              >
                {img}
              </Link>
            ) : (
              <div className={frameCls} style={style}>
                {img}
              </div>
            );
          })()}

        <div
          className={`relative flex flex-col px-margin lg:col-start-2 lg:row-start-1 lg:m-0 lg:justify-between lg:ps-margin lg:pe-16 ${
            heroImage ? "-mt-[4.5rem]" : "pt-24 lg:col-span-2 lg:pt-12"
          }`}
        >
          <h1 id="hero-title" className="type-hero text-fg lg:mt-auto">
            {heroPhrases(settings.heroTitle).map((p, i) => (
              <span key={i}>
                {i > 0 && " "}
                <span className={p.keep ? "inline-block" : undefined}>{p.text}</span>
              </span>
            ))}
          </h1>
          {settings.heroSubtitle && (
            <p className="type-body mt-6 max-w-[34ch] text-fg-2 lg:mt-8 lg:max-w-[38ch] lg:text-[1.125rem]">
              {settings.heroSubtitle}
            </p>
          )}
          <div className="mt-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-hair pt-4 lg:contents">
            <p className="text-small leading-[1.7] text-fg-2 lg:order-first lg:border-b lg:border-hair lg:pb-4">
              <b className="font-medium text-fg">{name}</b>
              {who.map((w) => (
                <span key={w}>
                  <span aria-hidden="true" className="sep">
                    ·
                  </span>
                  <span className="sr-only">، </span>
                  {w}
                </span>
              ))}
            </p>
            {hero && (
              <p className="text-caption leading-[1.7] text-fg-3 lg:mt-16 lg:border-t lg:border-hair lg:pt-4">
                در عکس:{" "}
                <span aria-hidden="true" className="idx me-[0.4em]">
                  {catalogueLabel(catalogueNumber(content, hero.id))}
                </span>
                <Link href={projectHref(hero.slug)} className="link hit inline-block text-fg-2">
                  {hero.title}
                </Link>
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ---------- What he makes: the category index ---------- */}
      {index.length > 0 && (
        <section aria-labelledby="cats-title" className="pt-section">
          <div className="page-wrap">
            <SectionHead
              title="کارهایی که می‌سازم"
              id="cats-title"
              link={{ href: "/works", label: allLabel }}
            />
            <CategoryIndex categories={index} />
          </div>
        </section>
      )}

      {/* ---------- A few works in an editorial rhythm (spec §5.6) ---------- */}
      {modules.length > 0 && (
        <section aria-labelledby="picks-title" className="pt-section">
          <div className="page-wrap">
            <SectionHead title="چند نمونه کار" id="picks-title" />
          </div>
          <div className="grid gap-24 lg:gap-32">
            {modules.map((m, i) => (
              <Module key={`${m.kind}-${i}`} module={m} content={content} catById={catById} />
            ))}
            <div className="page-wrap">
              <div className="flex justify-start border-t border-hair pt-6">
                <ArrowLink href="/works" size="title">
                  {allLabel}
                </ArrowLink>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ---------- Who made them ---------- */}
      {(settings.aboutIntro || aboutBody.length > 0) && (
        <section id="about" aria-labelledby="about-title" className="pt-section">
          <div className="page-wrap page-grid gap-y-12 lg:items-center">
            {settings.portrait && (
              <div className="col-span-full lg:col-span-5 lg:col-start-7 lg:row-start-1">
                <div className="media aspect-(--plate) max-h-[88svh] max-w-(--max-w)" style={plateVars(settings.portrait)}>
                  <SmartImage
                    image={settings.portrait}
                    fill
                    sizes="(min-width: 1024px) 38vw, 100vw"
                    frame={plateRatio(settings.portrait)}
                    className="[object-position:50%_22%]"
                  />
                </div>
              </div>
            )}
            <div className="col-span-full lg:col-span-5 lg:col-start-1 lg:row-start-1">
              <h2 id="about-title" className="type-display mb-6 text-fg">
                درباره من
              </h2>
              {settings.aboutIntro && <p className="type-lead text-fg">{settings.aboutIntro}</p>}
              {aboutBody.map((p, i) => (
                <p key={i} className="type-body mt-6 max-w-[46ch] whitespace-pre-line text-fg-2">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

/* ---------- The modules of «چند نمونه کار» ---------- */

const PAIR_SIZES = "(min-width: 1024px) 44vw, 50vw";

function Module({
  module: m,
  content,
  catById,
}: {
  module: HomeModule;
  content: SiteContent;
  catById: Map<string, Category>;
}) {
  const no = (p: Project) => catalogueNumber(content, p.id);
  const cat = (p: Project) => catById.get(p.categoryId);

  if (m.kind === "feature") {
    const [p] = m.works;
    const img = p.images[0];
    return (
      <article className="page-wrap page-grid lg:items-end">
        {/* The photo repeats the caption's link for pointers only. */}
        <Link
          href={projectHref(p.slug)}
          tabIndex={-1}
          aria-hidden="true"
          className="media col-span-full -mx-margin aspect-(--plate) max-h-[88svh] sm:mx-0 sm:max-w-(--max-w) lg:col-span-7 lg:col-start-1 lg:w-[min(100%,calc(88svh*var(--plate)),var(--max-w))]"
          style={plateVars(img)}
        >
          <SmartImage image={img} fill sizes="(min-width: 1024px) 50vw, 100vw" frame={plateRatio(img)} />
        </Link>
        <Link href={projectHref(p.slug)} className="group col-span-full block lg:col-span-4 lg:col-start-9 lg:pb-2">
          <WorkCaption
            title={p.title}
            index={no(p)}
            size="feature"
            description={featureText(p)}
            className="lg:mt-0 max-lg:[&_p.type-lead]:max-w-[20rem]"
          >
            <PlateMeta items={plateMeta(p, cat(p))} className="mt-4" />
            <ArrowLink href="" asSpan className="mt-3">
              دیدن کار
            </ArrowLink>
          </WorkCaption>
        </Link>
      </article>
    );
  }

  if (m.kind === "diptych") {
    const [a, b] = m.works;
    return (
      <div className="mx-auto grid w-full max-w-[120rem] grid-cols-2 gap-x-[3px]">
        <Plate
          project={a}
          number={no(a)}
          category={cat(a)}
          frame="diptych"
          titleSize="diptych"
          sizes="50vw"
          captionClassName="ps-margin pe-3"
        />
        <Plate
          project={b}
          number={no(b)}
          category={cat(b)}
          frame="diptych"
          titleSize="diptych"
          sizes="50vw"
          captionClassName="ps-3 pe-margin"
        />
      </div>
    );
  }

  if (m.kind === "pair") {
    const [a, b] = m.works;
    return (
      <div className="page-wrap page-grid gap-y-12">
        <Plate
          project={a}
          number={no(a)}
          category={cat(a)}
          sizes={PAIR_SIZES}
          className={b ? "col-span-3 lg:col-span-5 lg:col-start-1 lg:mt-32" : "col-span-full lg:col-span-6"}
        />
        {b && (
          <Plate
            project={b}
            number={no(b)}
            category={cat(b)}
            sizes={PAIR_SIZES}
            className="col-span-3 col-start-4 mt-16 lg:col-span-6 lg:col-start-7 lg:mt-0"
          />
        )}
      </div>
    );
  }

  // trio
  const [a, b, c] = m.works;
  return (
    <div className="page-wrap page-grid gap-y-12">
      <Plate
        project={a}
        number={no(a)}
        category={cat(a)}
        sizes="(min-width: 1024px) 30vw, 50vw"
        className="col-span-3 lg:col-span-4 lg:col-start-1"
      />
      {b && (
        <Plate
          project={b}
          number={no(b)}
          category={cat(b)}
          sizes="(min-width: 1024px) 30vw, 50vw"
          className="col-span-3 col-start-4 mt-16 lg:col-span-4 lg:col-start-5 lg:mt-24"
        />
      )}
      {c && (
        <Plate
          project={c}
          number={no(c)}
          category={cat(c)}
          sizes="(min-width: 1024px) 30vw, 100vw"
          className="col-span-full lg:col-span-4 lg:col-start-9 lg:mt-12"
        />
      )}
    </div>
  );
}
