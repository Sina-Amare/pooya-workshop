import BackToTop from "@/components/site/BackToTop";
import { contactLinkItems } from "@/components/site/ContactLinks";
import FooterNav from "@/components/site/FooterNav";
import {
  formatPhone,
  instagramHandle,
  instagramUrl,
  jalaliYear,
  telHref,
  whatsappHref,
} from "@/lib/fa";
import type { NavCategory } from "@/lib/site-nav";
import type { SiteSettings } from "@/lib/types";

interface Props {
  settings: SiteSettings;
  categories: NavCategory[];
}

export default function Footer({ settings, categories }: Props) {
  const extraLinks = contactLinkItems(settings.contactLinks);
  const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

  return (
    <footer id="contact" className="border-t border-hair bg-footer text-fg [overflow-anchor:none]">
      <div className="page-wrap py-14 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-12">
          {/* Column 1: Workshop identity */}
          <div className="lg:col-span-4">
            <p className="inline-flex items-center gap-2.5 font-display text-[1.4rem] font-semibold leading-tight text-fg">
              <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-brass" />
              {settings.businessName}
            </p>
            {settings.tagline && (
              <p className="mt-2.5 max-w-[34ch] text-small text-fg-2">{settings.tagline}</p>
            )}
            <dl className="mt-6 space-y-2 border-t border-hair pt-5 text-small">
              {settings.serviceArea && (
                <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3">
                  <dt className="text-fg-3">محدوده‌ی کار</dt>
                  <dd className="text-fg">{settings.serviceArea}</dd>
                </div>
              )}
              {settings.hours && (
                <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3">
                  <dt className="text-fg-3">ساعت کاری</dt>
                  <dd className="text-fg">{settings.hours}</dd>
                </div>
              )}
              {settings.address && (
                <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3">
                  <dt className="text-fg-3">کارگاه</dt>
                  <dd className="text-fg">{settings.address}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Column 2: Direct contact channels */}
          <div className="lg:col-span-4">
            <h2 className="font-display text-caption font-medium text-brass">راه‌های تماس</h2>
            <dl className="mt-4 divide-y divide-hair">
              {settings.phone && (
                <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-4 py-3 first:pt-0">
                  <dt className="text-small text-fg-3">تلفن</dt>
                  <dd className="text-[1.0625rem] font-medium text-fg">
                    <a href={telHref(settings.phone)} className="link inline-flex min-h-10 items-center active:text-brass">
                      <span className="ltr">{formatPhone(settings.phone)}</span>
                    </a>
                  </dd>
                </div>
              )}
              {settings.whatsapp && (
                <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-4 py-3 first:pt-0">
                  <dt className="text-small text-fg-3">واتساپ</dt>
                  <dd className="text-[1.0625rem] font-medium text-fg">
                    <a href={whatsappHref(settings.whatsapp)} {...ext} className="link inline-flex min-h-10 items-center active:text-brass">
                      <span className="ltr">{formatPhone(settings.whatsapp)}</span>
                    </a>
                  </dd>
                </div>
              )}
              {settings.instagram && (
                <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-4 py-3 first:pt-0">
                  <dt className="text-small text-fg-3">اینستاگرام</dt>
                  <dd className="text-[1.0625rem] font-medium text-fg">
                    <a href={instagramUrl(settings.instagram)} {...ext} className="link inline-flex min-h-10 items-center active:text-brass">
                      <span className="ltr">{instagramHandle(settings.instagram)}</span>
                    </a>
                  </dd>
                </div>
              )}
              {extraLinks.map((it) => (
                <div
                  key={it.id}
                  className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-4 py-3"
                >
                  <dt className="text-small text-fg-3">{it.label}</dt>
                  <dd className="text-base font-medium text-fg">
                    <a href={it.href} {...(it.external ? ext : {})} className="link inline-flex min-h-10 items-center active:text-brass">
                      <span dir={it.dir} className="[unicode-bidi:isolate]">
                        {it.text}
                      </span>
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Column 3: Categories & site pages */}
          <FooterNav categories={categories} />
        </div>

        <div className="mt-12 flex items-center justify-between gap-4 border-t border-hair pt-6 text-caption text-fg-3">
          <p>
            © {jalaliYear()} {settings.businessName}
          </p>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
