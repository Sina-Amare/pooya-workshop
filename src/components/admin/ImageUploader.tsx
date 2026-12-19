"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CameraIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  FocusIcon,
  StarIcon,
  TrashIcon,
} from "@/components/admin/icons";
import FocusSheet, { FocusMarker } from "@/components/admin/FocusPicker";
import { useToast } from "@/components/admin/Toast";
import { Spinner } from "@/components/admin/ui";
import { apiFetch } from "@/lib/client/api";
import { compressImage } from "@/lib/client/compress";
import { faNum } from "@/lib/fa";
import { focusPosition, sanitizeFocus, type FocusPoint } from "@/lib/image-focus";
import type { ImageRef } from "@/lib/types";

interface UploadingItem {
  id: number;
  previewUrl: string;
}

interface Props {
  images: ImageRef[];
  onChange: (images: ImageRef[]) => void;
  /** single: one photo slot (portrait, category photo). multiple: a work's photos, with ordering. */
  multiple?: boolean;
  /** Told whenever uploads start or finish, so a form can wait before saving. */
  onBusyChange?: (busy: boolean) => void;
  /** Accessible name for the picker in single mode, e.g. «عکس دسته». */
  name?: string;
  /** Multiple mode: alt text that was filled in automatically (the work's
   *  name). Photos whose alt equals it show an empty «توضیح عکس» box. */
  autoAlt?: string;
  /** Offer «تنظیم کادر» (mark the photo's most important spot). Default on;
   *  off for a photo the site never crops itself (the link-preview photo). */
  framing?: boolean;
  /** Example in the «تنظیم کادر» sheet; default «مثلاً خودِ کمد یا کابینت». */
  framingExample?: string;
}

let uploadCounter = 0;

const iconBtn =
  "grid size-11 shrink-0 place-items-center rounded-lg border border-line-strong bg-surface text-espresso transition-colors hover:border-espresso disabled:opacity-35 disabled:hover:border-line-strong";

export default function ImageUploader({
  images,
  onChange,
  multiple = true,
  onBusyChange,
  name,
  autoAlt,
  framing = true,
  framingExample,
}: Props) {
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState<UploadingItem[]>([]);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [dragOver, setDragOver] = useState(false);
  /** src of the photo whose «تنظیم کادر» sheet is open. */
  const [framingSrc, setFramingSrc] = useState<string | null>(null);
  // Keep the latest images in a ref so back-to-back uploads append correctly.
  const imagesRef = useRef(images);
  imagesRef.current = images;

  const busy = uploading.length > 0;
  useEffect(() => {
    onBusyChange?.(busy);
    if (!busy) setProgress({ done: 0, total: 0 });
  }, [busy, onBusyChange]);

  const uploadFiles = useCallback(
    async (files: File[]) => {
      const accepted = files.filter((f) => f.type.startsWith("image/"));
      if (accepted.length === 0) {
        toast("این فایل عکس نیست. یک عکس انتخاب کنید.", "error");
        return;
      }
      const batch = multiple ? accepted : accepted.slice(0, 1);
      const items = batch.map((file) => ({
        file,
        id: ++uploadCounter,
        previewUrl: URL.createObjectURL(file),
      }));
      setProgress((p) => ({ ...p, total: p.total + items.length }));
      setUploading((prev) => [
        ...prev,
        ...items.map(({ id, previewUrl }) => ({ id, previewUrl })),
      ]);

      let failed = 0;
      let lastError = "";
      for (const { file, id, previewUrl } of items) {
        try {
          const compressed = await compressImage(file);
          const form = new FormData();
          form.append(
            "file",
            new File([compressed], file.name.replace(/\.[^.]+$/, ".webp"), {
              type: compressed.type || "image/webp",
            }),
          );
          const image = await apiFetch<ImageRef>("/api/admin/upload", {
            method: "POST",
            body: form,
          });
          onChange(multiple ? [...imagesRef.current, image] : [image]);
        } catch (error) {
          failed += 1;
          lastError = error instanceof Error ? error.message : "";
        } finally {
          URL.revokeObjectURL(previewUrl);
          setUploading((prev) => prev.filter((u) => u.id !== id));
          setProgress((p) => ({ ...p, done: p.done + 1 }));
        }
      }
      if (failed > 0) {
        toast(
          items.length === 1
            ? lastError || "این عکس فرستاده نشد. دوباره امتحان کنید."
            : `${faNum(failed)} تا از ${faNum(items.length)} عکس فرستاده نشد. ${lastError || "دوباره امتحان کنید."}`,
          "error",
        );
      }
    },
    [multiple, onChange, toast],
  );

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  function makeMain(index: number) {
    if (index === 0) return;
    const next = [...images];
    const [picked] = next.splice(index, 1);
    onChange([picked, ...next]);
  }

  function remove(index: number) {
    onChange(images.filter((_, i) => i !== index));
  }

  function setCaption(index: number, value: string) {
    onChange(images.map((img, i) => (i === index ? { ...img, alt: value || undefined } : img)));
  }

  function setFocus(src: string, focus: FocusPoint | undefined) {
    onChange(
      imagesRef.current.map((img) => {
        if (img.src !== src) return img;
        const next = { ...img };
        if (focus) next.focus = focus;
        else delete next.focus;
        return next;
      }),
    );
  }

  const openPicker = () => inputRef.current?.click();

  // «تنظیم کادر» sheet for the photo being framed (outside the photo list).
  const framingIndex = framingSrc ? images.findIndex((img) => img.src === framingSrc) : -1;
  const framingSheet = framingIndex >= 0 && (
    <FocusSheet
      key={framingSrc}
      image={images[framingIndex]}
      label={multiple ? `عکس ${faNum(framingIndex + 1)}` : name}
      example={framingExample}
      onChange={(focus) => setFocus(images[framingIndex].src, focus)}
      onClose={() => setFramingSrc(null)}
    />
  );

  /** Thumbnail cropped like the site crops it, with a dot on the chosen spot. */
  const thumbnail = (image: ImageRef) => {
    const focus = sanitizeFocus(image.focus);
    return (
      <>
        <Image
          src={image.src}
          alt=""
          fill
          sizes="96px"
          className="object-cover"
          style={{ objectPosition: focusPosition(image) }}
        />
        {framing && focus && <FocusMarker point={focus} small />}
      </>
    );
  };
  // Tapping a thumbnail opens «تنظیم کادر» too (a bigger view of the photo).
  // Kept out of the tab order: the labelled «تنظیم کادر» button does the same.
  const thumbBox = (
    target: ImageRef | undefined,
    className: string,
    children: React.ReactNode,
  ) =>
    framing && target ? (
      <button
        type="button"
        tabIndex={-1}
        aria-hidden
        title="تنظیم کادر"
        onClick={() => setFramingSrc(target.src)}
        className={className}
      >
        {children}
      </button>
    ) : (
      <div className={className}>{children}</div>
    );

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept="image/*"
      multiple={multiple}
      hidden
      onChange={(e) => {
        if (e.target.files) void uploadFiles(Array.from(e.target.files));
        e.target.value = "";
      }}
    />
  );

  const dropHandlers = {
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(true);
    },
    onDragLeave: () => setDragOver(false),
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      void uploadFiles(Array.from(e.dataTransfer.files));
    },
  };

  /* ---------- One photo (portrait, category photo) ---------- */
  if (!multiple) {
    const image = images[0];
    return (
      <div>
        {image || busy ? (
          <div className="flex items-center gap-4 rounded-lg border border-line bg-paper p-3">
            {thumbBox(
              busy ? undefined : image,
              "relative size-20 shrink-0 overflow-hidden rounded-md bg-cream sm:size-24",
              <>
                {image && thumbnail(image)}
                {busy && (
                  <span className="absolute inset-0 grid place-items-center bg-white/60">
                    <Spinner className="size-6 text-espresso" />
                  </span>
                )}
              </>,
            )}
            <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
              {busy ? (
                <p className="text-base font-semibold text-muted" aria-live="polite">
                  در حال فرستادن عکس…
                </p>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={openPicker}
                    className="flex min-h-11 items-center gap-2 whitespace-nowrap rounded-lg px-2 text-base font-bold text-copper hover:bg-cream"
                  >
                    <CameraIcon size={19} />
                    عوض کردن عکس
                  </button>
                  {framing && image && (
                    <button
                      type="button"
                      onClick={() => setFramingSrc(image.src)}
                      aria-label={name ? `تنظیم کادر ${name}` : undefined}
                      className="flex min-h-11 items-center gap-2 whitespace-nowrap rounded-lg px-2 text-base font-semibold text-muted hover:bg-cream hover:text-espresso"
                    >
                      <FocusIcon size={18} />
                      تنظیم کادر
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => remove(0)}
                    className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-base font-semibold text-muted hover:bg-cream hover:text-[#a3271b]"
                  >
                    <TrashIcon size={18} />
                    حذف عکس
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={openPicker}
            aria-label={name ? `افزودن ${name}` : undefined}
            {...dropHandlers}
            className={`flex min-h-16 w-full items-center justify-center gap-2.5 rounded-lg border-2 border-dashed px-4 py-4 text-base font-bold transition-colors ${
              dragOver
                ? "border-copper bg-copper/5 text-copper"
                : "border-line-strong bg-paper text-copper hover:border-copper"
            }`}
          >
            <CameraIcon size={22} />
            افزودن عکس
          </button>
        )}
        {fileInput}
        {framingSheet}
      </div>
    );
  }

  /* ---------- A work's photos ---------- */
  const current = Math.min(progress.done + 1, progress.total);
  return (
    <div>
      {images.length > 0 && (
        <ol className="mb-3 space-y-2.5">
          {images.map((image, i) => {
            const n = faNum(i + 1);
            const caption = image.alt && image.alt !== autoAlt ? image.alt : "";
            return (
              <li
                key={`${image.src}-${i}`}
                className={`rounded-lg border p-2.5 ${
                  i === 0 ? "border-copper bg-copper/[0.04]" : "border-line bg-surface"
                }`}
              >
                <div className="flex gap-3">
                  {thumbBox(
                    image,
                    "relative aspect-square w-20 shrink-0 self-start overflow-hidden rounded-md bg-cream sm:w-24",
                    thumbnail(image),
                  )}
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="pt-1.5 text-base font-bold leading-7">
                        عکس {n}
                        {i === 0 && (
                          <span className="ms-2 inline-flex items-center gap-1 rounded-md bg-copper px-2 py-0.5 text-sm font-bold text-white">
                            <StarIcon size={13} fill="currentColor" />
                            عکس اصلی
                          </span>
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={() => remove(i)}
                        className={`${iconBtn} text-[#a3271b] hover:border-[#a3271b]`}
                        aria-label={`حذف عکس ${n}`}
                        title="حذف عکس"
                      >
                        <TrashIcon size={19} />
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {i > 0 && (
                        <button
                          type="button"
                          onClick={() => makeMain(i)}
                          className="flex min-h-11 items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 text-[0.9375rem] font-bold text-espresso transition-colors hover:border-espresso"
                          aria-label={`عکس ${n} را اصلی کن`}
                        >
                          <StarIcon size={16} />
                          اصلی کن
                        </button>
                      )}
                      {images.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() => move(i, -1)}
                            disabled={i === 0}
                            className={iconBtn}
                            aria-label={`عکس ${n}: یک عکس جلوتر`}
                            title="جلوتر"
                          >
                            <ChevronUpIcon size={20} />
                          </button>
                          <button
                            type="button"
                            onClick={() => move(i, 1)}
                            disabled={i === images.length - 1}
                            className={iconBtn}
                            aria-label={`عکس ${n}: یک عکس عقب‌تر`}
                            title="عقب‌تر"
                          >
                            <ChevronDownIcon size={20} />
                          </button>
                        </>
                      )}
                      {/* Last, so on a phone it wraps onto its own line. */}
                      {framing && (
                        <button
                          type="button"
                          onClick={() => setFramingSrc(image.src)}
                          className="flex min-h-11 items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 text-[0.9375rem] font-bold text-espresso transition-colors hover:border-espresso"
                          aria-label={`تنظیم کادر عکس ${n}`}
                        >
                          <FocusIcon size={17} />
                          تنظیم کادر
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <input
                  type="text"
                  value={caption}
                  onChange={(e) => setCaption(i, e.target.value)}
                  aria-label={`توضیح عکس ${n}`}
                  placeholder="توضیح عکس (اختیاری)، مثلاً: داخل کمد"
                  className="mt-2.5 block min-h-11 w-full rounded-md border border-line bg-surface px-3 text-base text-espresso placeholder:text-[#6e7076] focus:border-copper focus:outline-none focus:ring-2 focus:ring-copper/25"
                />
              </li>
            );
          })}
        </ol>
      )}

      {uploading.length > 0 && (
        <div className="mb-3">
          <p className="mb-2 flex items-center gap-2 text-base font-semibold text-muted" aria-live="polite">
            <Spinner />
            در حال فرستادن عکس‌ها…
            {progress.total > 1 && ` (${faNum(current)} از ${faNum(progress.total)})`}
          </p>
          <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {uploading.map((item) => (
              <li
                key={item.id}
                className="relative aspect-square overflow-hidden rounded-md bg-cream"
              >
                {/* Local preview while the photo is sent */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.previewUrl} alt="" className="h-full w-full object-cover opacity-45" />
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="button"
        onClick={openPicker}
        {...dropHandlers}
        className={`flex w-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed px-4 py-5 text-center transition-colors ${
          dragOver ? "border-copper bg-copper/5" : "border-line-strong bg-paper hover:border-copper"
        }`}
      >
        <span className="flex items-center gap-2.5 text-lg font-bold text-copper">
          <CameraIcon size={24} />
          افزودن عکس
        </span>
        <span className="text-sm leading-6 text-muted">
          {/* Phone wording vs. computer wording (drag and drop only works there). */}
          <span className="md:hidden">
            {images.length === 0
              ? "هنوز عکسی نگذاشته‌اید. از گالری گوشی انتخاب کنید؛ لازم نیست عکس را کوچک کنید."
              : "می‌توانید چند عکس را با هم از گالری گوشی انتخاب کنید."}
          </span>
          <span className="hidden md:inline">
            {images.length === 0 ? "هنوز عکسی نگذاشته‌اید. " : ""}
            چند عکس را با هم انتخاب کنید، یا عکس‌ها را بکشید و اینجا بیندازید.
          </span>
        </span>
      </button>
      {fileInput}
      {framingSheet}
    </div>
  );
}
