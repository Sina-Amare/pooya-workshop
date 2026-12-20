"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import SearchDialog from "@/components/site/search/SearchDialog";
import { useSearchIndex } from "@/components/site/search/SearchIndexContext";
import { ArrowForwardIcon, CloseIcon, SearchIcon } from "@/components/site/SiteIcons";
import SiteLink from "@/components/site/SiteLink";
import SmartImage from "@/components/site/SmartImage";
import { faNum, formatPhone, instagramHandle, instagramUrl, telHref } from "@/lib/fa";
import { categoryHref } from "@/lib/routes";
import type { SearchDoc } from "@/lib/search";
import { isActivePath, MAIN_NAV, type NavCategory } from "@/lib/site-nav";

interface Props {
  businessName: string;
  phone?: string;
  instagram?: string;
  categories?: NavCategory[];
  searchIndex?: SearchDoc[];
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function Header({ businessName, phone, instagram, categories = [], searchIndex }: Props) {
  const pathname = usePathname();
  const contextIndex = useSearchIndex();
  const index = searchIndex ?? contextIndex;
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const mobileSearchButtonRef = useRef<HTMLButtonElement>(null);
  const searchReturn = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  const openSearch = useCallback(() => {
    const active = document.activeElement as HTMLElement | null;
    const fallback = window.matchMedia("(min-width: 1024px)").matches
      ? searchButtonRef.current
      : mobileSearchButtonRef.current;
    searchReturn.current =
      active && active !== document.body && !active.closest("#mobile-menu") ? active : fallback;
    setOpen(false);
    setSearchOpen(true);
  }, []);

  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    const target = searchReturn.current;
    requestAnimationFrame(() => {
      if (target && target.isConnected && target.offsetParent !== null) {
        target.focus({ preventScroll: true });
      }
    });
  }, []);

  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
    if (pathname === "/works") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("focus") === "search") {
        params.delete("focus");
        const rest = params.toString();
        window.history.replaceState(window.history.state, "", `/works${rest ? `?${rest}` : ""}`);
        openSearch();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    const onOpen = () => openSearch();
    const onSlash = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (document.querySelector('[role="dialog"]')) return;
      e.preventDefault();
      openSearch();
    };
    window.addEventListener("open-search", onOpen);
    document.addEventListener("keydown", onSlash);
    return () => {
      window.removeEventListener("open-search", onOpen);
      document.removeEventListener("keydown", onSlash);
    };
  }, [openSearch]);

  const covered = open || searchOpen;
  useEffect(() => {
    document.body.style.overflow = covered ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [covered]);

  useEffect(() => {
    if (!searchOpen) return;
    const background = Array.from(document.querySelectorAll("main, footer, [data-skip-link]"));
    background.forEach((el) => el.setAttribute("inert", ""));
    return () => background.forEach((el) => el.removeAttribute("inert"));
  }, [searchOpen]);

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

  useEffect(() => {
    if (open) {
      closeButtonRef.current?.focus();
    } else if (wasOpen.current && !searchOpen) {
      menuButtonRef.current?.focus({ preventScroll: true });
    }
    wasOpen.current = open;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
    <header
      className="sticky top-0 z-40 border-b border-hair bg-ground/92 backdrop-blur-md"
    >
      <div
        inert={open || searchOpen}
        className="page-wrap flex h-header items-center justify-between gap-4 lg:h-header-lg lg:gap-8"
      >
        <SiteLink
          href="/"
          aria-label={`${businessName}، صفحه‌ی اول`}
          className="type-wordmark inline-flex min-h-11 items-center gap-2.5 text-fg transition-colors duration-200 hover:text-brass"
        >
          <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-brass" />
          {businessName}
        </SiteLink>

        <div className="hidden items-center gap-9 lg:flex">
          <nav className="flex items-center gap-8" aria-label="منوی اصلی">
            {MAIN_NAV.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <SiteLink
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`font-display relative inline-flex min-h-11 items-center text-small transition-colors duration-200 ${
                    active ? "font-medium text-fg" : "text-fg-2 hover:text-fg"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[1.5px] bg-brass"
                    />
                  )}
                </SiteLink>
              );
            })}
          </nav>

          <button
            ref={searchButtonRef}
            type="button"
            onClick={openSearch}
            aria-haspopup="dialog"
            aria-expanded={searchOpen}
            className="font-display inline-flex min-h-11 items-center gap-2 text-small text-fg-2 transition-colors duration-200 hover:text-brass"
          >
            <SearchIcon size={16} className="text-brass" />
            <span>جستجو</span>
          </button>
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <button
            ref={mobileSearchButtonRef}
            type="button"
            onClick={openSearch}
            aria-haspopup="dialog"
            aria-expanded={searchOpen}
            aria-label="جستجو"
            className="inline-flex size-11 items-center justify-center text-fg transition-colors hover:text-brass"
          >
            <SearchIcon size={20} />
          </button>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setOpen(true)}
            className="font-display inline-flex min-h-11 items-center gap-2 ps-2 text-small font-medium text-fg transition-colors hover:text-brass lg:hidden"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label="باز کردن منو"
          >
            <span>منو</span>
            <span aria-hidden="true" className="flex flex-col gap-1.5">
              <span className="block h-[1.5px] w-5 bg-current" />
              <span className="block h-[1.5px] w-3 bg-current" />
            </span>
          </button>
        </div>
      </div>
    </header>

      {open && (
        <div
          ref={dialogRef}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="منو"
          className="menu-overlay fixed inset-0 z-50 flex flex-col overflow-y-auto overscroll-contain bg-ground-deep text-fg lg:hidden"
        >
          <div className="page-wrap flex h-header shrink-0 items-center justify-between gap-4 border-b border-hair">
            <SiteLink href="/" onClick={close} className="type-wordmark inline-flex items-center gap-2.5 text-fg">
              <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-brass" />
              {businessName}
            </SiteLink>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={close}
              className="font-display inline-flex min-h-11 items-center gap-2 text-small font-medium text-fg"
              aria-label="بستن منو"
            >
              <span>بستن</span>
              <CloseIcon size={18} />
            </button>
          </div>

          <div className="page-wrap pb-8">
            <button
              type="button"
              onClick={openSearch}
              aria-haspopup="dialog"
              className="mt-4 flex min-h-12 w-full items-center gap-3 border-b border-hair-strong py-2 text-start text-small text-fg-3 transition-colors hover:border-brass hover:text-fg"
            >
              <SearchIcon size={18} className="text-brass" />
              <span>جستجو در نمونه‌کارها…</span>
            </button>

            <nav className="mt-4" aria-label="منوی موبایل">
              <ul className="divide-y divide-hair">
                {MAIN_NAV.map((item) => {
                  const active = isActivePath(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <SiteLink
                        href={item.href}
                        onClick={close}
                        aria-current={active ? "page" : undefined}
                        className={`flex min-h-14 items-center justify-between py-3 font-display text-[1.45rem] font-medium transition-colors ${
                          active ? "text-brass" : "text-fg hover:text-brass"
                        }`}
                      >
                        <span>{item.label}</span>
                        <ArrowForwardIcon size={19} className={active ? "text-brass" : "text-fg-3"} />
                      </SiteLink>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {categories.length > 0 && (
              <div className="mt-8">
                <p className="mb-3 text-caption text-fg-3">دسته‌ها</p>
                <nav aria-label="دسته‌ها">
                  <ul className="grid grid-cols-2 gap-3.5">
                    {categories.map((c) => (
                      <li key={c.id}>
                        <SiteLink href={categoryHref(c.slug)} onClick={close} className="group block">
                          <span className="plate-photo relative aspect-square">
                            {c.cover && <SmartImage image={c.cover} fill sizes="44vw" frame={1} quality={60} alt="" />}
                          </span>
                          <span className="mt-2 flex items-baseline justify-between gap-2 text-small font-medium text-fg">
                            <span className="truncate font-display">{c.title}</span>
                            <span className="text-micro text-brass tabular-nums">{faNum(c.count)}</span>
                          </span>
                        </SiteLink>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>
            )}
          </div>

          {(phone || instagram) && (
            <div className="page-wrap mt-auto grid grid-cols-2 gap-4 border-t border-hair bg-ground pt-6 pb-[calc(1.75rem+env(safe-area-inset-bottom))] text-fg">
              {phone && (
                <div>
                  <p className="text-caption text-fg-3">تلفن</p>
                  <a href={telHref(phone)} className="mt-0.5 inline-flex min-h-11 items-center text-ui text-fg">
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
                    className="mt-0.5 inline-flex min-h-11 items-center text-ui text-fg"
                  >
                    <span className="ltr">{instagramHandle(instagram)}</span>
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {searchOpen && <SearchDialog index={index} onClose={closeSearch} />}
    </>
  );
}
