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
  // Where the person wanted to go while a form still had unsaved changes.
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

  /** Ask before leaving a form with unsaved changes; "logout" means خروج. */
  function guard(e: React.MouseEvent, target: string) {
    if (target === pathname || !hasUnsavedChanges()) return false;
    e.preventDefault();
    setPending(target);
    return true;
  }

  // The work editor is a focused screen with its own save bar: no tab bar.
  const inEditor = /^\/admin\/projects\/[^/]+$/.test(pathname);

  return (
    <div
      className={`min-h-dvh bg-paper ${
        inEditor ? "[--admin-nav-h:0px]" : "[--admin-nav-h:4.25rem] md:[--admin-nav-h:0px]"
      }`}
    >
      <header className="border-b border-line bg-surface">
        <div className="container-site flex h-16 items-center justify-between gap-3">
          <Link
            href="/admin/projects"
            onClick={(e) => guard(e, "/admin/projects")}
            className="min-w-0 leading-tight"
          >
            <span className="block truncate text-lg font-extrabold">{businessName}</span>
            <span className="block text-sm text-muted">مدیریت سایت</span>
          </Link>
          <div className="flex shrink-0 items-center gap-1">
            <a
              href="/"
              target="_blank"
              rel="noopener"
              className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-[0.9375rem] font-bold text-copper transition-colors hover:bg-cream"
            >
              <EyeIcon size={19} />
              دیدن سایت
            </a>
            <button
              type="button"
              onClick={(e) => {
                if (!guard(e, "logout")) logout();
              }}
              disabled={leaving}
              className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-[0.9375rem] font-bold text-muted transition-colors hover:bg-cream hover:text-espresso"
            >
              {leaving ? <Spinner /> : <LogOutIcon size={19} />}
              خروج
            </button>
          </div>
        </div>

        {/* Tabs under the header from tablet width up */}
        <nav className="container-site -mb-px hidden gap-1 md:flex" aria-label="بخش‌های مدیریت">
          {NAV.map((item) => {
            const active = isActive(item);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => guard(e, item.href)}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-12 items-center gap-2 border-b-[3px] px-4 text-base font-bold transition-colors ${
                  active
                    ? "border-copper text-copper"
                    : "border-transparent text-muted hover:text-espresso"
                }`}
              >
                <Icon size={19} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      {(storageMode === "readonly" || usingDefaultPassword) && (
        <div className="container-site mt-4 space-y-2">
          {storageMode === "readonly" && (
            <Notice tone="warning">
              این نسخه از سایت فقط برای دیدن است و تغییرها ذخیره نمی‌شود.
            </Notice>
          )}
          {usingDefaultPassword && (
            <Notice>
              این نسخه آزمایشی روی کامپیوتر سازنده سایت است و با رمز آزمایشی باز شده.
              این پیام در سایت اصلی دیده نمی‌شود.
            </Notice>
          )}
        </div>
      )}

      <main
        className={`container-site pt-5 md:pt-8 md:pb-16 ${
          inEditor ? "pb-0" : "pb-[calc(var(--admin-nav-h)+2rem)]"
        }`}
      >
        {children}
      </main>

      {/* Phone tab bar: always within thumb reach */}
      {!inEditor && (
        <nav
          aria-label="بخش‌های مدیریت"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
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
                    className={`flex h-full flex-col items-center justify-center gap-0.5 text-sm font-bold transition-colors ${
                      active ? "text-copper" : "text-muted"
                    }`}
                  >
                    <span
                      className={`grid h-7 w-12 place-items-center rounded-full ${
                        active ? "bg-copper/10" : ""
                      }`}
                    >
                      <Icon size={21} />
                    </span>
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
