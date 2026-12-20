import type { Metadata } from "next";
import type { ReactNode } from "react";
import { contactLinkItems } from "@/components/site/ContactLinks";
import SmartImage from "@/components/site/SmartImage";
import { plateRatio, plateVars } from "@/lib/catalogue";
import { getContent } from "@/lib/content";
import {
  formatExperience,
  formatPhone,
  instagramHandle,
  instagramUrl,
  telHref,
  whatsappHref,
} from "@/lib/fa";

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
    description: channels ? `راه‌های تماس با ${s.businessName}: ${channels}.` : `راه‌های تماس با ${s.businessName}.`,
  };
}

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

function Channel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-y-1 border-b border-hair py-5 last:border-b-0 lg:grid-cols-[9rem_minmax(0,1fr)] lg:items-baseline lg:gap-x-6 lg:py-6">
      <dt className="text-caption text-fg-3">{label}</dt>
      <dd className="min-w-0 font-display text-[1.35rem] leading-[1.5] font-medium text-fg [overflow-wrap:anywhere] lg:text-[1.75rem]">
        {children}
      </dd>
    </div>
  );
}

export default async function ContactPage() {
  const { settings } = await getContent();
  const years = settings.experienceYears?.trim();
  const who = [years && `${formatExperience(years)} سابقه`, settings.serviceArea?.trim()].filter(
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
    <div className="page-wrap pt-8 pb-16 lg:pt-14 lg:pb-24">
      <div className="page-grid items-center gap-y-8 lg:items-start lg:gap-y-0">
        <div className="col-span-full lg:col-span-7 lg:col-start-1 lg:row-start-1">
          <p className="font-display text-caption text-brass">{settings.businessName}</p>
          <h1 className="type-display-xl mt-2 text-fg">تماس</h1>
        </div>

        {portrait && (
          <div className="col-span-2 col-start-1 lg:col-span-4 lg:col-start-9 lg:row-span-3 lg:row-start-1 lg:self-stretch">
            <div className="lg:sticky lg:top-24">
              <div
                className="plate-photo aspect-(--plate) max-h-[76svh] max-w-(--max-w) lg:max-h-[calc(100svh-8rem)] lg:w-[min(100%,calc((100svh-8rem)*var(--plate)),var(--max-w))]"
                style={plateVars(portrait)}
              >
                <SmartImage
                  image={portrait}
                  fill
                  priority
                  sizes="(min-width: 1024px) 30vw, 120px"
                  frame={plateRatio(portrait)}
                  className="[object-position:50%_18%]"
                />
              </div>
            </div>
          </div>
        )}

        <div
          className={`min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-2 lg:mt-5 ${
            portrait ? "col-span-4 col-start-3" : "col-span-full"
          }`}
        >
          <p className="type-card text-fg">
            {settings.ownerName?.trim()
              ? `${settings.ownerName.trim()}، سازنده‌ی کابینت و کارهای چوبی`
              : settings.businessName}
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
          <div className="col-span-full mt-4 lg:col-span-7 lg:col-start-1 lg:row-start-3 lg:mt-10">
            {hasChannels && (
              <dl className="border-t border-hair">
                {settings.phone && (
                  <Channel label="تلفن">
                    <a href={telHref(settings.phone)} className="link inline-flex min-h-11 items-center active:text-brass">
                      <span className="ltr">{formatPhone(settings.phone)}</span>
                    </a>
                  </Channel>
                )}
                {settings.whatsapp && (
                  <Channel label="واتساپ">
                    <a href={whatsappHref(settings.whatsapp)} {...ext} className="link inline-flex min-h-11 items-center active:text-brass">
                      <span className="ltr">{formatPhone(settings.whatsapp)}</span>
                    </a>
                  </Channel>
                )}
                {settings.instagram && (
                  <Channel label="اینستاگرام">
                    <a href={instagramUrl(settings.instagram)} {...ext} className="link inline-flex min-h-11 items-center active:text-brass">
                      <span className="ltr">{instagramHandle(settings.instagram)}</span>
                    </a>
                  </Channel>
                )}
                {extra.map((it) => (
                  <Channel key={it.id} label={it.label}>
                    <a href={it.href} {...(it.external ? ext : {})} className="link inline-flex min-h-11 items-center active:text-brass">
                      <span dir={it.dir} className="[unicode-bidi:isolate]">
                        {it.text}
                      </span>
                    </a>
                  </Channel>
                ))}
              </dl>
            )}

            {info.length > 0 && (
              <dl className="mt-4 grid gap-x-10 border-t border-hair sm:grid-cols-3">
                {info.map((f) => (
                  <div key={f.label} className="border-b border-hair py-5 sm:border-b-0 sm:pt-7">
                    <dt className="text-caption text-fg-3">{f.label}</dt>
                    <dd className="type-small mt-1 text-fg">{f.value}</dd>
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
