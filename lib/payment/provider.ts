/**
 * Payment boundary: connect a verified Benin-compatible aggregator here.
 * Never trust a browser redirect as proof of payment. Grant premium access
 * only after a signed webhook or a server-to-server status verification.
 */
import type { PaymentMethod, Plan } from "@/lib/domain";

export interface CheckoutInput {
  wishId: string;
  plan: Exclude<Plan, "free">;
  method: PaymentMethod;
  phoneNumber: string;
}

export interface CheckoutResult {
  provider: string;
  checkoutUrl?: string;
  reference: string;
  status: "pending";
}

export async function createCheckout(_input: CheckoutInput): Promise<CheckoutResult> {
  throw new Error("Le paiement automatique n'est pas configuré. Le paiement manuel reste disponible.");
}

export async function verifyWebhook(_rawBody: string, _signature: string | null): Promise<boolean> {
  // TODO: verify the provider's signature using the server-side webhook secret.
  return false;
}
