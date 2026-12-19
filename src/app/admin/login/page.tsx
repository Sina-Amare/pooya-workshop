import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { getAdminPassword, isAuthenticated, isUsingDefaultPassword } from "@/lib/auth";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ورود به مدیریت سایت",
  robots: { index: false },
};

export default async function LoginPage() {
  if (await isAuthenticated()) redirect("/admin/projects");
  const enabled = Boolean(getAdminPassword());
  const { settings } = await getContent();

  return (
    <div className="grid min-h-dvh place-items-center bg-paper px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-extrabold leading-10">
            مدیریت سایت {settings.businessName}
          </h1>
          <p className="mt-1 text-base leading-7 text-muted">برای ورود، رمز را بنویسید.</p>
        </div>
        {enabled ? (
          <LoginForm defaultPasswordHint={isUsingDefaultPassword()} />
        ) : (
          <div className="rounded-lg border border-[#d9b25c] bg-[#fbf3de] p-5 text-base leading-8 text-[#5c4205]">
            <p>ورود به مدیریت سایت هنوز راه نیفتاده است. لطفاً به کسی که سایت را ساخته خبر بدهید.</p>
            <details className="mt-3 text-sm leading-7">
              <summary className="cursor-pointer font-semibold">برای سازنده سایت</summary>
              <p className="mt-2">
                متغیر محیطی <code dir="ltr">ADMIN_PASSWORD</code> را با یک رمز محکم
                تنظیم کنید و سایت را دوباره منتشر کنید.
              </p>
            </details>
          </div>
        )}
        <p className="mt-6 text-center">
          <a href="/" className="inline-flex min-h-11 items-center px-2 text-base font-semibold text-copper">
            دیدن سایت
          </a>
        </p>
      </div>
    </div>
  );
}
