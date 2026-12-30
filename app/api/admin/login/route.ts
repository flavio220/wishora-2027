import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { adminCookieValue } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  const { password } = await request.json().catch(() => ({ password: "" }));
  const configured = process.env.ADMIN_PASSWORD || "";
  const supplied = typeof password === "string" ? password : "";
  const a = Buffer.from(supplied); const b = Buffer.from(configured);
  if (!configured || a.length !== b.length || !timingSafeEqual(a, b)) {
    return NextResponse.json({ error: "Identifiants incorrects." }, { status: 401 });
  }
  const response = NextResponse.json({ success: true });
  response.cookies.set("wishora_admin", adminCookieValue(), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 60 * 60 * 8 });
  return response;
}
