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

/** Muted terracotta error tone (7.2:1 on chalk surface). */
export const DANGER = "#a83226";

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
      <label htmlFor={id} className="font-display block text-[0.9375rem] font-medium text-espresso">
        {label}
        <FieldMark optional={optional} required={required} />
      </label>
      {hint && (
        <p id={hintId} className="mt-1 text-xs leading-6 text-muted sm:text-sm">
          {hint}
        </p>
      )}
      <div className="mt-2">{control}</div>
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

export function FieldMark({ optional, required }: { optional?: boolean; required?: boolean }) {
  if (!optional && !required) return null;
  return (
    <span className="ms-1.5 text-xs font-normal text-muted">
      {required ? "(لازم)" : "(اختیاری)"}
    </span>
  );
}

export function FieldError({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <p
      id={id}
      role="alert"
      className="mt-2 flex items-start gap-1.5 text-sm font-medium leading-6"
      style={{ color: DANGER }}
    >
      <WarningIcon size={16} className="mt-1 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

/** Flat tinted daylight input (subtle bottom accent on focus, zero boxy outline). */
const inputClass =
  "block w-full min-h-11 rounded-[3px] border-0 border-b border-line-strong bg-cream/70 px-3.5 py-2.5 text-base leading-7 text-espresso placeholder:text-muted/60 transition-colors duration-200 focus:border-espresso-2 focus:bg-surface focus:outline-none aria-[invalid=true]:border-[#a83226] aria-[invalid=true]:bg-[#a83226]/[0.05]";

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
      className="flex w-full items-center justify-between gap-4 rounded-[3px] border border-line bg-surface px-5 py-4 text-start transition-colors duration-200 hover:border-line-strong"
    >
      <span>
        <span className="block text-base font-medium text-espresso">{label}</span>
        {description && (
          <span id={descId} className="mt-0.5 block text-sm leading-6 text-muted">
            {description}
          </span>
        )}
      </span>
      <span
        aria-hidden
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-250 ${
          checked ? "bg-espresso-2" : "bg-[#cfcdc7]"
        }`}
      >
        <span
          className={`absolute top-1 size-5 rounded-full bg-white shadow-sm transition-all duration-250 ease-atelier ${
            checked ? "start-6" : "start-1"
          }`}
        />
      </span>
    </button>
  );
}

type ButtonVariant = "primary" | "secondary" | "danger" | "danger-solid" | "ghost";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-espresso-2 text-surface hover:bg-copper",
  secondary: "bg-cream text-espresso hover:bg-cream-hover",
  danger: "bg-[#a83226]/10 text-[#a83226] hover:bg-[#a83226] hover:text-white",
  "danger-solid": "bg-[#a83226] text-white hover:bg-[#8a261c]",
  ghost: "bg-transparent text-muted hover:bg-cream hover:text-espresso",
};

export function buttonClass(variant: ButtonVariant = "primary", extra = "") {
  return `inline-flex min-h-10 items-center justify-center gap-2 rounded-[3px] px-5 py-2 font-display text-[0.90625rem] font-medium leading-6 transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-45 ${variants[variant]} ${extra}`;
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

/** Elevated soft satin-paper workspace panel (zero rectangular border). */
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
      className={`rounded-[3px] border border-line bg-surface p-5 sm:p-7 ${className ?? ""}`}
    >
      {title && (
        <header className="mb-6 border-b border-line pb-3.5">
          <h2 className="font-display text-lg font-medium leading-8 text-espresso">{title}</h2>
          {description && (
            <p className="mt-1 text-sm leading-6 text-muted">{description}</p>
          )}
        </header>
      )}
      {children}
    </section>
  );
}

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
    <div className="mb-7">
      {back && (
        <Link
          href={back.href}
          className="-ms-2 mb-2 inline-flex min-h-10 items-center gap-2 px-2 font-display text-sm font-medium text-copper transition-colors hover:text-espresso"
        >
          <ArrowRightIcon size={16} />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-semibold leading-10 text-espresso md:text-[1.85rem]">
            {title}
          </h1>
          {lead && <div className="mt-1 text-sm leading-7 text-muted">{lead}</div>}
        </div>
        {action}
      </div>
    </div>
  );
}

export function StickyActions({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-[var(--admin-nav-h,0px)] z-20 -mx-4 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur-md sm:mx-0 sm:px-0">
      <div className="flex gap-2.5">{children}</div>
    </div>
  );
}

export function Notice({
  tone = "info",
  children,
}: {
  tone?: "info" | "warning";
  children: React.ReactNode;
}) {
  return (
    <p
      className={`flex items-start gap-2.5 rounded-[3px] border border-line px-4 py-3 text-sm leading-7 ${
        tone === "warning"
          ? "bg-[#f3ead6] text-[#564112]"
          : "bg-cream/65 text-muted"
      }`}
    >
      <WarningIcon size={17} className="mt-1 shrink-0 text-copper" />
      <span>{children}</span>
    </p>
  );
}

let unsavedForms = 0;

export function hasUnsavedChanges() {
  return unsavedForms > 0;
}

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
