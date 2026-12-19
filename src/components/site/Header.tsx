"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import PhonePlaque from "@/components/site/PhonePlaque";
import { categoryHref } from "@/lib/routes";

interface Props {
  businessName: string;
  phone: string;
  hours?: string;
  /** Listed under «نمونه‌کارها» in the mobile menu, so a visitor can jump to one category. */
  categories?: { title: string; slug: string }[];
}

const NAV = [
  { href: "/works", label: "نمونه‌کارها" },
  { href: "/about", label: "درباره من" },
  { href: "/contact", label: "تماس" },
];

export default function Header({ businessName, phone, hours, categories = [] }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // Close the menu whenever the route changes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock page scroll while the menu covers it.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // While the menu is open: the page behind it is inert, Escape closes it,
  // and it closes itself if the screen grows past the mobile layout.
  useEffect(() => {
    if (!open) return;
    const background = Array.from(document.querySelectorAll("main, footer, [data-skip-link]"));
    background.forEach((el) => el.setAttribute("inert", ""));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const wide = window.matchMedia("(min-width: 768px)");
    const onWide = () => {
      if (wide.matches) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      background.forEach((el) => el.removeAttribute("inert"));
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  // Focus moves into the menu when it opens and back to «منو» when it closes.
  useEffect(() => {
    if (open) {
      closeButtonRef.current?.focus();
    } else if (wasOpen.current) {
      menuButtonRef.current?.focus({ preventScroll: true });
    }
    wasOpen.current = open;
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="relative z-40 bg-wall md:sticky md:top-0 md:border-b md:border-rule">
      <div
        inert={open}
        className="container-site flex h-14 items-center justify-between gap-4 md:h-[72px]"
      >
        <Link href="/" className="type-wordmark flex min-h-11 items-center text-ink">
          {businessName}
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="منوی اصلی">
          {NAV.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center text-base font-medium text-ink decoration-2 underline-offset-8 ${
                  active
                    ? "underline decoration-plaque"
                    : "decoration-transparent hover:underline hover:decoration-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setOpen(true)}
          className="-me-2 flex min-h-11 min-w-11 items-center justify-center px-2 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label="باز کردن منو"
        >
          <span className="border-b-2 border-ink pb-0.5 text-[0.9375rem] leading-6 font-semibold text-ink">
            منو
          </span>
        </button>
      </div>

      {open && (
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="منو"
          className="menu-overlay on-ink fixed inset-0 z-50 flex flex-col overflow-y-auto bg-ink text-white md:hidden"
        >
          <div className="container-site flex h-14 shrink-0 items-center justify-between gap-4">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="type-wordmark flex min-h-11 items-center text-white"
            >
              {businessName}
            </Link>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setOpen(false)}
              className="-me-2 flex min-h-11 min-w-11 items-center justify-center px-2"
              aria-label="بستن منو"
            >
              <span className="border-b-2 border-white pb-0.5 text-[0.9375rem] leading-6 font-semibold">
                بستن
              </span>
            </button>
          </div>

          <nav className="container-site mt-4" aria-label="منوی موبایل">
            <ul>
              {NAV.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href} className="border-b border-ink-line">
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`sign flex min-h-16 items-center py-2 text-[32px] text-white decoration-2 underline-offset-[12px] ${
                        active ? "underline decoration-on-ink-muted" : ""
                      }`}
                    >
                      {item.label}
                    </Link>
                    {item.href === "/works" && categories.length > 0 && (
                      <ul className="-mt-1 flex flex-wrap gap-x-5 pb-3">
                        {categories.map((c) => (
                          <li key={c.slug}>
                            <Link
                              href={categoryHref(c.slug)}
                              onClick={() => setOpen(false)}
                              className="flex min-h-11 items-center text-[1.0625rem] font-semibold text-on-ink-muted hover:text-white"
                            >
                              {c.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="container-site mt-auto pt-10 pb-[calc(2rem+env(safe-area-inset-bottom))]">
            <PhonePlaque phone={phone} size="sm" className="w-full" />
            {hours && <p className="type-small mt-3 text-on-ink-muted">ساعت کاری: {hours}</p>}
          </div>
        </div>
      )}
    </header>
  );
}
