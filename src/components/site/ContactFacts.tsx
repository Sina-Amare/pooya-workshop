import type { ReactNode } from "react";
import {
  formatPhone,
  instagramHandle,
  instagramUrl,
  telHref,
  whatsappHref,
} from "@/lib/fa";
import type { SiteSettings } from "@/lib/types";

export type ContactFact = "phone" | "whatsapp" | "instagram" | "hours" | "serviceArea" | "address";

const DEFAULT_FACTS: ContactFact[] = ["whatsapp", "instagram", "hours", "serviceArea", "address"];

interface Props {
  settings: SiteSettings;
  /** Which rows, in order. Each row renders only if its field is set. */
  facts?: ContactFact[];
  /** "light" on wall/white backgrounds, "ink" inside the footer / ink bands. */
  tone?: "light" | "ink";
  className?: string;
}

/**
 * Plain contact facts as a ruled list: label then value, one per row.
 * No pitch, no promises: the same facts the contact page and footer show.
 */
export default function ContactFacts({
  settings,
  facts = DEFAULT_FACTS,
  tone = "light",
  className,
}: Props) {
  const ink = tone === "ink";
  const linkCls = `underline decoration-1 underline-offset-[5px] ${
    ink ? "decoration-on-ink-muted hover:text-white" : "decoration-rule-strong hover:text-plaque"
  }`;

  const rows: { key: ContactFact; label: string; value: ReactNode }[] = [];
  for (const key of facts) {
    switch (key) {
      case "phone":
        if (settings.phone)
          rows.push({
            key,
            label: "تلفن",
            value: (
              <a href={telHref(settings.phone)} className={linkCls}>
                <span dir="ltr" className="[unicode-bidi:isolate]">
                  {formatPhone(settings.phone)}
                </span>
              </a>
            ),
          });
        break;
      case "whatsapp":
        if (settings.whatsapp)
          rows.push({
            key,
            label: "واتساپ",
            value: (
              <a
                href={whatsappHref(settings.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className={linkCls}
              >
                <span dir="ltr" className="[unicode-bidi:isolate]">
                  {formatPhone(settings.whatsapp)}
                </span>
              </a>
            ),
          });
        break;
      case "instagram":
        if (settings.instagram)
          rows.push({
            key,
            label: "اینستاگرام",
            value: (
              <a
                href={instagramUrl(settings.instagram)}
                target="_blank"
                rel="noopener noreferrer"
                className={linkCls}
              >
                <span dir="ltr" className="[unicode-bidi:isolate]">
                  {instagramHandle(settings.instagram)}
                </span>
              </a>
            ),
          });
        break;
      case "hours":
        if (settings.hours) rows.push({ key, label: "ساعت کاری", value: settings.hours });
        break;
      case "serviceArea":
        if (settings.serviceArea)
          rows.push({ key, label: "محدوده کار", value: settings.serviceArea });
        break;
      case "address":
        if (settings.address) rows.push({ key, label: "نشانی کارگاه", value: settings.address });
        break;
    }
  }
  if (rows.length === 0) return null;

  return (
    <dl className={className}>
      {rows.map((row, i) => (
        <div
          key={row.key}
          className={`flex min-h-12 items-center gap-4 py-2 ${
            i > 0 ? (ink ? "border-t border-ink-line" : "border-t border-rule") : ""
          }`}
        >
          <dt className={`type-small w-[6.5rem] shrink-0 ${ink ? "text-on-ink-muted" : "text-ink-2"}`}>
            {row.label}
          </dt>
          <dd
            className={`min-w-0 text-base leading-[1.6] font-semibold [overflow-wrap:anywhere] ${
              ink ? "text-wall" : "text-ink"
            }`}
          >
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
