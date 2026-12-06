import Stripe from "stripe";
export function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("Credit purchases are not configured");
  return new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2025-01-27.acacia", typescript: true });
}
