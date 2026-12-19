import Link from "next/link";
import ContactFacts from "@/components/site/ContactFacts";
import ContactLinks from "@/components/site/ContactLinks";
import PhonePlaque from "@/components/site/PhonePlaque";
import { jalaliYear } from "@/lib/fa";
import { categoryHref } from "@/lib/routes";
import type { Category, SiteSettings } from "@/lib/types";

interface Props {
  settings: SiteSettings;
  categories: Category[];
}

export default function Footer({ settings, categories }: Props) {
  return (
    <footer className="on-ink bg-ink text-wall">
      <div className="container-site grid gap-x-10 gap-y-8 pt-10 pb-6 md:grid-cols-2 md:pt-14 lg:grid-cols-[1fr_1.15fr_1fr]">
        <div>
          <Link href="/" className="type-wordmark inline-flex min-h-11 items-center text-white">
            {settings.businessName}
          </Link>
          {settings.tagline && (
            <p className="mt-1 text-[0.9375rem] leading-7 text-on-ink-muted">{settings.tagline}</p>
          )}
          {settings.phone && (
            <PhonePlaque phone={settings.phone} size="sm" className="mt-5 w-full max-w-[22rem]" />
          )}
        </div>

        <div className="min-w-0 lg:pt-1">
          <ContactFacts settings={settings} tone="ink" />
          {/* Extra contacts added in the admin (Telegram, e-mail, map…), one wrapped line. */}
          <ContactLinks
            links={settings.contactLinks}
            variant="compact"
            tone="ink"
            className="border-t border-ink-line pt-1"
          />
        </div>

        {categories.length > 0 && (
          <nav aria-label="دسته‌بندی نمونه‌کارها" className="md:col-span-2 lg:col-span-1 lg:pt-1">
            <p className="type-small text-on-ink-muted">نمونه‌کارها</p>
            <ul className="mt-1 flex flex-wrap items-center gap-x-6">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    href={categoryHref(c.slug)}
                    className="inline-flex min-h-11 items-center text-[0.9375rem] text-wall underline decoration-ink-line decoration-1 underline-offset-[6px] hover:decoration-wall"
                  >
                    {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>

      <div className="container-site">
        <p className="type-small border-t border-ink-line py-5 text-on-ink-muted">
          © {jalaliYear()} {settings.businessName}
        </p>
      </div>
    </footer>
  );
}
