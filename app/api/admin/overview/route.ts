import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminCookieValid } from "@/lib/admin-auth";

export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  if (!isAdminCookieValid(request.cookies.get("wishora_admin")?.value)) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  const [total, last24h, views, payments, wishes, pendingPayments] = await Promise.all([
    prisma.wish.count(),
    prisma.wish.count({ where: { createdAt: { gte: new Date(Date.now() - 86400000) } } }),
    prisma.wish.aggregate({ _sum: { views: true } }),
    prisma.payment.aggregate({ where: { status: "SUCCESSFUL" }, _sum: { amount: true }, _count: true }),
    prisma.wish.findMany({ orderBy: { createdAt: "desc" }, take: 50, select: { slug: true, senderName: true, recipientName: true, plan: true, views: true, createdAt: true } }),
    prisma.payment.findMany({
      where: { status: "PENDING", provider: "MANUAL" },
      orderBy: { createdAt: "asc" },
      take: 100,
      select: { id: true, amount: true, method: true, plan: true, providerReference: true, createdAt: true, wish: { select: { slug: true, senderName: true, recipientName: true } } }
    })
  ]);
  return NextResponse.json({ stats: { total, last24h, views: views._sum.views ?? 0, revenueXof: payments._sum.amount ?? 0, successfulPayments: payments._count }, wishes, pendingPayments });
}
