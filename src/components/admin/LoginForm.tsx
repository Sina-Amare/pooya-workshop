"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "@/components/admin/icons";
import { Button, FieldError } from "@/components/admin/ui";
import { enNum } from "@/lib/fa";

const NETWORK_ERROR = "اینترنت وصل نیست یا سایت جواب نمی‌دهد. کمی بعد دوباره امتحان کنید.";

/** Try one password. Plain fetch on purpose: a wrong password (401) must
 *  show a message here, not reload the page like the panel's API helper does. */
async function tryLogin(password: string): Promise<{ ok: boolean; status: number; error?: string }> {
  const response = await fetch("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  let error: string | undefined;
  if (!response.ok) {
    try {
      error = ((await response.json()) as { error?: string }).error;
    } catch {
      // not JSON
    }
  }
  return { ok: response.ok, status: response.status, error };
}

export default function LoginForm({
  defaultPasswordHint,
}: {
  defaultPasswordHint: boolean;
}) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!password) {
      setError("رمز را بنویسید.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      let result = await tryLogin(password);
      // Typed on a Persian keyboard? Digits come out as ۱۲۳: try them as 123 too.
      const latin = enNum(password);
      if (!result.ok && result.status === 401 && latin !== password) {
        result = await tryLogin(latin);
      }
      if (result.ok) {
        router.push("/admin/projects");
        router.refresh();
        return;
      }
      setError(
        result.status === 401
          ? "رمز اشتباه است. دوباره بنویسید. اگر رمز درست است، ببینید صفحه‌کلید روی انگلیسی باشد."
          : result.error || NETWORK_ERROR,
      );
    } catch {
      setError(NETWORK_ERROR);
    }
    setBusy(false);
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="rounded-lg border border-line bg-surface p-5 sm:p-6"
    >
      <label htmlFor="admin-password" className="block text-base font-bold">
        رمز
      </label>
      <div className="relative mt-2">
        <input
          id="admin-password"
          type={visible ? "text" : "password"}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError("");
          }}
          autoFocus
          autoComplete="current-password"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          placeholder={defaultPasswordHint ? "admin" : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "login-error" : undefined}
          dir="ltr"
          className="block min-h-12 w-full rounded-lg border border-line-strong bg-surface py-2.5 pe-3.5 ps-14 text-base text-ink placeholder:text-[#6e7076] focus:border-copper focus:outline-none focus:ring-2 focus:ring-copper/25 aria-[invalid=true]:border-[#a3271b]"
        />
        {/* In the ltr field the eye sits on the left edge (start). */}
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "پنهان کردن رمز" : "نشان دادن رمز"}
          aria-pressed={visible}
          className="absolute inset-y-0 left-0 grid w-12 place-items-center rounded-l-lg text-ink-2 hover:text-ink"
        >
          {visible ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
        </button>
      </div>
      {error && <FieldError id="login-error">{error}</FieldError>}
      <Button type="submit" busy={busy} className="mt-5 w-full text-lg">
        ورود
      </Button>
    </form>
  );
}
