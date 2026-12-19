import Link from "next/link";
import ContactFacts from "@/components/site/ContactFacts";
import { faNum, jalaliYear } from "@/lib/fa";
import { categoryHref } from "@/lib/routes";
import type { NavCategory } from "@/lib/site-nav";
import type { SiteSettings } from "@/lib/types";

interface Props {
  settings: SiteSettings;
  /** Categories with counts (navCategories()). */
  categories: NavCategory[];
}

/**
 * Site footer (spec §5.3): the "end credits". The big «کارگاه پویا» wordmark,
 * the tagline, the plain contact facts (plus the admin's extra contact links)
 * and the category list with counts; then «© ۱۴۰۵ کارگاه پویا» and «بازگشت به بالا».
 * No buttons, no call-to-action. It is the contact block of every page, so it
 * carries id="contact" (spec): pages must not use that id for anything else.
 */
export default function Footer({ settings, categories }: Props) {
  return (
    <footer id="contact" className="mt-section border-t border-hair bg-ground-deep pt-24">
      <div className="page-wrap">
        <p className="type-display-xl text-fg">{settings.businessName}</p>
        {settings.tagline && <p className="type-body mt-3 text-fg-2">{settings.tagline}</p>}

        <div className="mt-16 grid gap-16 xl:grid-cols-[minmax(0,8fr)_minmax(0,3fr)] xl:gap-x-24">
          <ContactFacts settings={settings} links={settings.contactLinks} columns={2} />

          {categories.length > 0 && (
            <nav aria-labelledby="footer-works">
              <h2 id="footer-works" className="mb-3 text-caption leading-loose text-fg-3">
                نمونه‌کارها
              </h2>
              <ul>
                {categories.map((c) => (
                  <li key={c.id}>
                    <Link
                      href={categoryHref(c.slug)}
                      className="flex min-h-11 items-center gap-2 text-body leading-loose text-fg-2 transition-colors duration-200 hover:text-fg"
                    >
                      {c.title}
                      <sup className="count-sup">{faNum(c.count)}</sup>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>

        <div className="mt-24 flex items-center justify-between gap-4 border-t border-hair py-6 text-caption leading-loose text-fg-3">
          <p>
            © {jalaliYear()} {settings.businessName}
          </p>
          <a href="#top" className="link inline-flex min-h-11 items-center">
            بازگشت به بالا
          </a>
        </div>
      </div>
    </footer>
  );
}
