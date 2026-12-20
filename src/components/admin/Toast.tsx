"use client";

import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { CheckIcon, CloseIcon, WarningIcon } from "@/components/admin/icons";

type ToastKind = "success" | "error";

interface ToastAction {
  label: string;
  href: string;
}

interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
  action?: ToastAction;
}

type ToastFn = (message: string, kind?: ToastKind, action?: ToastAction) => void;

const ToastContext = createContext<{ toast: ToastFn } | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx.toast;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const counter = useRef(0);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback<ToastFn>(
    (message, kind = "success", action) => {
      const id = ++counter.current;
      // One message at a time keeps the screen calm on a phone.
      setItems([{ id, message, kind, action }]);
      // Errors stay until closed so there is time to read them (WCAG 2.2.1).
      if (kind === "success") {
        setTimeout(() => dismiss(id), action ? 7000 : 4500);
      }
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {/* At the top, so it never covers the save bar at the bottom. */}
      <div
        className="pointer-events-none fixed inset-x-0 top-3 z-[100] flex flex-col items-center gap-2 px-3"
        aria-live="polite"
      >
        {items.map((item) => (
          <div
            key={item.id}
            role={item.kind === "error" ? "alert" : "status"}
            className={`pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-[3px] px-4 py-3 text-sm font-medium leading-7 text-white shadow-float backdrop-blur-md ${
              item.kind === "success" ? "bg-inverse/95" : "bg-[#9c281e]/95"
            }`}
          >
            {item.kind === "success" ? (
              <CheckIcon size={20} className="mt-1 shrink-0 text-[#8fd4a0]" />
            ) : (
              <WarningIcon size={20} className="mt-1 shrink-0 text-[#ffc9c0]" />
            )}
            <span className="min-w-0 flex-1">
              {item.message}
              {item.action && (
                <Link
                  href={item.action.href}
                  target="_blank"
                  className="ms-2 whitespace-nowrap text-[#b9d0ff] underline underline-offset-4"
                >
                  {item.action.label}
                </Link>
              )}
            </span>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="بستن پیام"
              className="-my-1.5 -me-2 grid size-11 shrink-0 place-items-center rounded-md transition-colors hover:bg-white/15"
            >
              <CloseIcon size={18} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
