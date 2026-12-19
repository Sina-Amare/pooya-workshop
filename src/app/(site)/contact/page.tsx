import type { Metadata } from "next";
import type { ReactNode } from "react";
import { contactLinkItems } from "@/components/site/ContactLinks";
import SmartImage from "@/components/site/SmartImage";
import { plateRatio, plateVars } from "@/lib/catalogue";
import { getContent } from "@/lib/content";
import {
  faNum,
  formatPhone,
  instagramHandle,
  instagramUrl,
  telHref,
  whatsappHref,
} from "@/lib/fa";

/** «الف، ب و ج» */
function listFa(items: (string | false | undefined | null)[]): string {
  const xs = items.filter(Boolean) as string[];
  if (xs.length < 2) return xs.join("");
  return `${xs.slice(0, -1).join("، ")} و ${xs[xs.length - 1]}`;
}

export async function generateMetadata(): Promise<Metadata> {
  const { settings: s } = await getContent();
  const channels = listFa([
    s.phone?.trim() && "تلفن",
    s.whatsapp?.trim() && "واتساپ",
    s.instagram?.trim() && "اینستاگرام",
    s.address?.trim() && "نشانی کارگاه",
  ]);
  return {
    title: "تماس",
    // «راه‌های تماس با کارگاه پویا: تلفن، واتساپ، اینستاگرام و نشانی کارگاه.»
    description: channels ? `راه‌های تماس با ${s.businessName}: ${channels}.` : `راه‌های تماس با ${s.businessName}.`,
  };
}

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

/** One big channel row: the label (13px fg-3), then the value large and calm, as a refined link. */
function Channel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-y-1 border-b border-hair py-6 lg:grid-cols-[10rem_minmax(0,1fr)] lg:items-baseline lg:gap-x-6 lg:py-8">
      <dt className="text-caption leading-[1.7] text-fg-3">{label}</dt>
      <dd className="min-w-0 text-[1.75rem] leading-[1.5] font-light text-fg [overflow-wrap:anywhere] lg:text-[2.5rem]">
        {children}
      </dd>
    </div>
  );
}

/**
 * «تماس»: a portfolio contact page, not a sales page. Plain facts only: the
 * ways to reach Pooya, large and calm (phone, WhatsApp, Instagram and the
 * extra contacts the admin added), then hours, area and the workshop. No
 * form, no promise, no button.
 */
export default async function ContactPage() {
  const { settings } = await getContent();
  const years = settings.experienceYears?.trim();
  const who = [years && `${faNum(years)} سال سابقه`, settings.serviceArea?.trim()].filter(
    (s): s is string => Boolean(s),
  );
  const portrait = settings.portrait;
  const extra = contactLinkItems(settings.contactLinks);

  const info = [
    { label: "ساعت کاری", value: settings.hours?.trim() },
    { label: "محدوده‌ی کار", value: settings.serviceArea?.trim() },
    { label: "نشانی کارگاه", value: settings.address?.trim() },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));

  const hasChannels = Boolean(settings.phone || settings.whatsapp || settings.instagram || extra.length);

  return (
    <div className="page-wrap pt-8 lg:pt-12">
      <div className="page-grid items-center gap-y-8 lg:items-start lg:gap-y-0">
        <h1 className="type-display-xl col-span-full text-fg lg:col-span-7 lg:col-start-1 lg:row-start-1">
          تماس
        </h1>

        {/* Who you are writing to: the portrait (a small 4:5 thumb on phones, big at lg). */}
        {portrait && (
          <div className="col-span-2 col-start-1 lg:col-span-4 lg:col-start-9 lg:row-span-3 lg:row-start-1 lg:self-stretch">
            <div className="lg:sticky lg:top-8">
              <div
                className="media aspect-(--plate) max-h-[88svh] max-w-(--max-w) lg:w-[min(100%,calc(88svh*var(--plate)),var(--max-w))]"
                style={plateVars(portrait)}
              >
                <SmartImage
                  image={portrait}
                  fill
                  priority
                  sizes="(min-width: 1024px) 30vw, 120px"
                  frame={plateRatio(portrait)}
                  className="[object-position:50%_22%]"
                />
              </div>
            </div>
          </div>
        )}

        <div
          className={`min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-2 lg:mt-6 ${
            portrait ? "col-span-4 col-start-3" : "col-span-full"
          }`}
        >
          <p className="type-card text-fg">
            {settings.ownerName?.trim() ? `${settings.ownerName.trim()}، کابینت‌ساز` : settings.businessName}
          </p>
          {who.length > 0 && (
            <p className="mt-1 text-small leading-[1.7] text-fg-2">
              {who.map((w, i) => (
                <span key={w}>
                  {i > 0 && (
                    <>
                      <span aria-hidden="true" className="sep">
                        ·
                      </span>
                      <span className="sr-only">، </span>
                    </>
                  )}
                  {w}
                </span>
              ))}
            </p>
          )}
        </div>

        {(hasChannels || info.length > 0) && (
          <div className="col-span-full mt-4 lg:col-span-7 lg:col-start-1 lg:row-start-3 lg:mt-16">
            {hasChannels && (
              <dl className="border-t border-hair">
                {settings.phone && (
                  <Channel label="تلفن">
                    <a href={telHref(settings.phone)} className="link inline-block">
                      <span className="ltr">{formatPhone(settings.phone)}</span>
                    </a>
                  </Channel>
                )}
                {settings.whatsapp && (
                  <Channel label="واتساپ">
                    <a href={whatsappHref(settings.whatsapp)} {...ext} className="link inline-block">
                      <span className="ltr">{formatPhone(settings.whatsapp)}</span>
                    </a>
                  </Channel>
                )}
                {settings.instagram && (
                  <Channel label="اینستاگرام">
                    <a href={instagramUrl(settings.instagram)} {...ext} className="link inline-block">
                      <span className="ltr">{instagramHandle(settings.instagram)}</span>
                    </a>
                  </Channel>
                )}
                {extra.map((it) => (
                  <Channel key={it.id} label={it.label}>
                    <a href={it.href} {...(it.external ? ext : {})} className="link inline-block">
                      <span dir={it.dir} className="[unicode-bidi:isolate]">
                        {it.text}
                      </span>
                    </a>
                  </Channel>
                ))}
              </dl>
            )}

            {/* Hours, area, workshop: quieter, under the same rules (3 columns at md and
                from xl; between 1024 and 1280 the column is too narrow, so they stack). */}
            {info.length > 0 && (
              <dl
                className={`grid gap-x-12 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)] lg:grid-cols-1 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)] ${
                  hasChannels ? "" : "border-t border-hair"
                }`}
              >
                {info.map((f) => (
                  <div key={f.label} className="border-b border-hair py-5 md:border-b-0 md:pt-8 lg:border-b lg:pt-5 xl:border-b-0 xl:pt-8">
                    <dt className="text-caption leading-[1.7] text-fg-3">{f.label}</dt>
                    <dd className="type-body mt-1 text-fg">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
