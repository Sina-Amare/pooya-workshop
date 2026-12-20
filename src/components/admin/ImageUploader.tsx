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
  multiple?: boolean;
  onBusyChange?: (busy: boolean) => void;
  name?: string;
  autoAlt?: string;
  framing?: boolean;
  framingExample?: string;
}

let uploadCounter = 0;

const iconBtn =
  "grid size-8 shrink-0 place-items-center rounded-[3px] border border-line bg-surface text-espresso transition-colors hover:border-copper hover:text-copper disabled:opacity-30";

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
  const [framingSrc, setFramingSrc] = useState<string | null>(null);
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
            : `از ${faNum(items.length)} عکس، ${faNum(failed)} عکس فرستاده نشد. ${lastError || "دوباره امتحان کنید."}`,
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

  const thumbnail = (image: ImageRef, sizes = "280px") => {
    const focus = sanitizeFocus(image.focus);
    return (
      <>
        <Image
          src={image.src}
          alt=""
          fill
          sizes={sizes}
          className="object-cover"
          style={{ objectPosition: focusPosition(image) }}
        />
        {framing && focus && <FocusMarker point={focus} small />}
      </>
    );
  };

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

  /* ---------- Single photo mode (portrait, category cover) ---------- */
  if (!multiple) {
    const image = images[0];
    return (
      <div>
        {image || busy ? (
          <div className="flex items-center gap-4 rounded-[3px] border border-line bg-cream/65 p-3.5">
            {thumbBox(
              busy ? undefined : image,
              "plate-photo size-22 shrink-0 bg-cream sm:size-24",
              <>
                {image && thumbnail(image, "96px")}
                {busy && (
                  <span className="absolute inset-0 z-10 grid place-items-center bg-surface/75">
                    <Spinner className="size-6 text-espresso" />
                  </span>
                )}
              </>,
            )}
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              {busy ? (
                <p className="text-sm font-medium text-muted" aria-live="polite">
                  در حال فرستادن عکس…
                </p>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={openPicker}
                    className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-[3px] border border-line-strong bg-surface px-4 text-sm font-medium text-espresso transition-colors hover:border-copper hover:text-copper"
                  >
                    <CameraIcon size={16} />
                    عوض کردن عکس
                  </button>
                  {framing && image && (
                    <button
                      type="button"
                      onClick={() => setFramingSrc(image.src)}
                      aria-label={name ? `تنظیم کادر ${name}` : undefined}
                      className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-[3px] border border-line-strong bg-surface px-4 text-sm font-medium text-espresso transition-colors hover:border-copper hover:text-copper"
                    >
                      <FocusIcon size={15} />
                      تنظیم کادر
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => remove(0)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-[3px] px-3 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-[#a83226]"
                  >
                    <TrashIcon size={15} />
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
            className={`flex min-h-20 w-full items-center justify-center gap-2.5 rounded-[3px] border border-dashed border-line-strong px-4 py-5 text-sm font-medium transition-colors ${
              dragOver
                ? "bg-cream-hover text-espresso"
                : "bg-cream/60 text-espresso hover:bg-cream-hover"
            }`}
          >
            <CameraIcon size={18} className="text-muted" />
            افزودن عکس
          </button>
        )}
        {fileInput}
        {framingSheet}
      </div>
    );
  }

  /* ---------- Multi-photo studio grid (perfectly aligned rows) ---------- */
  const current = Math.min(progress.done + 1, progress.total);
  return (
    <div>
      {images.length > 0 && (
        <ol className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {images.map((image, i) => {
            const n = faNum(i + 1);
            const caption = image.alt && image.alt !== autoAlt ? image.alt : "";
            return (
              <li
                key={`${image.src}-${i}`}
                className="flex flex-col"
              >
                <div className="relative">
                  {thumbBox(
                    image,
                    "plate-photo block aspect-[4/3] w-full",
                    thumbnail(image, "(min-width: 640px) 300px, 90vw"),
                  )}

                  <span className="pointer-events-none absolute top-2 start-2 z-10 inline-flex items-center gap-1 rounded-[2px] bg-[#141210]/72 px-2 py-0.5 text-xs text-white">
                    عکس {n}
                  </span>

                  {i === 0 && (
                    <span className="pointer-events-none absolute top-2 end-2 z-10 inline-flex items-center gap-1 rounded-[2px] bg-copper px-2 py-0.5 text-xs font-medium text-white">
                      <StarIcon size={11} fill="currentColor" />
                      عکس اصلی
                    </span>
                  )}
                </div>

                {/* Clean aligned control row */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {i > 0 && (
                      <button
                        type="button"
                        onClick={() => makeMain(i)}
                        className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-[3px] border border-line-strong bg-surface px-2.5 font-display text-xs font-medium text-espresso transition-colors hover:border-copper hover:text-copper"
                        aria-label={`عکس ${n} را اصلی کن`}
                      >
                        <StarIcon size={13} />
                        اصلی کن
                      </button>
                    )}
                    {framing && (
                      <button
                        type="button"
                        onClick={() => setFramingSrc(image.src)}
                        className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-[3px] border border-line-strong bg-surface px-2.5 font-display text-xs font-medium text-espresso transition-colors hover:border-copper hover:text-copper"
                        aria-label={`تنظیم کادر عکس ${n}`}
                      >
                        <FocusIcon size={13} />
                        تنظیم کادر
                      </button>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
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
                          <ChevronUpIcon size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => move(i, 1)}
                          disabled={i === images.length - 1}
                          className={iconBtn}
                          aria-label={`عکس ${n}: یک عکس عقب‌تر`}
                          title="عقب‌تر"
                        >
                          <ChevronDownIcon size={16} />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => remove(i)}
                      className={`${iconBtn} text-[#a83226] hover:bg-[#a83226]/12 hover:text-[#a83226]`}
                      aria-label={`حذف عکس ${n}`}
                      title="حذف عکس"
                    >
                      <TrashIcon size={15} />
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={caption}
                  onChange={(e) => setCaption(i, e.target.value)}
                  aria-label={`توضیح عکس ${n}`}
                  placeholder="توضیح عکس (اختیاری)، مثلاً: داخل کمد"
                  className="mt-2.5 block min-h-10 w-full border-0 border-b border-line-strong bg-transparent px-1 text-sm text-espresso placeholder:text-muted/60 transition-colors focus:border-copper focus:outline-none"
                />
              </li>
            );
          })}
        </ol>
      )}

      {uploading.length > 0 && (
        <div className="mb-4 rounded-[3px] border border-line bg-cream/70 p-3.5">
          <p className="mb-2 flex items-center gap-2 text-sm font-medium text-muted" aria-live="polite">
            <Spinner />
            در حال فرستادن عکس‌ها…
            {progress.total > 1 && ` (${faNum(current)} از ${faNum(progress.total)})`}
          </p>
          <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {uploading.map((item) => (
              <li
                key={item.id}
                className="relative aspect-square overflow-hidden rounded-[2px] bg-surface"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.previewUrl} alt="" className="h-full w-full object-cover opacity-50" />
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="button"
        onClick={openPicker}
        {...dropHandlers}
        className={`flex w-full flex-col items-center justify-center gap-2 rounded-[3px] border border-dashed border-line-strong px-5 py-7 text-center transition-colors ${
          dragOver ? "bg-cream" : "bg-cream/50 hover:bg-cream"
        }`}
      >
        <span className="grid size-10 place-items-center rounded-[3px] bg-surface text-copper border border-line">
          <CameraIcon size={20} />
        </span>
        <span className="font-display text-base font-medium text-espresso">افزودن عکس</span>
        <span className="max-w-sm text-xs leading-6 text-muted">
          <span className="md:hidden">
            {images.length === 0
              ? "از گالری گوشی انتخاب کنید؛ لازم نیست عکس را کوچک کنید."
              : "می‌توانید چند عکس را با هم از گالری گوشی انتخاب کنید."}
          </span>
          <span className="hidden md:inline">
            چند عکس را با هم انتخاب کنید یا بکشید و اینجا بیندازید.
          </span>
        </span>
      </button>
      {fileInput}
      {framingSheet}
    </div>
  );
}
