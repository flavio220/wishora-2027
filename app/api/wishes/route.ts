import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createWishSchema } from "@/lib/validation";

export const runtime = "nodejs";

const recentRequests = new Map<string, number[]>();
function allowed(ip: string) {
  const now = Date.now();
  const recent = (recentRequests.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 12) return false;
  recent.push(now);
  recentRequests.set(ip, recent);
  return true;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!allowed(ip)) {
    return NextResponse.json({ error: "Trop de créations en peu de temps. Réessayez dans une minute." }, { status: 429 });
  }

  try {
    const payload: unknown = await request.json();
    const parsed = createWishSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json({ error: "Vérifiez les champs : noms et message requis." }, { status: 400 });
    }

    const slug = randomBytes(9).toString("base64url");
    const manageToken = randomBytes(32).toString("base64url");
    const manageTokenHash = createHash("sha256").update(manageToken).digest("hex");
    const paid = parsed.data.plan !== "FREE";
    const amount = parsed.data.plan === "PRESTIGE" ? 1000 : 500;
    const wish = await prisma.$transaction(async (tx) => {
      const createdWish = await tx.wish.create({
        data: {
          slug,
          manageTokenHash,
          senderName: parsed.data.senderName,
          recipientName: parsed.data.recipientName,
          message: parsed.data.message,
          templateId: parsed.data.templateId,
          plan: paid ? "PENDING" : "FREE"
        },
        select: { id: true, slug: true, createdAt: true }
      });
      if (paid) {
        await tx.payment.create({
          data: {
            wishId: createdWish.id,
            amount,
            method: parsed.data.paymentMethod!,
            plan: parsed.data.plan,
            provider: "MANUAL",
            providerReference: parsed.data.paymentReference!
          }
        });
      }
      return createdWish;
    });

    const base = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
    return NextResponse.json({
      ...(paid ? {} : { slug: wish.slug, shareUrl: `${base}/v/${wish.slug}` }),
      manageUrl: `${base}/gerer/${wish.slug}?token=${manageToken}`,
      pendingPayment: paid
    }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "Cette référence de transaction a déjà été soumise." }, { status: 409 });
    }
    return NextResponse.json({ error: "Impossible d'enregistrer ce vœu pour le moment. Vérifiez la configuration de la base de données." }, { status: 500 });
  }
}
