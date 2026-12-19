"use client";

import Link from "next/link";
import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactElement,
  type TextareaHTMLAttributes,
} from "react";
import { ArrowRightIcon, WarningIcon } from "@/components/admin/icons";

/* Form and layout primitives for the admin panel. Built for a phone first:
   16px inputs (no iOS zoom on focus), 48px controls, a short helper line
   under each label, and errors written next to the field they belong to. */

/** Error red used across the admin (7.9:1 on white). */
export const DANGER = "#a3271b";

export function Field({
  label,
  hint,
  error,
  optional,
  required,
  children,
}: {
  label: string;
  hint?: React.ReactNode;
  error?: string;
  optional?: boolean;
  required?: boolean;
  children: ReactElement;
}) {
  const autoId = useId();
  const child = children as ReactElement<Record<string, unknown>>;
  const id = (child.props.id as string | undefined) ?? autoId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  const control = isValidElement(child)
    ? cloneElement(child, {
        id,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
      })
    : child;

  return (
    <div>
      <label htmlFor={id} className="block text-base font-bold text-espresso">
        {label}
        <FieldMark optional={optional} required={required} />
      </label>
      {hint && (
        <p id={hintId} className="mt-0.5 text-sm leading-6 text-muted">
          {hint}
        </p>
      )}
      <div className="mt-2">{control}</div>
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

/** «(لازم)» / «(اختیاری)» after a label. */
export function FieldMark({ optional, required }: { optional?: boolean; required?: boolean }) {
  if (!optional && !required) return null;
  return (
    <span className="ms-1.5 text-sm font-normal text-muted">
      {required ? "(لازم)" : "(اختیاری)"}
    </span>
  );
}

export function FieldError({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <p
      id={id}
      role="alert"
      className="mt-2 flex items-start gap-1.5 text-sm font-semibold leading-6"
      style={{ color: DANGER }}
    >
      <WarningIcon size={16} className="mt-1 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

const inputClass =
  "block w-full min-h-12 rounded-lg border border-line-strong bg-surface px-3.5 py-2.5 text-base leading-7 text-espresso placeholder:text-[#6e7076] transition-colors focus:border-copper focus:outline-none focus:ring-2 focus:ring-copper/25 aria-[invalid=true]:border-[#a3271b]";

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputClass} ${props.className ?? ""}`} />;
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={4}
      {...props}
      className={`${inputClass} leading-8 ${props.className ?? ""}`}
    />
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
}) {
  const descId = useId();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-describedby={description ? descId : undefined}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-lg border border-line bg-surface px-4 py-4 text-start transition-colors hover:border-line-strong"
    >
      <span>
        <span className="block text-base font-bold">{label}</span>
        {description && (
          <span id={descId} className="mt-0.5 block text-sm leading-6 text-muted">
            {description}
          </span>
        )}
      </span>
      <span
        aria-hidden
        className={`relative h-8 w-[3.25rem] shrink-0 rounded-full transition-colors ${
          checked ? "bg-copper" : "bg-[#8e8b84]"
        }`}
      >
        <span
          className={`absolute top-1 size-6 rounded-full bg-white transition-all ${
            checked ? "start-[1.5rem]" : "start-1"
          }`}
        />
      </span>
    </button>
  );
}

type ButtonVariant = "primary" | "secondary" | "danger" | "danger-solid" | "ghost";

const variants: Record<ButtonVariant, string> = {
  primary:
    "border border-copper bg-copper text-white hover:border-copper-deep hover:bg-copper-deep",
  secondary:
    "border border-line-strong bg-surface text-espresso hover:border-espresso",
  danger:
    "border border-[#a3271b]/45 bg-surface text-[#a3271b] hover:border-[#a3271b] hover:bg-[#a3271b] hover:text-white",
  "danger-solid":
    "border border-[#a3271b] bg-[#a3271b] text-white hover:border-[#861f15] hover:bg-[#861f15]",
  ghost: "border border-transparent text-muted hover:bg-cream hover:text-espresso",
};

export function buttonClass(variant: ButtonVariant = "primary", extra = "") {
  return `inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 py-2 text-base font-bold leading-6 transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${extra}`;
}

export function Button({
  variant = "primary",
  busy,
  children,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  busy?: boolean;
}) {
  return (
    <button
      type="button"
      {...props}
      disabled={props.disabled || busy}
      aria-busy={busy || undefined}
      className={buttonClass(variant, className)}
    >
      {busy && <Spinner />}
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  variant = "primary",
  className,
  children,
  ...props
}: {
  href: string;
  variant?: ButtonVariant;
  className?: string;
  children: React.ReactNode;
  target?: string;
  rel?: string;
  "aria-label"?: string;
}) {
  return (
    <Link href={href} className={buttonClass(variant, className)} {...props}>
      {children}
    </Link>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={`inline-block size-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent ${className ?? ""}`}
      aria-hidden
    />
  );
}

/** A white block that groups related fields, with an optional heading. */
export function Section({
  title,
  description,
  children,
  className,
}: {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-lg border border-line bg-surface p-4 sm:p-6 ${className ?? ""}`}
    >
      {title && (
        <header className="mb-5">
          <h2 className="text-lg font-extrabold leading-8">{title}</h2>
          {description && (
            <p className="mt-0.5 text-sm leading-6 text-muted">{description}</p>
          )}
        </header>
      )}
      {children}
    </section>
  );
}

/** Page title block: optional back link, H1, one plain line, optional action. */
export function PageHeader({
  title,
  lead,
  back,
  action,
}: {
  title: string;
  lead?: React.ReactNode;
  back?: { href: string; label: string };
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6">
      {back && (
        <Link
          href={back.href}
          className="-ms-2 mb-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-base font-semibold text-copper hover:text-copper-deep"
        >
          <ArrowRightIcon size={18} />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold leading-10 md:text-[1.75rem]">{title}</h1>
          {lead && <div className="mt-1 text-base leading-7 text-muted">{lead}</div>}
        </div>
        {action}
      </div>
    </div>
  );
}

/** Save bar that stays at the bottom of the screen while a long form scrolls.
 *  Sits above the phone tab bar (the shell sets --admin-nav-h). */
export function StickyActions({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-[var(--admin-nav-h,0px)] z-20 -mx-4 border-t border-line bg-surface px-4 py-3 sm:mx-0 sm:rounded-lg sm:border">
      <div className="flex gap-3">{children}</div>
    </div>
  );
}

/** Calm notice line (yellow for warnings, blue-grey for information). */
export function Notice({
  tone = "info",
  children,
}: {
  tone?: "info" | "warning";
  children: React.ReactNode;
}) {
  return (
    <p
      className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm leading-7 ${
        tone === "warning"
          ? "border-[#d9b25c] bg-[#fbf3de] text-[#5c4205]"
          : "border-line bg-cream text-espresso"
      }`}
    >
      <WarningIcon size={18} className="mt-1 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

let unsavedForms = 0;

/** True while any mounted admin form has unsaved changes (used by the nav). */
export function hasUnsavedChanges() {
  return unsavedForms > 0;
}

/**
 * Warn before the tab is closed or reloaded while a form has unsaved changes,
 * and let the admin nav ask before it leaves the page (see AdminShell).
 */
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    unsavedForms += 1;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => {
      unsavedForms -= 1;
      window.removeEventListener("beforeunload", handler);
    };
  }, [dirty]);
}
