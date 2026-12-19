import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowBackIcon, ArrowForwardIcon } from "@/components/site/SiteIcons";

interface Props {
  href: string;
  children: ReactNode;
  /**
   * "ui" (default): 15px Vazirmatn + 20px arrow, gap 12 («همه‌ی ۲۳ کار ←» in a
   * section head, «دیدن کار ←»). "title": Markazi title size (28 → 44px) + 28px
   * arrow, gap 16, with the underline reveal («همه‌ی ۲۳ کار» closing the picks).
   */
  size?: "ui" | "title";
  /** "forward" (default, ← after the text) or "back" (→ before the text). */
  direction?: "forward" | "back";
  /** Underline reveal on the text on hover. Default: true for size "title". */
  reveal?: boolean;
  className?: string;
  /** Render a <span> instead of a link (when it sits inside a bigger link, e.g. a feature caption). */
  asSpan?: boolean;
}

/**
 * Text plus a forward arrow (spec §5.12 `.arrow-link`): min 44px tall, fg; the
 * arrow nudges 4px forward on hover (not with reduced motion).
 */
export default function ArrowLink({
  href,
  children,
  size = "ui",
  direction = "forward",
  reveal,
  className,
  asSpan,
}: Props) {
  const title = size === "title";
  const text = (reveal ?? title) ? <span className="u-reveal">{children}</span> : <span>{children}</span>;
  const arrow = direction === "forward" ? <ArrowForwardIcon /> : <ArrowBackIcon />;
  const cls = `arrow-link ${title ? "gap-4 font-display text-title leading-loose font-medium [--arrow-size:28px]" : ""} ${className ?? ""}`;
  const inner = direction === "forward" ? [text, arrow] : [arrow, text];
  const body = (
    <>
      {inner[0]}
      {inner[1]}
    </>
  );
  if (asSpan) return <span className={cls}>{body}</span>;
  return (
    <Link href={href} className={cls}>
      {body}
    </Link>
  );
}
