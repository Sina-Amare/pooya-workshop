import Link from "next/link";
import type { CSSProperties } from "react";
import SmartImage from "@/components/site/SmartImage";
import { faCount } from "@/lib/fa";
import type { ImageRef } from "@/lib/types";

export interface Swatch {
  name: string;
  count: number;
  image: ImageRef | null;
}

type Finish = "grain" | "weave" | "gloss";

/** A sample chip's tone, read from the material's name. First match wins. */
const TONES: [RegExp, string, Finish?][] = [
  [/گردو/, "#5b3b26", "grain"],
  [/بلوط/, "#a9825a", "grain"],
  [/راش/, "#c79f78", "grain"],
  [/حصیر/, "#c4a56f", "weave"],
  [/شیشه/, "#3a3836", "gloss"],
  [/طلایی/, "#c3a05a", "gloss"],
  [/فلز/, "#8b8d8f", "gloss"],
  [/مشکی/, "#1d1c1b"],
  [/طوسی/, "#7c7b78"],
  [/سفید/, "#ebe9e4"],
  [/کرم/, "#e2d4bb"],
  [/چوب/, "#9b7149", "grain"],
];

function tone(name: string): { color: string; finish?: Finish } | null {
  for (const [re, color, finish] of TONES) {
    if (re.test(name)) return { color, finish: finish ?? (/هایگلاس|براق/.test(name) ? "gloss" : undefined) };
  }
  return null;
}

/** «متریال‌ها»: material samples; each opens the works made with it. */
export default function Materials({ swatches }: { swatches: Swatch[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-gap sm:grid-cols-3 lg:grid-cols-4">
      {swatches.map((s) => {
        const t = tone(s.name);
        return (
          <li key={s.name} className="border-t border-hair">
            <Link
              href={`/works?q=${encodeURIComponent(s.name)}`}
              className="group flex items-center gap-3 py-3.5 lg:gap-4 lg:py-5"
            >
              <span
                aria-hidden="true"
                className="swatch media size-12 shrink-0 lg:size-16"
                data-grain={t?.finish === "grain" || undefined}
                data-weave={t?.finish === "weave" || undefined}
                data-gloss={t?.finish === "gloss" || undefined}
                style={t ? ({ "--tone": t.color } as CSSProperties) : undefined}
              >
                {!t && s.image && <SmartImage image={s.image} fill alt="" sizes="64px" frame={1} quality={60} />}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-ui text-fg transition-colors group-hover:text-brass">{s.name}</span>
                <span className="block text-caption text-fg-3">{faCount(s.count)}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
