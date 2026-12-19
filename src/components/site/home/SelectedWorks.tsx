import type { ReactNode } from "react";
import ArrowLink from "@/components/site/ArrowLink";
import Plate from "@/components/site/editorial/Plate";
import { catalogueNumber } from "@/lib/catalogue";
import type { Category, Project, SiteContent } from "@/lib/types";

interface Props {
  content: SiteContent;
  /** Works in the order to show: the first three as the spread, the rest on the shelf. */
  works: Project[];
  catById: Map<string, Category>;
  allLabel: string;
  /** The section title (an <h2>); at lg it sits above the two small plates. */
  title: ReactNode;
}

/**
 * «چند نمونه از کارهایم»: a spread (one large plate, two small ones side by side)
 * and then a shelf of plates: swiped sideways on phones, four across at lg.
 */
export default function SelectedWorks({ content, works, catById, allLabel, title }: Props) {
  const no = (p: Project) => catalogueNumber(content, p.id);
  const cat = (p: Project) => catById.get(p.categoryId);
  const [big, a, b, ...rest] = works;
  const shelf = rest.slice(0, 8);
  if (!big) return null;

  return (
    <>
      <div className="page-grid gap-y-8 lg:grid-rows-[auto_1fr]">
        <div className="col-span-full lg:col-span-6 lg:col-start-7 lg:row-start-1">{title}</div>
        <Plate
          project={big}
          number={no(big)}
          category={cat(big)}
          sizes="(min-width: 1024px) 48vw, 100vw"
          className="col-span-full lg:col-span-6 lg:col-start-1 lg:row-span-2 lg:row-start-1"
        />
        {(a || b) && (
          <div className="col-span-full mt-4 grid grid-cols-2 gap-x-gap gap-y-10 lg:col-span-6 lg:col-start-7 lg:row-start-2 lg:mt-0 lg:self-end">
            {[a, b].filter(Boolean).map((p, i) => (
              <Plate
                key={p.id}
                project={p}
                number={no(p)}
                category={cat(p)}
                frame="portrait"
                titleSize="compact"
                sizes="(min-width: 1024px) 22vw, 46vw"
                className={i === 1 ? "mt-10 lg:mt-20" : undefined}
              />
            ))}
          </div>
        )}
      </div>

      {shelf.length > 0 && (
        <div className="mt-16 lg:mt-24">
          <div className="mb-5 flex items-baseline justify-between gap-4 border-t border-hair pt-4">
            <h3 className="text-small text-fg-2">کارهای دیگر</h3>
            <ArrowLink href="/works">{allLabel}</ArrowLink>
          </div>
          <ul className="shelf scrollbar-none -mx-margin flex snap-x snap-mandatory gap-gap overflow-x-auto px-margin scroll-px-margin lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-y-12 lg:overflow-visible lg:px-0">
            {shelf.map((p) => (
              <li key={p.id} className="w-[62vw] max-w-[17rem] shrink-0 snap-start lg:w-auto lg:max-w-none lg:nth-[n+5]:hidden">
                <Plate
                  project={p}
                  number={no(p)}
                  category={cat(p)}
                  frame="portrait"
                  titleSize="compact"
                  sizes="(min-width: 1024px) 22vw, 62vw"
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
