import Stripe from "stripe";

export interface CheckoutSessionDTO {
  id: string;
  status: "open" | "complete" | "expired";
  amount_total: number;
  currency: string;
  customer: string | null;
  payment_intent_id: string;
}

export interface PaymentIntentDTO {
  id: string;
  status: Stripe.PaymentIntent.Status;
  amount: number;
  currency: string;
  charges: {
    id: string;
    amount: number;
    receipt_url: string | null;
    payment_method: string | null;
  }[];
}

export interface GetSessionResponse {
  session: CheckoutSessionDTO;
  paymentIntent: PaymentIntentDTO;
}

export interface StripeFee {
  fee: number;
  net: number;
}