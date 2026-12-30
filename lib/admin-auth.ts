import { createHmac, timingSafeEqual } from "node:crypto";

export function adminCookieValue() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is not configured");
  const expires = String(Date.now() + 1000 * 60 * 60 * 8);
  const signature = createHmac("sha256", secret).update(expires).digest("hex");
  return `${expires}.${signature}`;
}

export function isAdminCookieValid(value?: string) {
  if (!value || !process.env.ADMIN_SESSION_SECRET) return false;
  const [expires, signature] = value.split(".");
  if (!expires || !signature || Number(expires) < Date.now()) return false;
  const expected = createHmac("sha256", process.env.ADMIN_SESSION_SECRET).update(expires).digest("hex");
  const a = Buffer.from(signature); const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
