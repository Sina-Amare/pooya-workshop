import type { ReactNode } from "react";
import { ContactLinkRows, contactLinkItems, FactRow } from "@/components/site/ContactLinks";
import {
  formatPhone,
  instagramHandle,
  instagramUrl,
  telHref,
  whatsappHref,
} from "@/lib/fa";
import type { ContactLink, SiteSettings } from "@/lib/types";

export type ContactFact = "phone" | "whatsapp" | "instagram" | "hours" | "serviceArea" | "address";

/** Spec order: «تلفن · واتساپ · اینستاگرام · ساعت کاری · محدوده‌ی کار · نشانی کارگاه». */
export const ALL_FACTS: ContactFact[] = ["phone", "whatsapp", "instagram", "hours", "serviceArea", "address"];

interface Props {
  settings: SiteSettings;
  /** Which rows, in order. Each row renders only if its field is set. Default ALL_FACTS. */
  facts?: ContactFact[];
  /** Extra contacts from the admin (settings.contactLinks), appended as rows in the same list. */
  links?: ContactLink[];
  /** 2 = two columns from lg, 48px apart (footer; narrower columns would break the hours line). Default 1. */
  columns?: 1 | 2;
  className?: string;
}

/**
 * Plain contact facts as a ruled <dl> (spec §5.3): a 1px rule on top, then
 * one row per fact, label (13px fg-3, 7rem) and value (body, fg). Phone,
 * WhatsApp, Instagram and the extra links are refined `.link`s. No pitch, no
 * buttons: the same facts the footer and the contact page show.
 */
export default function ContactFacts({
  settings,
  facts = ALL_FACTS,
  links,
  columns = 1,
  className,
}: Props) {
  const linkCls = "link hit inline-block";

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
                <span className="ltr">{formatPhone(settings.phone)}</span>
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
                <span className="ltr">{formatPhone(settings.whatsapp)}</span>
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
                <span className="ltr">{instagramHandle(settings.instagram)}</span>
              </a>
            ),
          });
        break;
      case "hours":
        if (settings.hours) rows.push({ key, label: "ساعت کاری", value: settings.hours });
        break;
      case "serviceArea":
        if (settings.serviceArea)
          rows.push({ key, label: "محدوده‌ی کار", value: settings.serviceArea });
        break;
      case "address":
        if (settings.address) rows.push({ key, label: "نشانی کارگاه", value: settings.address });
        break;
    }
  }
  const hasLinks = contactLinkItems(links).length > 0;
  if (rows.length === 0 && !hasLinks) return null;

  return (
    <dl
      className={`grid grid-cols-1 border-t border-hair ${
        columns === 2 ? "lg:grid-cols-2 lg:gap-x-12" : ""
      } ${className ?? ""}`}
    >
      {rows.map((row) => (
        <FactRow key={row.key} label={row.label}>
          {row.value}
        </FactRow>
      ))}
      <ContactLinkRows links={links} />
    </dl>
  );
}
