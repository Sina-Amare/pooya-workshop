"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ExternalIcon,
  GridIcon,
  PencilIcon,
  PlusIcon,
  SortIcon,
  TrashIcon,
} from "@/components/admin/icons";
import ImageUploader from "@/components/admin/ImageUploader";
import { useToast } from "@/components/admin/Toast";
import {
  Button,
  Field,
  PageHeader,
  Spinner,
  TextArea,
  TextInput,
  useUnsavedWarning,
} from "@/components/admin/ui";
import { apiFetch } from "@/lib/client/api";
import { faNum } from "@/lib/fa";
import { focusPosition } from "@/lib/image-focus";
import { categoryHref } from "@/lib/routes";
import type { Category, Project } from "@/lib/types";

interface Props {
  initialCategories: Category[];
  projects: Project[];
}

interface EditorState {
  id: string | null; // null = a new category
  title: string;
  description: string;
  cover: Category["cover"];
}

const SAVE_FAILED = "ذخیره نشد. ببینید اینترنت وصل است و دوباره امتحان کنید.";

export default function CategoriesManager({ initialCategories, projects }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [categories, setCategories] = useState(initialCategories);
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [titleError, setTitleError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [orderSaved, setOrderSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Category | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  const projectCount = (id: string) => projects.filter((p) => p.categoryId === id).length;

  const original = editor?.id ? categories.find((c) => c.id === editor.id) : undefined;
  const editorDirty = Boolean(
    editor &&
      (editor.title !== (original?.title ?? "") ||
        editor.description !== (original?.description ?? "") ||
        editor.cover?.src !== original?.cover?.src ||
        focusPosition(editor.cover) !== focusPosition(original?.cover)),
  );
  useUnsavedWarning(editorDirty || uploading);

  // Bring the open editor into view (it opens in place of its row), only when
  // a different editor opens, not on every keystroke.
  const editorKey = editor ? (editor.id ?? "new") : null;
  useEffect(() => {
    if (editorKey) editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [editorKey]);

  function openEditor(category: Category | null) {
    setTitleError("");
    setEditor(
      category
        ? {
            id: category.id,
            title: category.title,
            description: category.description ?? "",
            cover: category.cover,
          }
        : { id: null, title: "", description: "", cover: undefined },
    );
  }

  async function persistOrder(next: Category[]) {
    const previous = categories;
    setCategories(next);
    setSavingOrder(true);
    setOrderSaved(false);
    try {
      await apiFetch("/api/admin/categories", {
        method: "PUT",
        body: JSON.stringify({ ids: next.map((c) => c.id) }),
      });
      setOrderSaved(true);
      router.refresh();
    } catch (error) {
      toast(
        error instanceof Error ? error.message : "ترتیب ذخیره نشد. دوباره امتحان کنید.",
        "error",
      );
      setCategories(previous);
    } finally {
      setSavingOrder(false);
    }
  }

  function move(index: number, direction: -1 | 1) {
    if (savingOrder) return;
    const target = index + direction;
    if (target < 0 || target >= categories.length) return;
    const next = [...categories];
    [next[index], next[target]] = [next[target], next[index]];
    void persistOrder(next);
  }

  async function save() {
    if (!editor) return;
    if (uploading) {
      toast("چند لحظه صبر کنید تا فرستادن عکس تمام شود، بعد ذخیره کنید.", "error");
      return;
    }
    if (!editor.title.trim()) {
      setTitleError("اسم دسته را بنویسید.");
      document.getElementById("category-title")?.focus();
      return;
    }
    setBusy(true);
    try {
      if (editor.id) {
        const updated = await apiFetch<Category>(`/api/admin/categories/${editor.id}`, {
          method: "PATCH",
          body: JSON.stringify({
            title: editor.title,
            description: editor.description,
            cover: editor.cover ?? null,
          }),
        });
        setCategories((prev) => prev.map((c) => (c.id === editor.id ? updated : c)));
      } else {
        const created = await apiFetch<Category>("/api/admin/categories", {
          method: "POST",
          body: JSON.stringify({
            title: editor.title,
            description: editor.description,
            cover: editor.cover,
          }),
        });
        setCategories((prev) => [...prev, created]);
      }
      toast("ذخیره شد و روی سایت رفت.");
      setEditor(null);
      router.refresh();
    } catch (error) {
      toast(error instanceof Error ? error.message : SAVE_FAILED, "error");
    } finally {
      setBusy(false);
    }
  }

  async function remove(category: Category) {
    setBusy(true);
    try {
      await apiFetch(`/api/admin/categories/${category.id}`, { method: "DELETE" });
      setCategories((prev) => prev.filter((c) => c.id !== category.id));
      toast(`دسته «${category.title}» حذف شد.`);
      setConfirmDelete(null);
      setEditor(null);
      router.refresh();
    } catch (error) {
      toast(error instanceof Error ? error.message : "حذف نشد. دوباره امتحان کنید.", "error");
    } finally {
      setBusy(false);
    }
  }

  const editorCard = editor && (
    <div
      ref={editorRef}
      className="scroll-mt-4 rounded-lg border-2 border-copper bg-surface p-4 sm:p-6"
    >
      <h2 className="mb-5 text-lg font-extrabold leading-8">
        {editor.id ? `ویرایش دسته «${original?.title ?? editor.title}»` : "دسته جدید"}
      </h2>
      <div className="space-y-7">
        <Field label="اسم دسته" required error={titleError} hint="مثلاً: کابینت آشپزخانه">
          <TextInput
            id="category-title"
            value={editor.title}
            onChange={(e) => {
              setTitleError("");
              setEditor((prev) => (prev ? { ...prev, title: e.target.value } : prev));
            }}
            autoFocus={!editor.id}
            enterKeyHint="done"
          />
        </Field>
        <Field
          label="یک خط درباره این دسته"
          optional
          hint="در صفحه اول و صفحه نمونه‌کارها، همراه اسم این دسته دیده می‌شود. مثلاً: کمد ریلی، اتاق لباس و میز آرایش"
        >
          <TextArea
            rows={2}
            value={editor.description}
            onChange={(e) =>
              setEditor((prev) => (prev ? { ...prev, description: e.target.value } : prev))
            }
          />
        </Field>
        <div>
          <p className="text-base font-bold">
            عکس دسته <span className="ms-1.5 text-sm font-normal text-muted">(اختیاری)</span>
          </p>
          <p className="mb-2 mt-0.5 text-sm leading-6 text-muted">
            در صفحه اول و منوی سایت، همراه اسم این دسته دیده می‌شود. اگر خالی بماند، عکس یکی از کارهای همین دسته می‌آید.
          </p>
          <ImageUploader
            images={editor.cover ? [editor.cover] : []}
            onChange={(imgs) => setEditor((prev) => (prev ? { ...prev, cover: imgs[0] } : prev))}
            onBusyChange={setUploading}
            multiple={false}
            name="عکس دسته"
          />
        </div>
      </div>
      <div className="mt-6 flex gap-3">
        <Button busy={busy} disabled={uploading} onClick={save} className="flex-1 text-lg">
          ذخیره
        </Button>
        <Button variant="secondary" onClick={() => setEditor(null)}>
          انصراف
        </Button>
      </div>
      {editor.id && original && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <a
            href={categoryHref(original.slug)}
            target="_blank"
            rel="noopener"
            className="-ms-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-base font-bold text-copper hover:bg-cream"
          >
            <ExternalIcon size={18} />
            دیدن در سایت
          </a>
          <Button variant="danger" onClick={() => setConfirmDelete(original)}>
            <TrashIcon size={18} />
            حذف این دسته
          </Button>
        </div>
      )}
    </div>
  );

  const deleteCount = confirmDelete ? projectCount(confirmDelete.id) : 0;

  return (
    <div className="mx-auto max-w-2xl">
      {ordering ? (
        <div className="mb-4">
          <h1 className="text-2xl font-extrabold leading-10">ترتیب دسته‌ها</h1>
          <p className="mt-1 text-base leading-7 text-muted">
            با فلش‌های بالا و پایین، جای هر دسته را عوض کنید. هر تغییر همان لحظه
            ذخیره می‌شود و در سایت هم همین ترتیب دیده می‌شود.
          </p>
          <div className="mt-3 flex items-center gap-3">
            <Button
              onClick={() => {
                setOrdering(false);
                if (orderSaved) toast("ترتیب ذخیره شد.");
                setOrderSaved(false);
              }}
              disabled={savingOrder}
              className="flex-1 sm:flex-none"
            >
              <CheckIcon size={20} />
              تمام شد
            </Button>
            <span className="text-sm text-muted" aria-live="polite">
              {savingOrder ? (
                <span className="flex items-center gap-2">
                  <Spinner /> در حال ذخیره…
                </span>
              ) : orderSaved ? (
                "ترتیب ذخیره شد."
              ) : null}
            </span>
          </div>
        </div>
      ) : (
        <PageHeader
          title="دسته‌ها"
          lead="کارها در سایت با همین دسته‌ها جدا می‌شوند، مثلاً کابینت آشپزخانه، کمد دیواری."
          action={
            !editor && (
              <Button onClick={() => openEditor(null)} className="w-full sm:w-auto">
                <PlusIcon size={20} />
                دسته جدید
              </Button>
            )
          }
        />
      )}

      {editor && !editor.id && <div className="mb-4">{editorCard}</div>}

      {categories.length === 0 && !editor && (
        <div className="rounded-lg border border-dashed border-line-strong bg-surface px-5 py-12 text-center">
          <GridIcon size={40} className="mx-auto text-line-strong" />
          <p className="mt-4 text-lg font-bold">هنوز دسته‌ای نساخته‌اید.</p>
          <p className="mt-1 text-base leading-7 text-muted">
            با دکمه «دسته جدید» اولین دسته را بسازید.
          </p>
        </div>
      )}

      <ul className="space-y-2.5">
        {categories.map((category, i) => {
          if (editor?.id === category.id) return <li key={category.id}>{editorCard}</li>;
          const count = projectCount(category.id);
          return (
            <li
              key={category.id}
              className="flex items-center gap-3 rounded-lg border border-line bg-surface p-2.5 sm:gap-4"
            >
              <div className="relative size-16 shrink-0 overflow-hidden rounded-md bg-cream sm:h-[4.5rem] sm:w-24">
                {category.cover ? (
                  <Image
                    src={category.cover.src}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-cover"
                    style={{ objectPosition: focusPosition(category.cover) }}
                  />
                ) : (
                  <span className="grid h-full place-items-center text-muted">
                    <GridIcon size={20} />
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold leading-7 sm:text-[1.0625rem]">{category.title}</h2>
                <p className="mt-0.5 text-sm leading-6 text-muted">{faNum(count)} کار</p>
              </div>
              {ordering ? (
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    onClick={() => move(i, -1)}
                    disabled={i === 0 || savingOrder}
                    className="grid size-11 place-items-center rounded-lg border border-line-strong text-espresso transition-colors hover:border-espresso disabled:opacity-30"
                    aria-label={`${category.title}: بالاتر`}
                    title="بالاتر"
                  >
                    <ChevronUpIcon size={22} />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(i, 1)}
                    disabled={i === categories.length - 1 || savingOrder}
                    className="grid size-11 place-items-center rounded-lg border border-line-strong text-espresso transition-colors hover:border-espresso disabled:opacity-30"
                    aria-label={`${category.title}: پایین‌تر`}
                    title="پایین‌تر"
                  >
                    <ChevronDownIcon size={22} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => openEditor(category)}
                  disabled={Boolean(editor)}
                  aria-label={`ویرایش ${category.title}`}
                  className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-line-strong px-3.5 text-[0.9375rem] font-bold text-espresso transition-colors hover:border-espresso disabled:opacity-40"
                >
                  <PencilIcon size={17} />
                  ویرایش
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {!ordering && !editor && categories.length > 1 && (
        <button
          type="button"
          onClick={() => {
            setOrdering(true);
            window.scrollTo({ top: 0, behavior: "instant" });
          }}
          className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface text-base font-bold text-espresso hover:border-espresso"
        >
          <SortIcon size={18} />
          تغییر ترتیب دسته‌ها
        </button>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title={
          deleteCount > 0
            ? "این دسته هنوز کار دارد"
            : `دسته «${confirmDelete?.title ?? ""}» حذف شود؟`
        }
        description={
          deleteCount > 0
            ? `این دسته هنوز ${faNum(deleteCount)} کار دارد. اول آن کارها را به دسته دیگری ببرید یا حذفشان کنید.`
            : "این دسته کاری ندارد و فقط خودش پاک می‌شود."
        }
        busy={busy}
        confirmDisabled={deleteCount > 0}
        onConfirm={() => confirmDelete && remove(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
      />
    </div>
  );
}
