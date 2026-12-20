"use client";

import { smoothScrollTop } from "@/lib/client/scroll";

export default function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => smoothScrollTop(360)}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-[3px] px-2.5 -me-2.5 font-display text-caption text-fg-3 transition-colors hover:bg-wash-hover/60 hover:text-brass active:bg-wash-hover active:text-brass"
    >
      <span>بالای صفحه</span>
      <span aria-hidden="true">↑</span>
    </button>
  );
}
