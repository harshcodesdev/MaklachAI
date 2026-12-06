import { NextResponse } from "next/server";
import Stripe from "stripe";
import db from "@/lib/db";
import { getStripe } from "@/lib/stripe";

export async function POST(req: Request) {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
    return new NextResponse("Billing is not configured", { status: 503 });
  }
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(
      await req.text(), req.headers.get("Stripe-Signature") || "", process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch {
    return new NextResponse("Invalid webhook signature", { status: 400 });
  }
  try {
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.payment_status !== "paid") return new NextResponse(null, { status: 200 });
      const userId = session.metadata?.userId;
      const credits = Number(session.metadata?.credits);
      if (!userId || ![100, 500, 2000].includes(credits)) throw new Error("Invalid checkout metadata");
      await db.$transaction(async (tx) => {
        const grant = await tx.stripeCreditGrant.createMany({
          data: { sessionId: session.id, userId, credits }, skipDuplicates: true,
        });
        if (grant.count) await tx.user.update({ where: { id: userId }, data: { credits: { increment: credits } } });
      });
    }
    return new NextResponse(null, { status: 200 });
  } catch (error) {
    console.error("Credit grant failed", error);
    return new NextResponse("Webhook handler failed", { status: 500 });
  }
}
