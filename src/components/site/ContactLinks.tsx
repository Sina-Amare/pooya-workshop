import type { ReactNode } from "react";
import { contactDir, contactDisplay, contactHref, contactLabel } from "@/lib/contact-links";
import type { ContactLink } from "@/lib/types";

/** One ruled label/value row (spec §5.3 footer facts): label 7rem | value, 16px padding, 1px rule under. */
export function FactRow({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem_minmax(0,1fr)] items-baseline gap-4 border-b border-hair py-4 last:border-b-0">
      <dt className="text-caption leading-loose text-fg-3">{label}</dt>
      <dd className="type-body min-w-0 text-fg [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

/** The admin's extra contacts that can be linked safely (tel:, mailto:, http(s) only). */
export function contactLinkItems(links?: ContactLink[]) {
  return (links ?? []).flatMap((link) => {
    const href = contactHref(link);
    if (!href) return [];
    return [
      {
        id: link.id,
        href,
        label: contactLabel(link),
        text: contactDisplay(link),
        dir: contactDir(link),
        external: /^https?:/i.test(href),
        map: link.kind === "map",
      },
    ];
  });
}

const ext = (external: boolean) => (external ? { target: "_blank", rel: "noopener noreferrer" } : {});

/** Extra contact rows WITHOUT the <dl> wrapper, to continue a ContactFacts list. */
export function ContactLinkRows({ links }: { links?: ContactLink[] }) {
  return contactLinkItems(links).map((it) => (
    <FactRow key={it.id} label={it.label}>
      <a href={it.href} {...ext(it.external)} className="link hit inline-block">
        <span dir={it.dir} className="[unicode-bidi:isolate]">
          {it.text}
        </span>
      </a>
    </FactRow>
  ));
}

interface Props {
  links?: ContactLink[];
  /** "rows": ruled label/value rows in their own <dl> (same look as ContactFacts).
   *  "compact": one wrapped line of «label value» links. */
  variant?: "rows" | "compact";
  className?: string;
}

/**
 * The extra contacts added in the admin («راه‌های ارتباطی دیگر»: Telegram,
 * Eitaa, e-mail, map…). A link is shown only when it can be made into a safe
 * href. To show them inside the main facts list, pass `links` to ContactFacts
 * instead (one <dl>, one rhythm).
 */
export default function ContactLinks({ links, variant = "rows", className }: Props) {
  const items = contactLinkItems(links);
  if (items.length === 0) return null;

  if (variant === "compact") {
    return (
      <ul className={`flex flex-wrap items-center gap-x-6 ${className ?? ""}`}>
        {items.map((it) => (
          <li key={it.id}>
            <a href={it.href} {...ext(it.external)} className="inline-flex min-h-11 items-center gap-2">
              {!it.map && <span className="text-caption text-fg-3">{it.label}</span>}
              <span dir={it.dir} className="link text-fg [unicode-bidi:isolate]">
                {it.text}
              </span>
            </a>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <dl className={className}>
      <ContactLinkRows links={links} />
    </dl>
  );
}
