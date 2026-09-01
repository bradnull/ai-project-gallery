import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "gallery_admin";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

function getAdminSecret(): string | null {
  const secret = process.env.ADMIN_SECRET?.trim();
  return secret ? secret : null;
}

export function isAdminConfigured(): boolean {
  return Boolean(getAdminSecret() && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function cookieToken(secret: string): string {
  return createHmac("sha256", secret).update("ai-project-gallery-admin").digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) {
    const dummy = Buffer.alloc(right.length);
    left.copy(dummy);
    timingSafeEqual(dummy, right);
    return false;
  }
  return timingSafeEqual(left, right);
}

export function adminPasswordMatches(password: string): boolean {
  const secret = getAdminSecret();
  if (!secret) return false;
  return safeEqual(password, secret);
}

export function adminCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  };
}

export function getAdminCookieValue(): string | null {
  const secret = getAdminSecret();
  if (!secret) return null;
  return cookieToken(secret);
}

export async function isAdminSession(): Promise<boolean> {
  const expected = getAdminCookieValue();
  if (!expected) return false;
  const store = await cookies();
  const provided = store.get(ADMIN_COOKIE)?.value;
  if (!provided) return false;
  return safeEqual(provided, expected);
}
