import { Fragment } from "react";
import SiteLink from "@/components/site/SiteLink";

export interface Crumb {
  label: string;
  /** Omit for the current page (rendered as plain text with aria-current). */
  href?: string;
}

interface Props {
  items: Crumb[];
  className?: string;
}

/**
 * «صفحه اول / نمونه‌کارها / کافی‌بار خانگی» (spec §5.14): 13px, links in fg-2
 * with a 44px hit area, «/» separators in hair-strong, aria-label «مسیر صفحه».
 */
export default function Breadcrumbs({ items, className }: Props) {
  if (items.length === 0) return null;
  return (
    <nav aria-label="مسیر صفحه" className={className}>
      <ol className="flex flex-wrap items-center text-caption leading-loose text-fg-3">
        {items.map((item, i) => (
          <Fragment key={`${item.label}-${i}`}>
            {i > 0 && (
              <li aria-hidden="true" className="sep">
                /
              </li>
            )}
            <li>
              {item.href ? (
                <SiteLink
                  href={item.href}
                  className="hit inline-flex min-h-11 items-center text-fg-2 transition-colors duration-200 hover:text-fg"
                >
                  {item.label}
                </SiteLink>
              ) : (
                <span aria-current="page" className="inline-flex min-h-11 items-center">
                  {item.label}
                </span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
