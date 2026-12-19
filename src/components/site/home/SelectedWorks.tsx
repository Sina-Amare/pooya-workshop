import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowForwardIcon } from "@/components/site/SiteIcons";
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
  const [big, a, b] = works;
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

      <Link href="/works" className="all-works group mt-14 lg:mt-20">
        <span className="font-display text-[clamp(1.75rem,1.3rem+1.8vw,3rem)] leading-[1.2]">دیدن {allLabel}</span>
        <ArrowForwardIcon size={28} className="text-brass transition-transform duration-300 group-hover:-translate-x-2" />
      </Link>
    </>
  );
}
