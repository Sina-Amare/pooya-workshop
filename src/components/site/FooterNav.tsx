"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ArrowForwardIcon } from "@/components/site/SiteIcons";
import SiteLink from "@/components/site/SiteLink";
import { faNum } from "@/lib/fa";
import { categoryHref } from "@/lib/routes";
import { isActivePath, MAIN_NAV, type NavCategory } from "@/lib/site-nav";

interface Props {
  categories: NavCategory[];
}

function readCatFromSearch(search: string): string {
  const params = new URLSearchParams(search);
  return params.get("cat") ?? params.get("category") ?? "";
}

function FooterNavInner({ categories }: Props) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [liveCat, setLiveCat] = useState<string | null>(null);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  const paramCat = searchParams.get("cat") ?? searchParams.get("category") ?? "";
  const activeCat = pathname === "/works" ? (liveCat ?? paramCat) : "";

  useEffect(() => {
    setLiveCat(null);
    setPendingHref(null);
  }, [pathname, paramCat]);

  useEffect(() => {
    if (!pendingHref) return;
    const t = window.setTimeout(() => setPendingHref(null), 4000);
    return () => window.clearTimeout(t);
  }, [pendingHref]);

  useEffect(() => {
    const onWorksNav = (e: Event) => {
      const search = (e as CustomEvent<{ search?: string }>).detail?.search ?? window.location.search;
      setLiveCat(readCatFromSearch(search));
      setPendingHref(null);
    };
    const onPop = () => {
      setLiveCat(readCatFromSearch(window.location.search));
      setPendingHref(null);
    };
    window.addEventListener("works-navigate", onWorksNav);
    window.addEventListener("works-state", onWorksNav);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("works-navigate", onWorksNav);
      window.removeEventListener("works-state", onWorksNav);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  const rowClass = (active: boolean, pending: boolean) =>
    `group flex min-h-11 w-full items-center justify-between gap-2 rounded-[3px] px-2 -mx-2 text-small transition-colors duration-150 active:bg-wash-hover active:text-brass ${
      pending
        ? "bg-wash-hover/80 text-brass"
        : active
          ? "font-medium text-fg"
          : "text-fg-2 hover:bg-wash-hover/50 hover:text-fg"
    }`;

  return (
    <div className="grid grid-cols-2 gap-8 lg:col-span-4">
      {categories.length > 0 && (
        <nav aria-labelledby="footer-cats">
          <h2 id="footer-cats" className="font-display text-caption font-medium text-brass">
            دسته‌ها
          </h2>
          <ul className="mt-4 space-y-1">
            {categories.map((c) => {
              const href = categoryHref(c.slug);
              const active = pathname === "/works" && activeCat === c.slug;
              const pending = pendingHref === href;
              return (
                <li key={c.id}>
                  <SiteLink
                    href={href}
                    scrollMode="smooth"
                    aria-current={active ? "page" : undefined}
                    onClick={() => {
                      if (pathname !== "/works") setPendingHref(href);
                    }}
                    className={rowClass(active, pending)}
                  >
                    <span className="inline-flex min-w-0 items-center gap-2">
                      {active && (
                        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-brass" />
                      )}
                      <span className="truncate">{c.title}</span>
                      <span className="text-micro text-brass/80 tabular-nums">{faNum(c.count)}</span>
                    </span>
                    <ArrowForwardIcon
                      size={14}
                      className={`shrink-0 transition-all duration-200 ${
                        pending
                          ? "text-brass -translate-x-0.5"
                          : "text-fg-3/50 group-hover:-translate-x-0.5 group-hover:text-brass"
                      }`}
                    />
                  </SiteLink>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <nav aria-label="صفحه‌های سایت">
        <p className="font-display text-caption font-medium text-brass">صفحه‌ها</p>
        <ul className="mt-4 space-y-1">
          <li>
            <SiteLink
              href="/"
              scrollMode="smooth"
              aria-current={pathname === "/" ? "page" : undefined}
              onClick={() => {
                if (pathname !== "/") setPendingHref("/");
              }}
              className={rowClass(pathname === "/", pendingHref === "/")}
            >
              <span className="inline-flex items-center gap-2">
                {pathname === "/" && (
                  <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-brass" />
                )}
                <span>صفحه‌ی اول</span>
              </span>
              <ArrowForwardIcon
                size={14}
                className={`shrink-0 transition-all duration-200 ${
                  pendingHref === "/"
                    ? "text-brass -translate-x-0.5"
                    : "text-fg-3/50 group-hover:-translate-x-0.5 group-hover:text-brass"
                }`}
              />
            </SiteLink>
          </li>
          {MAIN_NAV.map((item) => {
            const active =
              item.href === "/works"
                ? pathname === "/works" && !activeCat
                : isActivePath(pathname, item.href);
            const pending = pendingHref === item.href;
            return (
              <li key={item.href}>
                <SiteLink
                  href={item.href}
                  scrollMode="smooth"
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    if (pathname !== item.href) setPendingHref(item.href);
                  }}
                  className={rowClass(active, pending)}
                >
                  <span className="inline-flex items-center gap-2">
                    {active && (
                      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-brass" />
                    )}
                    <span>{item.label}</span>
                  </span>
                  <ArrowForwardIcon
                    size={14}
                    className={`shrink-0 transition-all duration-200 ${
                      pending
                        ? "text-brass -translate-x-0.5"
                        : "text-fg-3/50 group-hover:-translate-x-0.5 group-hover:text-brass"
                    }`}
                  />
                </SiteLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

export default function FooterNav({ categories }: Props) {
  return (
    <Suspense
      fallback={
        <div className="grid grid-cols-2 gap-8 lg:col-span-4">
          {categories.length > 0 && (
            <nav aria-labelledby="footer-cats">
              <h2 id="footer-cats" className="font-display text-caption font-medium text-brass">
                دسته‌ها
              </h2>
              <ul className="mt-4 space-y-1">
                {categories.map((c) => (
                  <li key={c.id}>
                    <a
                      href={categoryHref(c.slug)}
                      className="flex min-h-11 w-full items-center gap-2 text-small text-fg-2"
                    >
                      <span>{c.title}</span>
                      <span className="text-micro text-brass/80 tabular-nums">{faNum(c.count)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <nav aria-label="صفحه‌های سایت">
            <p className="font-display text-caption font-medium text-brass">صفحه‌ها</p>
            <ul className="mt-4 space-y-1 text-small text-fg-2">
              <li>
                <a href="/" className="flex min-h-11 w-full items-center">
                  صفحه‌ی اول
                </a>
              </li>
              {MAIN_NAV.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="flex min-h-11 w-full items-center">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      }
    >
      <FooterNavInner categories={categories} />
    </Suspense>
  );
}
