import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  if (!/^[A-Za-z0-9_-]{8,32}$/.test(slug)) {
    return NextResponse.json({ error: "Vœu introuvable." }, { status: 404 });
  }

  try {
    const wish = await prisma.wish.findUnique({
      where: { slug },
      select: {
        slug: true, senderName: true, recipientName: true, message: true,
        templateId: true, plan: true, createdAt: true, revealAt: true, expiresAt: true
      }
    });
    if (!wish || (wish.expiresAt && wish.expiresAt < new Date())) {
      return NextResponse.json({ error: "Ce vœu n'existe plus ou a expiré." }, { status: 404 });
    }
    if (wish.plan === "PENDING") {
      return NextResponse.json({ error: "Ce vœu sera disponible après vérification du paiement." }, { status: 404 });
    }
    if (wish.revealAt && wish.revealAt > new Date()) {
      return NextResponse.json({ locked: true, revealAt: wish.revealAt }, { status: 200 });
    }
    await prisma.wish.update({ where: { slug }, data: { views: { increment: 1 } } });
    return NextResponse.json({ wish });
  } catch {
    return NextResponse.json({ error: "Service temporairement indisponible." }, { status: 503 });
  }
}
