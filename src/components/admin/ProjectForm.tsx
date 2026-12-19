"use client";

import { useRouter } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import {
  ArrowRightIcon,
  CheckIcon,
  ChevronDownIcon,
  ExternalIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/admin/icons";
import ImageUploader from "@/components/admin/ImageUploader";
import { useToast } from "@/components/admin/Toast";
import {
  Button,
  Field,
  FieldError,
  FieldMark,
  Section,
  StickyActions,
  TextArea,
  TextInput,
  Toggle,
  useUnsavedWarning,
} from "@/components/admin/ui";
import { apiFetch } from "@/lib/client/api";
import { projectHref } from "@/lib/routes";
import type { Category, ImageRef, Project } from "@/lib/types";

interface Props {
  categories: Category[];
  project?: Project;
}

type Errors = Partial<Record<"images" | "title" | "category", string>>;

const SAVE_FAILED = "ذخیره نشد. ببینید اینترنت وصل است و دوباره امتحان کنید.";

export default function ProjectForm({ categories: initialCategories, project }: Props) {
  const router = useRouter();
  const toast = useToast();
  const editing = Boolean(project);
  const defaultCategory =
    project?.categoryId ?? (initialCategories.length === 1 ? initialCategories[0].id : "");

  const [categories, setCategories] = useState(initialCategories);
  const [title, setTitle] = useState(project?.title ?? "");
  const [categoryId, setCategoryId] = useState(defaultCategory);
  const [images, setImages] = useState<ImageRef[]>(project?.images ?? []);
  const [summary, setSummary] = useState(project?.summary ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [materials, setMaterials] = useState(project?.materials?.join("، ") ?? "");
  const [location, setLocation] = useState(project?.location ?? "");
  const [year, setYear] = useState(project?.year ?? "");
  const [featured, setFeatured] = useState(project?.featured ?? false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const saved = useRef(false);

  // Inline «دسته جدید» (opens by itself when there is no category yet)
  const [addingCategory, setAddingCategory] = useState(initialCategories.length === 0);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);

  const initialSnapshot = useMemo(
    () =>
      JSON.stringify([
        project?.title ?? "",
        defaultCategory,
        project?.images ?? [],
        project?.summary ?? "",
        project?.description ?? "",
        project?.materials?.join("، ") ?? "",
        project?.location ?? "",
        project?.year ?? "",
        project?.featured ?? false,
      ]),
    [project, defaultCategory],
  );
  const dirty =
    !saved.current &&
    JSON.stringify([
      title,
      categoryId,
      images,
      summary,
      description,
      materials,
      location,
      year,
      featured,
    ]) !== initialSnapshot;
  useUnsavedWarning(dirty || uploading);

  const hasDetails = Boolean(
    project?.summary ||
      project?.description ||
      project?.materials?.length ||
      project?.location ||
      project?.year,
  );

  const onUploadingChange = useCallback((value: boolean) => setUploading(value), []);

  function clearError(key: keyof Errors) {
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  }

  async function createCategory() {
    const name = newCategoryName.trim();
    if (!name) {
      toast("اسم دسته را بنویسید.", "error");
      return;
    }
    setCreatingCategory(true);
    try {
      const created = await apiFetch<Category>("/api/admin/categories", {
        method: "POST",
        body: JSON.stringify({ title: name }),
      });
      setCategories((prev) => [...prev, created]);
      setCategoryId(created.id);
      clearError("category");
      setAddingCategory(false);
      setNewCategoryName("");
      toast(`دسته «${created.title}» ساخته شد و برای این کار انتخاب شد.`);
      router.refresh();
    } catch (error) {
      toast(error instanceof Error ? error.message : SAVE_FAILED, "error");
    } finally {
      setCreatingCategory(false);
    }
  }

  function leave() {
    saved.current = true;
    router.push("/admin/projects");
  }

  function requestLeave() {
    if (dirty || uploading) setConfirmLeave(true);
    else leave();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (uploading) {
      toast("چند لحظه صبر کنید تا فرستادن عکس‌ها تمام شود، بعد ذخیره کنید.", "error");
      return;
    }
    const next: Errors = {};
    if (images.length === 0) next.images = "دست‌کم یک عکس از کار بگذارید.";
    if (!title.trim()) next.title = "اسم کار را بنویسید.";
    if (!categoryId) next.category = "یک دسته انتخاب کنید.";
    setErrors(next);
    const firstInvalid = (["images", "title", "category"] as const).find((k) => next[k]);
    if (firstInvalid) {
      document
        .getElementById(`field-${firstInvalid}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (firstInvalid === "title") {
        document.getElementById("project-title")?.focus({ preventScroll: true });
      }
      return;
    }

    setBusy(true);
    const payload = {
      title: title.trim(),
      categoryId,
      summary,
      description,
      materials: materials
        .split(/[،,\n]/)
        .map((m) => m.trim())
        .filter(Boolean),
      location,
      year,
      featured,
      // A photo without its own «توضیح عکس» is described by the work's name
      // (filled in on the server), so it follows the name when it changes.
      images: images.map((img) => {
        const caption = img.alt?.trim();
        return { ...img, alt: caption && caption !== project?.title ? caption : undefined };
      }),
    };
    try {
      const result = editing
        ? await apiFetch<Project>(`/api/admin/projects/${project!.id}`, {
            method: "PATCH",
            body: JSON.stringify(payload),
          })
        : await apiFetch<Project>("/api/admin/projects", {
            method: "POST",
            body: JSON.stringify(payload),
          });
      saved.current = true;
      toast(
        editing ? "ذخیره شد و روی سایت رفت." : "کار جدید ذخیره شد و روی سایت رفت.",
        "success",
        { label: "دیدن در سایت", href: projectHref(result.slug) },
      );
      router.push("/admin/projects");
      router.refresh();
    } catch (error) {
      toast(error instanceof Error ? error.message : SAVE_FAILED, "error");
      setBusy(false);
    }
  }

  async function remove() {
    if (!project) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/projects/${project.id}`, { method: "DELETE" });
      saved.current = true;
      toast(`«${project.title}» حذف شد.`);
      setConfirmDelete(false);
      router.push("/admin/projects");
      router.refresh();
    } catch (error) {
      toast(error instanceof Error ? error.message : "حذف نشد. دوباره امتحان کنید.", "error");
      setDeleting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <button
          type="button"
          onClick={requestLeave}
          className="-ms-2 mb-1 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-base font-semibold text-copper hover:text-copper-deep"
        >
          <ArrowRightIcon size={18} />
          برگشت به کارها
        </button>
        <h1 className="text-2xl font-extrabold leading-10 md:text-[1.75rem]">
          {project ? `ویرایش «${project.title}»` : "کار جدید"}
        </h1>
        {project ? (
          <a
            href={projectHref(project.slug)}
            target="_blank"
            rel="noopener"
            className="-ms-2 mt-1 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-base font-bold text-copper hover:bg-cream"
          >
            <ExternalIcon size={18} />
            دیدن در سایت
          </a>
        ) : (
          <p className="mt-1 text-base leading-7 text-muted">
            عکس‌ها را بگذارید، اسم کار را بنویسید و دسته‌اش را انتخاب کنید. بقیه اختیاری است.
          </p>
        )}
      </div>

      <form onSubmit={submit} noValidate className="space-y-4">
        <section id="field-images" className="rounded-lg border border-line bg-surface p-4 sm:p-6">
          <h2 className="text-lg font-extrabold leading-8">
            عکس‌ها
            <FieldMark required />
          </h2>
          <p className="mb-4 mt-0.5 text-sm leading-6 text-muted">
            عکس اول، عکس اصلی کار است؛ در فهرست کارهای سایت و بالای صفحه همین کار دیده می‌شود.
          </p>
          <ImageUploader
            images={images}
            onChange={(next) => {
              setImages(next);
              if (next.length) clearError("images");
            }}
            onBusyChange={onUploadingChange}
            autoAlt={project?.title}
          />
          {errors.images && <FieldError>{errors.images}</FieldError>}
        </section>

        <Section>
          <div className="space-y-7">
            <div id="field-title">
              <Field
                label="اسم کار"
                required
                hint="کوتاه و روشن، مثلاً: کمد ریلی گردو و کرم"
                error={errors.title}
              >
                <TextInput
                  id="project-title"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    clearError("title");
                  }}
                  enterKeyHint="done"
                />
              </Field>
            </div>

            <fieldset id="field-category">
              <legend className="text-base font-bold">
                دسته این کار
                <FieldMark required />
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {categories.map((category) => {
                  const selected = categoryId === category.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => {
                        setCategoryId(category.id);
                        clearError("category");
                      }}
                      aria-pressed={selected}
                      className={`flex min-h-12 items-center gap-1.5 rounded-lg border px-4 text-base font-bold transition-colors ${
                        selected
                          ? "border-copper bg-copper text-white"
                          : "border-line-strong bg-surface text-espresso hover:border-espresso"
                      }`}
                    >
                      {selected && <CheckIcon size={17} />}
                      {category.title}
                    </button>
                  );
                })}
                {!addingCategory && (
                  <button
                    type="button"
                    onClick={() => setAddingCategory(true)}
                    className="flex min-h-12 items-center gap-1.5 rounded-lg border border-dashed border-line-strong px-4 text-base font-bold text-copper transition-colors hover:border-copper"
                  >
                    <PlusIcon size={17} />
                    دسته جدید
                  </button>
                )}
              </div>
              {addingCategory && (
                <div className="mt-3 rounded-lg border border-line bg-paper p-3">
                  <label htmlFor="new-category" className="text-base font-bold">
                    اسم دسته
                  </label>
                  {categories.length === 0 && (
                    <p className="mt-0.5 text-sm leading-6 text-muted">
                      هنوز دسته‌ای نساخته‌اید. اول یک دسته بسازید، مثلاً «کابینت آشپزخانه».
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-2">
                    <TextInput
                      id="new-category"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      autoFocus={categories.length > 0}
                      enterKeyHint="done"
                      className="min-w-0 flex-[1_1_12rem]"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          void createCategory();
                        }
                      }}
                    />
                    <div className="flex gap-2">
                      <Button busy={creatingCategory} onClick={createCategory}>
                        ساختن دسته
                      </Button>
                      {categories.length > 0 && (
                        <Button
                          variant="ghost"
                          onClick={() => {
                            setAddingCategory(false);
                            setNewCategoryName("");
                          }}
                        >
                          انصراف
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              )}
              {errors.category && <FieldError>{errors.category}</FieldError>}
            </fieldset>
          </div>
        </Section>

        <details
          open={hasDetails || undefined}
          className="group rounded-lg border border-line bg-surface"
        >
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-4 py-3 transition-colors hover:bg-paper sm:px-6 [&::-webkit-details-marker]:hidden">
            <span>
              <span className="block text-lg font-extrabold leading-8">
                توضیح، متریال، محل و سال
              </span>
              <span className="block text-sm leading-6 text-muted">
                همه اختیاری است. اگر وقت ندارید، خالی بگذارید.
              </span>
            </span>
            <ChevronDownIcon
              size={22}
              className="shrink-0 text-muted transition-transform group-open:rotate-180"
            />
          </summary>
          <div className="space-y-7 border-t border-line px-4 py-5 sm:px-6">
            <Field label="یک خط توضیح" optional hint="زیر اسم کار، در صفحه همین کار دیده می‌شود.">
              <TextInput
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="مثلاً: کابینت بدون دستگیره با جزیره گردویی"
              />
            </Field>
            <Field
              label="شرح کار"
              optional
              hint="دو سه جمله از زبان پویا، مثلاً: «جلوی کمد جای باز شدن در نبود، برای همین درها را ریلی ساختم.»"
            >
              <TextArea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
              />
            </Field>
            <Field
              label="متریال"
              optional
              hint="هر کدام را با «،» جدا کنید، مثلاً: هایگلاس سفید، روکش بلوط، ریل آرام‌بند"
            >
              <TextInput value={materials} onChange={(e) => setMaterials(e.target.value)} />
            </Field>
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 sm:gap-4">
              <Field
                label="محل اجرا"
                optional
                hint="محله یا شهر، مثلاً: سعادت‌آباد. اگر نمی‌خواهید روی سایت بیاید، خالی بگذارید."
              >
                <TextInput value={location} onChange={(e) => setLocation(e.target.value)} />
              </Field>
              <Field label="سال" optional hint="سال شمسی، مثلاً ۱۴۰۳">
                <TextInput
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  inputMode="numeric"
                  className="max-w-40"
                />
              </Field>
            </div>
          </div>
        </details>

        <Toggle
          checked={featured}
          onChange={setFeatured}
          label="در صفحه اول هم باشد"
          description="اگر روشن باشد، این کار در صفحه اول سایت هم دیده می‌شود."
        />

        <StickyActions>
          <Button type="submit" busy={busy} disabled={uploading} className="flex-1 text-lg">
            {uploading ? "چند لحظه صبر کنید…" : "ذخیره"}
          </Button>
          <Button variant="secondary" onClick={requestLeave}>
            انصراف
          </Button>
        </StickyActions>
      </form>

      {project && (
        <section className="mt-10 rounded-lg border border-[#a3271b]/30 bg-surface p-4 sm:p-6">
          <h2 className="text-lg font-extrabold leading-8">حذف این کار</h2>
          <p className="mt-1 text-base leading-7 text-muted">
            این کار با همه عکس‌هایش از سایت پاک می‌شود و دیگر برنمی‌گردد.
          </p>
          <Button variant="danger" onClick={() => setConfirmDelete(true)} className="mt-4">
            <TrashIcon size={18} />
            حذف این کار
          </Button>
        </section>
      )}
      <div className="h-8" />

      <ConfirmDialog
        open={confirmDelete}
        title="این کار حذف شود؟"
        description={`«${project?.title ?? ""}» با همه عکس‌هایش پاک می‌شود و دیگر برنمی‌گردد.`}
        busy={deleting}
        onConfirm={remove}
        onClose={() => setConfirmDelete(false)}
      />
      <ConfirmDialog
        open={confirmLeave}
        tone="danger"
        title="بدون ذخیره بیرون می‌روید؟"
        description="تغییرها هنوز ذخیره نشده‌اند. اگر بیرون بروید، از بین می‌روند."
        confirmLabel="بیرون رفتن"
        cancelLabel="ماندن"
        onConfirm={() => {
          setConfirmLeave(false);
          leave();
        }}
        onClose={() => setConfirmLeave(false)}
      />
    </div>
  );
}
