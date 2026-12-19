import { LinkButton } from "@/components/admin/ui";

export default function AdminNotFound() {
  return (
    <div className="mx-auto max-w-2xl rounded-lg border border-line bg-surface px-5 py-12 text-center">
      <p className="text-lg font-bold">این صفحه پیدا نشد.</p>
      <p className="mt-1 text-base leading-7 text-muted">
        شاید این کار قبلاً حذف شده باشد.
      </p>
      <LinkButton href="/admin/projects" className="mt-6">
        برگشت به کارها
      </LinkButton>
    </div>
  );
}
