"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface Props {
  /** Classes for the column. Make it sticky at the breakpoint you need, e.g. "lg:sticky lg:top-8". */
  className?: string;
  children: ReactNode;
}

/** Space kept above (below sticky desktop header) and below a tall sticky column. */
const TOP_GAP = 96;
const BOTTOM_GAP = 32;

/**
 * A sticky side column that never hides its own end: while it fits in the
 * window it sticks cleanly below the sticky header (the `top` in className).
 * When it is taller than the window (a long description on a small laptop) it
 * scrolls with the page until its bottom is in view and then sticks by its
 * bottom, so the share button is always reachable. Below the breakpoint, where
 * the column is display:contents, nothing changes.
 */
export default function StickyColumn({ className, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState<number | undefined>(undefined);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const height = el.offsetHeight; // 0 while display:contents
      const room = window.innerHeight;
      setTop(height > 0 && height + TOP_GAP + BOTTOM_GAP > room ? room - height - BOTTOM_GAP : undefined);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div ref={ref} className={className} style={top === undefined ? undefined : { top }}>
      {children}
    </div>
  );
}
