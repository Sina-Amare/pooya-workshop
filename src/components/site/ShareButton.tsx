"use client";

import { useEffect, useRef, useState } from "react";
import { ShareIcon } from "@/components/site/SiteIcons";

type Status = "idle" | "copied" | "failed";

const MESSAGES: Record<Exclude<Status, "idle">, string> = {
  copied: "لینک کپی شد",
  failed: "لینک کپی نشد. آن را از نوار آدرس مرورگر کپی کنید.",
};

interface Props {
  className?: string;
}

/**
 * «اشتراک‌گذاری» (spec §5.11): an outline `btn` with the share icon. It opens
 * the phone's share sheet (Web Share API) with this page's title and link.
 * Where there is no share sheet (desktop, some in-app browsers) it copies the
 * link and says so in a quiet toast at the bottom centre of the screen
 * (role="status", «لینک کپی شد», 2.5s; on failure a hint for 6s).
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
    <>
      <button type="button" onClick={onClick} className={`btn ${className ?? ""}`}>
        <ShareIcon />
        اشتراک‌گذاری
      </button>
      {/* Always in the DOM so screen readers announce the change. */}
      <p
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(1.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-margin"
      >
        {status !== "idle" && (
          <span className="toast-in block max-w-[22rem] rounded-[3px] border border-hair bg-inverse px-5 py-2.5 text-small font-medium text-inverse-fg shadow-float">
            {MESSAGES[status]}
          </span>
        )}
      </p>
    </>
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
