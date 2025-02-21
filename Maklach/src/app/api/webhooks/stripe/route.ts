import { headers } from "next/headers"
import { NextResponse } from "next/server"
import Stripe from "stripe"
import db from "@/lib/db"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-01-27.acacia",
})

export async function POST(req: Request) {
  const body = await req.text()
  const signature = (await headers()).get("Stripe-Signature") as string

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (error: any) {
    console.error('Webhook signature verification failed:', error.message)
    return new NextResponse(`Webhook Error: ${error.message}`, { status: 400 })
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session

      // Make sure we have the required metadata
      if (!session.metadata?.userId || !session.metadata?.credits) {
        throw new Error("Missing required metadata")
      }

      const userId = session.metadata.userId
      const credits = parseFloat(session.metadata.credits)

      console.log(`Adding ${credits} credits to user ${userId}`)

      // Update user's credits
      const updatedUser = await db.user.update({
        where: { id: userId },
        data: {
          credits: {
            increment: credits
          }
        },
        select: {
          id: true,
          credits: true
        }
      })

      console.log('Credits updated successfully:', updatedUser)
    }

    return new NextResponse(null, { status: 200 })
  } catch (error: any) {
    console.error('Error processing webhook:', error.stack)
    return new NextResponse('Webhook handler failed', { status: 500 })
  }
} 