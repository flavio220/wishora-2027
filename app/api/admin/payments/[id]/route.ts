import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminCookieValid } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!isAdminCookieValid(request.cookies.get("wishora_admin")?.value)) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const { id } = await context.params;
  const body: unknown = await request.json().catch(() => null);
  const status = typeof body === "object" && body !== null && "status" in body ? body.status : null;
  if (status !== "SUCCESSFUL" && status !== "FAILED") {
    return NextResponse.json({ error: "Décision de paiement invalide." }, { status: 400 });
  }

  const updated = await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({ where: { id }, select: { id: true, wishId: true, plan: true } });
    if (!payment) return false;

    const result = await tx.payment.updateMany({
      where: { id, status: "PENDING", provider: "MANUAL" },
      data: { status }
    });
    if (result.count !== 1) return false;

    if (status === "SUCCESSFUL") {
      await tx.wish.update({ where: { id: payment.wishId }, data: { plan: payment.plan } });
    }
    return true;
  });

  if (!updated) return NextResponse.json({ error: "Cette demande a déjà été traitée ou n'existe plus." }, { status: 409 });
  return NextResponse.json({ success: true });
}
