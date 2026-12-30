export type Plan = "free" | "emotion" | "prestige" | "signature";
export type PaymentMethod = "mtn_momo" | "moov_money" | "celtiis_cash";
export type PaymentStatus = "pending" | "successful" | "failed" | "refunded";

export interface Wish {
  id: string;
  senderName: string;
  recipientName: string;
  message: string;
  templateId: string;
  plan: Plan;
  createdAt: string;
  revealAt?: string;
}

export interface Payment {
  id: string;
  wishId: string;
  amount: number;
  currency: "XOF";
  method: PaymentMethod;
  status: PaymentStatus;
  providerReference?: string;
}
