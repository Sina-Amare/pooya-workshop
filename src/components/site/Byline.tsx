import SmartImage from "@/components/site/SmartImage";
import type { ImageRef } from "@/lib/types";

interface Props {
  /** Owner name, set in Lalezar (22px, 26px from 1024px). */
  name: string;
  /** Second line in small muted Vazirmatn, e.g. «۱۵ سال سابقه · تهران و حومه». */
  line?: string;
  /** settings.portrait; when null/undefined the avatar is simply left out. */
  portrait?: ImageRef | null;
  /** Load the avatar eagerly (home first screen). */
  priority?: boolean;
  /** Element for the name. Default "p". */
  nameAs?: "p" | "h1" | "h2";
  className?: string;
}

/**
 * Portrait byline: a 56px (72px from 1024px) square avatar cropped to head
 * and shoulders, the name beside it, and an optional second line.
 */
export default function Byline({
  name,
  line,
  portrait,
  priority,
  nameAs: Name = "p",
  className,
}: Props) {
  return (
    <div className={`flex items-center gap-3 ${className ?? ""}`}>
      {portrait && (
        <div className="relative size-14 shrink-0 overflow-hidden rounded-[6px] bg-tile lg:size-[72px]">
          <SmartImage
            image={portrait}
            fill
            priority={priority}
            // The image is zoomed 1.6× inside the box, so ask for a sharper file.
            sizes="(min-width: 1024px) 116px, 90px"
            className="origin-top scale-[1.6] object-cover [object-position:50%_22%]"
          />
        </div>
      )}
      <div className="min-w-0">
        <Name className="sign text-[22px] leading-[1.15] lg:text-[26px]">{name}</Name>
        {line && <p className="type-small mt-0.5 text-ink-2">{line}</p>}
      </div>
    </div>
  );
}
