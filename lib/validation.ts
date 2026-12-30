import { z } from "zod";

export const createWishSchema = z.object({
  senderName: z.string().trim().min(1).max(60),
  recipientName: z.string().trim().min(1).max(60),
  message: z.string().trim().min(5).max(450),
  templateId: z.enum(["midnight", "fireworks", "love"]),
  plan: z.enum(["FREE", "EMOTION", "PRESTIGE"]).default("FREE"),
  paymentMethod: z.enum(["mtn_momo", "celtiis_cash"]).optional(),
  paymentReference: z.string().trim().min(4).max(100).optional()
}).superRefine((value, context) => {
  if (value.plan !== "FREE" && (!value.paymentMethod || !value.paymentReference)) {
    context.addIssue({ code: "custom", message: "Le moyen de paiement et la référence sont requis pour une offre payante." });
  }
});

export const templates = {
  midnight: { name: "Minuit doré", tone: "gold" },
  fireworks: { name: "Nuit d'étoiles", tone: "blue" },
  love: { name: "À ceux qu'on aime", tone: "rose" }
} as const;
