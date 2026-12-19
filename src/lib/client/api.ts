"use client";

/** JSON fetch wrapper: throws Error with a Persian message the UI can show directly. */
export async function apiFetch<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      headers:
        options.body instanceof FormData
          ? undefined
          : { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error("اینترنت وصل نیست یا سایت جواب نمی‌دهد. کمی بعد دوباره امتحان کنید.");
  }

  if (response.status === 401) {
    window.location.href = "/admin/login";
    throw new Error("برای ادامه، دوباره وارد شوید.");
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    // Non-JSON response body.
  }

  if (!response.ok) {
    const message =
      (data as { error?: string } | null)?.error ?? "کار انجام نشد. دوباره امتحان کنید.";
    throw new Error(message);
  }
  return data as T;
}
