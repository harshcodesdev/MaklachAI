import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getStripe } from "@/lib/stripe"
import { creditsForPrice } from "@/lib/billing"

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const body = await request.json()
    const { priceId } = body
    const credits = creditsForPrice(priceId)
    if (!credits) return NextResponse.json({ error: "Invalid credit package" }, { status: 400 })

    const stripeSession = await getStripe().checkout.sessions.create({
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?canceled=true`,
      mode: "payment",
      metadata: {
        userId: session.user.id,
        credits: credits.toString(),
      },
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
    })

    return NextResponse.json({ url: stripeSession.url })
  } catch (error) {
    console.error("Error creating checkout session:", error)
    return new NextResponse("Error creating checkout session", { status: 500 })
  }
}