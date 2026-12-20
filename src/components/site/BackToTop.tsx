"use client";

export default function BackToTop() {
  function scrollTop() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <button
      type="button"
      onClick={scrollTop}
      className="inline-flex min-h-11 items-center gap-1 px-2 -me-2 font-display text-caption text-fg-3 transition-colors hover:text-brass active:text-brass"
    >
      <span>بالای صفحه</span>
      <span aria-hidden="true">↑</span>
    </button>
  );
}
