"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { CenterIcon } from "@/components/admin/icons";
import { Button } from "@/components/admin/ui";
import { faNum } from "@/lib/fa";
import { FOCUS_CENTER, sanitizeFocus, type FocusPoint } from "@/lib/image-focus";
import type { ImageRef } from "@/lib/types";

/* «تنظیم کادر»: the admin taps the most important spot of a photo, and the
   site's cropped frames (object-fit: cover) keep that spot in view. A sheet
   from the bottom on phones, a centred box on larger screens. Optional: a
   photo nobody touches stays centred, exactly as before. */

/** Arrow keys move the point by this many percent. */
const STEP = 5;

const pct = (n: number) => Math.round(Math.min(100, Math.max(0, n)));

/** Where the point is, in words, for screen readers: «بالا، سمت چپ (۲۰٪ از چپ، ۱۵٪ از بالا)». */
function describe({ x, y }: FocusPoint): string {
  const row = y < 34 ? "بالا" : y > 66 ? "پایین" : "";
  const col = x < 34 ? "سمت چپ" : x > 66 ? "سمت راست" : "";
  const place =
    row && col ? `${row}، ${col}` : row ? `${row}، وسط` : col ? `${col} عکس` : "وسط عکس";
  return `${place} (${faNum(x)}٪ از چپ، ${faNum(y)}٪ از بالا)`;
}

/** Round marker on the chosen spot. `small` is the dot on a list thumbnail. */
export function FocusMarker({ point, small }: { point: FocusPoint; small?: boolean }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-white shadow-[0_0_0_1.5px_rgb(0_0_0/0.4),0_2px_8px_rgb(0_0_0/0.35)] ${
        small ? "size-3 border-2 bg-copper" : "size-9 border-[3px] bg-copper/30"
      }`}
      style={{ left: `${point.x}%`, top: `${point.y}%` }}
    >
      {!small && (
        <span className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
      )}
    </span>
  );
}

/** One small «روی سایت» frame: the photo cropped the way the site crops it. */
function PreviewFrame({
  image,
  position,
  frame,
  caption,
}: {
  image: ImageRef;
  position: string;
  frame: string;
  caption: string;
}) {
  return (
    <figure className="m-0">
      <div className={`relative overflow-hidden rounded-[3px] bg-cream ${frame}`}>
        <Image
          src={image.src}
          alt=""
          fill
          sizes="192px"
          className="object-cover"
          style={{ objectPosition: position }}
        />
      </div>
      <figcaption className="mt-1.5 text-center text-sm leading-6 text-muted">{caption}</figcaption>
    </figure>
  );
}

interface SheetProps {
  image: ImageRef;
  /** Names the photo for screen readers, e.g. «عکس ۲» or «عکس پویا». */
  label?: string;
  /** What to tap, as an example: «مثلاً صورت پویا». */
  example?: string;
  /** Called when a tap, drag or key press ends; undefined = back to the centre. */
  onChange: (focus: FocusPoint | undefined) => void;
  onClose: () => void;
}

export default function FocusSheet({
  image,
  label,
  example = "مثلاً خودِ کمد یا کابینت",
  onChange,
  onClose,
}: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const helpId = useId();
  const [point, setPoint] = useState<FocusPoint>(
    () => sanitizeFocus(image.focus) ?? FOCUS_CENTER,
  );
  const pointRef = useRef(point);
  const dragging = useRef(false);
  const downOnBackdrop = useRef(false);

  // Mounted = open. close() (not unmounting) gives focus back to the button
  // that opened the sheet; the dialog's close event then unmounts it.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  const close = () => dialogRef.current?.close();

  function move(next: FocusPoint, commit: boolean) {
    pointRef.current = next;
    setPoint(next);
    if (commit) onChange(sanitizeFocus(next));
  }

  function fromPointer(e: React.PointerEvent<HTMLElement>): FocusPoint {
    const box = e.currentTarget.getBoundingClientRect();
    return {
      x: pct(((e.clientX - box.left) / box.width) * 100),
      y: pct(((e.clientY - box.top) / box.height) * 100),
    };
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const { x, y } = pointRef.current;
    const next =
      e.key === "ArrowLeft"
        ? { x: pct(x - STEP), y }
        : e.key === "ArrowRight"
          ? { x: pct(x + STEP), y }
          : e.key === "ArrowUp"
            ? { x, y: pct(y - STEP) }
            : e.key === "ArrowDown"
              ? { x, y: pct(y + STEP) }
              : null;
    if (!next) return;
    e.preventDefault();
    move(next, true);
  }

  const ratio = image.width > 0 && image.height > 0 ? image.width / image.height : 4 / 3;
  const position = `${point.x}% ${point.y}%`;
  const centred = point.x === FOCUS_CENTER.x && point.y === FOCUS_CENTER.y;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={helpId}
      onClose={onClose}
      // A tap on the dimmed backdrop closes the sheet, but not the end of a
      // drag that started on the photo and slipped outside it.
      onPointerDown={(e) => {
        downOnBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (downOnBackdrop.current && e.target === e.currentTarget) close();
      }}
      className="inset-x-0 bottom-0 top-auto m-0 max-h-[94dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-[6px] bg-surface p-0 text-espresso shadow-float backdrop:bg-espresso/50 backdrop:backdrop-blur-xs sm:inset-0 sm:m-auto sm:max-h-[92dvh] sm:max-w-xl sm:rounded-[3px]"
    >
      <div className="px-5 pb-5 pt-6 sm:p-8">
        <h2 id={titleId} className="text-lg font-medium leading-8 text-espresso">
          مهم‌ترین قسمت عکس
        </h2>
        <p id={helpId} className="mt-0.5 text-sm leading-6 text-muted">
          روی قسمتی بزنید که حتماً باید دیده شود، {example}. سایت عکس را طوری در قاب می‌گذارد که
          این قسمت بیرون نماند.
          <span className="hidden md:inline"> با کلیدهای جهت‌نما هم می‌شود جابه‌جایش کرد.</span>
        </p>

        <div
          role="slider"
          tabIndex={0}
          autoFocus
          aria-label={label ? `مهم‌ترین قسمت ${label}` : "مهم‌ترین قسمت عکس"}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={point.x}
          aria-valuetext={describe(point)}
          onKeyDown={onKeyDown}
          onPointerDown={(e) => {
            if (e.pointerType === "mouse" && e.button !== 0) return;
            e.preventDefault(); // no image drag or text selection on desktop
            e.currentTarget.focus({ preventScroll: true });
            e.currentTarget.setPointerCapture(e.pointerId);
            dragging.current = true;
            move(fromPointer(e), false);
          }}
          onPointerMove={(e) => {
            if (dragging.current) move(fromPointer(e), false);
          }}
          onPointerUp={(e) => {
            if (!dragging.current) return;
            dragging.current = false;
            move(fromPointer(e), true);
          }}
          onPointerCancel={() => {
            if (!dragging.current) return;
            dragging.current = false;
            move(pointRef.current, true);
          }}
          className="relative mx-auto mt-4 cursor-crosshair touch-none select-none rounded-xl bg-cream outline-none focus-visible:ring-[3px] focus-visible:ring-espresso-2 focus-visible:ring-offset-[3px]"
          // The box has the photo's own shape, so every spot of it is the photo;
          // on a phone it never takes more than ~40% of the screen height.
          style={{ aspectRatio: ratio, width: `min(100%, calc(40svh * ${ratio.toFixed(4)}))` }}
        >
          <Image
            src={image.src}
            alt=""
            fill
            sizes="(min-width: 640px) 528px, 100vw"
            draggable={false}
            className="pointer-events-none rounded-xl object-cover"
          />
          <FocusMarker point={point} />
        </div>

        <p className="mt-5 text-sm font-medium leading-6 text-espresso">در سایت این‌طور دیده می‌شود:</p>
        <div className="mt-2 flex items-end justify-center gap-4 sm:gap-6">
          <PreviewFrame
            image={image}
            position={position}
            frame="aspect-[4/5] w-24 sm:w-28"
            caption="قاب عمودی"
          />
          <PreviewFrame
            image={image}
            position={position}
            frame="aspect-[4/3] w-40 sm:w-[11.667rem]"
            caption="قاب افقی"
          />
        </div>

        <div className="mt-5 flex gap-3">
          <Button onClick={close} className="flex-1 text-base">
            تمام شد
          </Button>
          <Button variant="secondary" onClick={() => move(FOCUS_CENTER, true)} disabled={centred}>
            <CenterIcon size={18} />
            وسط عکس
          </Button>
        </div>
        <p className="mt-2.5 text-center text-sm leading-6 text-muted">
          آخر کار «ذخیره» را بزنید تا روی سایت برود.
        </p>
      </div>
    </dialog>
  );
}
