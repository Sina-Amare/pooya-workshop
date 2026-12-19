import type { ReactNode } from "react";
import ArrowLink from "@/components/site/ArrowLink";

interface Props {
  title: ReactNode;
  /** Heading id, for the section's aria-labelledby. */
  id?: string;
  /** Default "h2". */
  as?: "h1" | "h2";
  /** "display" 38 → 64px (default: home sections) or "title" 28 → 44px (related works). */
  size?: "display" | "title";
  /** Optional arrow link at the far (left) end of the row, shown from md: «همه‌ی ۲۳ کار ←». */
  link?: { href: string; label: ReactNode };
  /** Spacing below. Default "mb-12 lg:mb-16" (48 → 64px); related works use "mb-8". */
  className?: string;
}

/**
 * A section heading row (spec §5.6 / §8): the H2 on the right and, from md,
 * an arrow link on the left, bottom-aligned. No eyebrow label, no rule above.
 */
export default function SectionHead({
  title,
  id,
  as: Heading = "h2",
  size = "display",
  link,
  className = "mb-12 lg:mb-16",
}: Props) {
  return (
    <div className={`flex items-end justify-between gap-6 ${className}`}>
      <Heading id={id} className={size === "title" ? "type-title" : "type-display"}>
        {title}
      </Heading>
      {link && (
        <ArrowLink href={link.href} className="hidden shrink-0 md:inline-flex">
          {link.label}
        </ArrowLink>
      )}
    </div>
  );
}
