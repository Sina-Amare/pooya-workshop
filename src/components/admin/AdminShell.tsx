"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  EyeIcon,
  GridIcon,
  ImageIcon,
  LogOutIcon,
  UserIcon,
} from "@/components/admin/icons";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import { hasUnsavedChanges, Notice, Spinner } from "@/components/admin/ui";
import { apiFetch } from "@/lib/client/api";
import { smoothScrollTop } from "@/lib/client/scroll";
import type { StorageMode } from "@/lib/storage";

interface Props {
  children: React.ReactNode;
  storageMode: StorageMode;
  usingDefaultPassword: boolean;
  businessName: string;
}

const NAV = [
  { href: "/admin/projects", label: "کارها", icon: ImageIcon },
  { href: "/admin/categories", label: "دسته‌ها", icon: GridIcon },
  { href: "/admin/settings", label: "تماس و معرفی", icon: UserIcon },
];

export default function AdminShell({
  children,
  storageMode,
  usingDefaultPassword,
  businessName,
}: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const [pending, setPending] = useState<string | null>(null);

  async function logout() {
    setLeaving(true);
    try {
      await apiFetch("/api/admin/logout", { method: "POST" });
    } catch {
      // Even if the request failed, go to the login page.
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  const isActive = (item: (typeof NAV)[number]) => pathname.startsWith(item.href);

  function guard(e: React.MouseEvent, target: string) {
    if (target === pathname) {
      e.preventDefault();
      smoothScrollTop(320);
      return true;
    }
    if (!hasUnsavedChanges()) return false;
    e.preventDefault();
    setPending(target);
    return true;
  }

  const inEditor = /^\/admin\/projects\/[^/]+$/.test(pathname);

  return (
    <div
      className={`min-h-dvh bg-paper ${
        inEditor ? "[--admin-nav-h:0px]" : "[--admin-nav-h:4.75rem] md:[--admin-nav-h:0px]"
      }`}
    >
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur-md">
        <div className="container-site flex h-16 items-center justify-between gap-3 md:h-[4.5rem]">
          <Link
            href="/admin/projects"
            onClick={(e) => guard(e, "/admin/projects")}
            className="flex min-w-0 items-baseline gap-2.5 leading-tight"
          >
            <span className="truncate font-display text-lg font-semibold text-espresso">
              {businessName}
            </span>
            <span className="hidden text-xs font-medium text-copper sm:inline-block">مدیریت</span>
          </Link>

          {/* Clean hairline underline navigation matching the public site */}
          <nav
            className="hidden h-full items-stretch gap-7 md:flex"
            aria-label="بخش‌های مدیریت"
          >
            {NAV.map((item) => {
              const active = isActive(item);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={(e) => guard(e, item.href)}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex items-center gap-2 font-display text-sm transition-colors duration-200 ${
                    active ? "font-medium text-espresso" : "text-muted hover:text-espresso"
                  }`}
                >
                  <Icon size={16} className={active ? "text-copper" : ""} />
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-copper"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            <a
              href="/"
              target="_blank"
              rel="noopener"
              className="flex min-h-9 items-center gap-1.5 rounded-[3px] border border-line-strong px-3.5 font-display text-sm font-medium text-espresso transition-colors hover:border-copper hover:text-copper"
            >
              <EyeIcon size={15} />
              <span>دیدن سایت</span>
            </a>
            <button
              type="button"
              onClick={(e) => {
                if (!guard(e, "logout")) logout();
              }}
              disabled={leaving}
              className="flex min-h-9 items-center gap-1.5 px-2 font-display text-sm text-muted transition-colors hover:text-espresso"
            >
              {leaving ? <Spinner /> : <LogOutIcon size={16} />}
              <span>خروج</span>
            </button>
          </div>
        </div>
      </header>

      {(storageMode === "readonly" || usingDefaultPassword) && (
        <div className="container-site mt-2 space-y-2">
          {storageMode === "readonly" && (
            <Notice tone="warning">
              این نسخه فقط برای نمایش است و تغییرها ذخیره نمی‌شود.
            </Notice>
          )}
          {usingDefaultPassword && (
            <Notice>
              این نسخه‌ی آزمایشی محلی است و با رمز پیش‌فرض باز شده است. در سایت اصلی این پیام دیده نمی‌شود.
            </Notice>
          )}
        </div>
      )}

      <main
        className={`container-site pt-5 md:pt-8 md:pb-16 ${
          inEditor ? "pb-6" : "pb-[calc(var(--admin-nav-h)+2rem)]"
        }`}
      >
        {children}
      </main>

      {!inEditor && (
        <nav
          aria-label="بخش‌های مدیریت"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/96 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
        >
          <ul className="grid h-[4.25rem] grid-cols-3">
            {NAV.map((item) => {
              const active = isActive(item);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={(e) => guard(e, item.href)}
                    aria-current={active ? "page" : undefined}
                    className={`relative flex h-full flex-col items-center justify-center gap-1 font-display text-xs transition-colors ${
                      active ? "font-medium text-espresso" : "text-muted"
                    }`}
                  >
                    {active && (
                      <span aria-hidden="true" className="absolute top-0 h-[2px] w-10 bg-copper" />
                    )}
                    <Icon size={19} className={active ? "text-copper" : ""} />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <ConfirmDialog
        open={pending !== null}
        tone="danger"
        title="بدون ذخیره بیرون می‌روید؟"
        description="تغییرها هنوز ذخیره نشده‌اند. اگر بیرون بروید، از بین می‌روند."
        confirmLabel="بیرون رفتن"
        cancelLabel="ماندن"
        onConfirm={() => {
          const target = pending;
          setPending(null);
          if (target === "logout") logout();
          else if (target) router.push(target);
        }}
        onClose={() => setPending(null)}
      />
    </div>
  );
}
