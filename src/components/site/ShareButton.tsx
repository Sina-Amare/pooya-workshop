"use client";

import { useEffect, useRef, useState } from "react";

type Status = "idle" | "copied" | "failed";

const MESSAGES: Record<Exclude<Status, "idle">, string> = {
  copied: "لینک کپی شد",
  failed: "لینک کپی نشد؛ از نوار آدرس کپی کنید.",
};

interface Props {
  className?: string;
}

/**
 * «اشتراک‌گذاری»: opens the phone's share sheet (Web Share API) with this
 * page's link. Where there is no share sheet (desktop, some in-app browsers)
 * it copies the link and says so in a small note under the button.
 */
export default function ShareButton({ className }: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function flash(next: Exclude<Status, "idle">) {
    window.clearTimeout(timer.current);
    setStatus(next);
    timer.current = window.setTimeout(() => setStatus("idle"), next === "copied" ? 2500 : 6000);
  }

  async function onClick() {
    const link = new URL(window.location.href);
    link.hash = "";
    const url = link.toString();

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: document.title, url });
        return;
      } catch (err) {
        // The visitor closed the share sheet: nothing to do.
        if (err instanceof DOMException && err.name === "AbortError") return;
        // Share refused (e.g. not allowed in this browser): copy instead.
      }
    }
    flash((await copyText(url)) ? "copied" : "failed");
  }

  return (
    <div className={`relative shrink-0 ${className ?? ""}`}>
      <button
        type="button"
        onClick={onClick}
        className="inline-flex min-h-11 items-center gap-2 rounded-btn border-2 border-ink px-3.5 text-sm font-bold text-ink transition-colors hover:bg-ink hover:text-white active:scale-[0.985]"
      >
        <ShareIcon />
        اشتراک‌گذاری
      </button>
      {/* Always in the DOM so screen readers announce the change. */}
      <p role="status" className="absolute end-0 top-full z-10 mt-2">
        {status !== "idle" && (
          <span className="block w-max max-w-[15rem] rounded-[6px] bg-ink px-3 py-2 text-sm leading-6 font-semibold text-white">
            {MESSAGES[status]}
          </span>
        )}
      </p>
    </div>
  );
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the old way (some in-app browsers block the clipboard API).
  }
  try {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.top = "0";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    field.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy");
    field.remove();
    return ok;
  } catch {
    return false;
  }
}

function ShareIcon() {
  return (
    <svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
    </svg>
  );
}
