import "server-only";
import { NextResponse } from "next/server";
import { isAuthenticated } from "./auth";
import { storageMode } from "./storage";

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

/** Guard for admin API routes: returns a response to short-circuit with, or null. */
export async function guardAdmin(): Promise<NextResponse | null> {
  if (!(await isAuthenticated())) {
    return jsonError("برای ادامه، دوباره وارد شوید.", 401);
  }
  if (storageMode() === "readonly") {
    return jsonError(
      "این نسخه از سایت فقط برای دیدن است و تغییرها ذخیره نمی‌شود.",
      503,
    );
  }
  return null;
}
