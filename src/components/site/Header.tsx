"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowForwardIcon, CloseIcon } from "@/components/site/SiteIcons";
import SmartImage from "@/components/site/SmartImage";
import { faNum, formatPhone, instagramHandle, instagramUrl, telHref } from "@/lib/fa";
import { categoryHref } from "@/lib/routes";
import { isActivePath, MAIN_NAV, type NavCategory } from "@/lib/site-nav";

interface Props {
  businessName: string;
  /** Shown at the foot of the mobile menu (tel: link). */
  phone?: string;
  /** Shown at the foot of the mobile menu. */
  instagram?: string;
  /** The 2×2 category tiles in the mobile menu (from navCategories()). */
  categories?: NavCategory[];
}

/** Everything that can take focus inside the open menu (for the focus trap). */
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Site header (spec §5.1) and the full-screen mobile menu (§5.2).
 *
 * - 60px tall (88px at lg), not sticky, no border or background: it sits on the ground.
 * - Wordmark on the right; desktop nav (lg+) on the left with a 1px brass rule
 *   under the current page; below lg a «منو» button opens the menu dialog.
 * - On the home page below lg the header is absolutely positioned over the
 *   hero photo (the home hero must start at the very top of <main>).
 * - Menu: body scroll locked, main/footer/skip link inert, focus trapped and
 *   returned to «منو», Escape / any link / growing past lg closes it.
 * - z-40 so the open menu (z-50 inside it) covers sticky bars in <main>
 *   (keep those at z-30 or lower).
 */
export default function Header({ businessName, phone, instagram, categories = [] }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const overlay = pathname === "/";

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
  // Tab cycles inside it, and it closes itself if the screen grows to lg.
  useEffect(() => {
    if (!open) return;
    const background = Array.from(document.querySelectorAll("main, footer, [data-skip-link]"));
    background.forEach((el) => el.setAttribute("inert", ""));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (!dialogRef.current.contains(active)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const wide = window.matchMedia("(min-width: 1024px)");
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

  // Focus moves to «بستن» when the menu opens and back to «منو» when it closes.
  useEffect(() => {
    if (open) {
      closeButtonRef.current?.focus();
    } else if (wasOpen.current) {
      menuButtonRef.current?.focus({ preventScroll: true });
    }
    wasOpen.current = open;
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header
      id="top"
      className={`relative z-40 ${overlay ? "max-lg:absolute max-lg:inset-x-0 max-lg:top-0" : ""}`}
    >
      <div
        inert={open}
        className="page-wrap flex h-header items-center justify-between gap-8 lg:h-header-lg"
      >
        <Link
          href="/"
          aria-label={`${businessName}، صفحه اول`}
          className="type-wordmark py-2 text-fg"
        >
          {businessName}
        </Link>

        <nav className="hidden gap-12 lg:flex" aria-label="منوی اصلی">
          {MAIN_NAV.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative py-3 text-ui leading-loose transition-colors duration-200 hover:text-fg ${
                  active ? "text-fg" : "text-fg-2"
                }`}
              >
                {item.label}
                {active && (
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-1 h-px bg-brass" />
                )}
              </Link>
            );
          })}
        </nav>

        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-11 min-w-11 items-center gap-3 ps-2 text-ui leading-loose text-fg lg:hidden"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label="باز کردن منو"
        >
          منو
          <span aria-hidden="true" className="h-[9px] w-[22px] border-y border-current" />
        </button>
      </div>

      {open && (
        <div
          ref={dialogRef}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="منو"
          className="menu-overlay fixed inset-0 z-50 flex flex-col overflow-y-auto overscroll-contain bg-ground-deep text-fg lg:hidden"
        >
          <div className="page-wrap flex h-header shrink-0 items-center justify-between gap-8">
            <Link href="/" onClick={close} className="type-wordmark py-2 text-fg">
              {businessName}
            </Link>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={close}
              className="inline-flex min-h-11 min-w-11 items-center gap-3 text-ui leading-loose text-fg"
              aria-label="بستن منو"
            >
              بستن
              <CloseIcon size={20} />
            </button>
          </div>

          <div className="page-wrap">
            <nav className="pt-8" aria-label="منوی موبایل">
              <ul>
                {MAIN_NAV.map((item) => {
                  const active = isActivePath(pathname, item.href);
                  return (
                    <li key={item.href} className="border-b border-hair first:border-t">
                      <Link
                        href={item.href}
                        onClick={close}
                        aria-current={active ? "page" : undefined}
                        className="flex items-center justify-between py-2 font-display text-[2.5rem] leading-[1.35] font-medium text-fg"
                      >
                        <span>{item.label}</span>
                        <ArrowForwardIcon size={22} className={active ? "text-brass" : "text-fg-3"} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {categories.length > 0 && (
              <>
                <p className="mt-8 mb-2 text-caption leading-loose text-fg-3">کارهایی که می‌سازم</p>
                <nav aria-label="دسته‌ها">
                  <ul className="grid grid-cols-2 gap-x-gap gap-y-4">
                    {categories.map((c) => (
                      <li key={c.id}>
                        <Link
                          href={categoryHref(c.slug)}
                          onClick={close}
                          className="block text-small leading-[1.6] text-fg-2 transition-colors duration-200 hover:text-fg"
                        >
                          <span className="media aspect-[4/3]">
                            {c.cover && <SmartImage image={c.cover} fill sizes="45vw" frame={4 / 3} alt="" />}
                          </span>
                          <span className="flex min-h-9 items-center">
                            {c.title}
                            <sup className="count-sup">{faNum(c.count)}</sup>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              </>
            )}
          </div>

          {(phone || instagram) && (
            <div className="page-wrap mt-auto grid grid-cols-2 gap-x-gap border-t border-hair pt-8 pb-[calc(2rem+env(safe-area-inset-bottom))]">
              {phone && (
                <div>
                  <p className="text-caption text-fg-3">تلفن</p>
                  <a
                    href={telHref(phone)}
                    className="mt-1 inline-flex min-h-11 items-center text-body text-fg"
                  >
                    <span className="ltr">{formatPhone(phone)}</span>
                  </a>
                </div>
              )}
              {instagram && (
                <div>
                  <p className="text-caption text-fg-3">اینستاگرام</p>
                  <a
                    href={instagramUrl(instagram)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex min-h-11 items-center text-body text-fg"
                  >
                    <span className="ltr">{instagramHandle(instagram)}</span>
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
