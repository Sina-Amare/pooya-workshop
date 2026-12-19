"use client";

import { useEffect, useId, useRef } from "react";
import { Button } from "@/components/admin/ui";

interface Props {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** "danger" for deleting, "neutral" for leaving a form etc. */
  tone?: "danger" | "neutral";
  confirmDisabled?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/**
 * Native <dialog>-based confirm: focus moves in on open and returns on close,
 * Escape closes, and the background is inert, all provided by the platform.
 */
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "بله، حذف شود",
  cancelLabel = "انصراف",
  tone = "danger",
  confirmDisabled,
  busy,
  onConfirm,
  onClose,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={descId}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg bg-surface p-5 text-espresso shadow-[var(--shadow-card-lg)] backdrop:bg-espresso/50 sm:p-6"
    >
      <h2 id={titleId} className="text-lg font-extrabold leading-8">
        {title}
      </h2>
      <p id={descId} className="mt-2 text-base leading-7 text-muted">
        {description}
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        {!confirmDisabled && (
          <Button
            variant={tone === "danger" ? "danger-solid" : "primary"}
            busy={busy}
            onClick={onConfirm}
            className="sm:flex-1"
          >
            {confirmLabel}
          </Button>
        )}
        <Button variant="secondary" onClick={onClose} className="sm:flex-1" autoFocus>
          {confirmDisabled ? "باشه" : cancelLabel}
        </Button>
      </div>
    </dialog>
  );
}
