import { createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

function validToken(token: string, stored: string) {
  const candidate = Buffer.from(createHash("sha256").update(token).digest("hex"));
  const expected = Buffer.from(stored);
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

export async function GET(request: NextRequest, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const token = request.nextUrl.searchParams.get("token") || "";
  if (token.length < 40) return NextResponse.json({ error: "Lien de gestion invalide." }, { status: 403 });
  const wish = await prisma.wish.findUnique({
    where: { slug },
    include: { payments: { orderBy: { createdAt: "desc" }, take: 1, select: { amount: true, method: true, plan: true, status: true } } }
  });
  if (!wish || !validToken(token, wish.manageTokenHash)) return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  const payment = wish.payments[0];
  return NextResponse.json({ wish: { slug: wish.slug, senderName: wish.senderName, recipientName: wish.recipientName, message: wish.message, templateId: wish.templateId, plan: wish.plan, createdAt: wish.createdAt, views: wish.views, paymentStatus: payment?.status ?? null, paymentPlan: payment?.plan ?? null, paymentAmount: payment?.amount ?? null, paymentMethod: payment?.method ?? null } });
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const token = request.nextUrl.searchParams.get("token") || "";
  if (token.length < 40) return NextResponse.json({ error: "Lien de gestion invalide." }, { status: 403 });
  const wish = await prisma.wish.findUnique({ where: { slug } });
  if (!wish || !validToken(token, wish.manageTokenHash)) return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  await prisma.wish.delete({ where: { slug } });
  return NextResponse.json({ success: true });
}
