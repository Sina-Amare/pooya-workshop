import { contactDir, contactDisplay, contactHref, contactLabel } from "@/lib/contact-links";
import type { ContactLink } from "@/lib/types";

interface Props {
  links?: ContactLink[];
  /** "rows": ruled label/value rows that continue a ContactFacts list (contact page).
   *  "compact": one wrapped line of links (footer). */
  variant?: "rows" | "compact";
  tone?: "light" | "ink";
  className?: string;
}

/**
 * The extra contacts added in the admin (Telegram, Eitaa, e-mail, map…).
 * A link is shown only when it can be made into a safe href.
 */
export default function ContactLinks({ links, variant = "rows", tone = "light", className }: Props) {
  const items = (links ?? []).flatMap((link) => {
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
  if (items.length === 0) return null;

  const ink = tone === "ink";
  const linkCls = `underline decoration-1 underline-offset-[5px] ${
    ink ? "decoration-on-ink-muted hover:text-white" : "decoration-rule-strong hover:text-plaque"
  }`;
  const ext = (external: boolean) =>
    external ? { target: "_blank", rel: "noopener noreferrer" } : {};

  if (variant === "compact") {
    return (
      <ul className={`flex flex-wrap items-center gap-x-5 ${className ?? ""}`}>
        {items.map((it) => (
          <li key={it.id}>
            <a href={it.href} {...ext(it.external)} className="inline-flex min-h-11 items-center gap-1.5">
              {!it.map && <span className={ink ? "text-on-ink-muted" : "text-ink-2"}>{it.label}</span>}
              <span dir={it.dir} className={`[unicode-bidi:isolate] ${linkCls}`}>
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
      {items.map((it) => (
        <div
          key={it.id}
          className={`flex min-h-12 items-center gap-4 border-t py-2 ${ink ? "border-ink-line" : "border-rule"}`}
        >
          <dt className={`type-small w-[6.5rem] shrink-0 ${ink ? "text-on-ink-muted" : "text-ink-2"}`}>
            {it.label}
          </dt>
          <dd
            className={`min-w-0 text-base leading-[1.6] font-semibold [overflow-wrap:anywhere] ${
              ink ? "text-wall" : "text-ink"
            }`}
          >
            <a href={it.href} {...ext(it.external)} className={`-my-2 inline-flex min-h-11 items-center ${linkCls}`}>
              <span dir={it.dir} className="[unicode-bidi:isolate]">
                {it.text}
              </span>
            </a>
          </dd>
        </div>
      ))}
    </dl>
  );
}
