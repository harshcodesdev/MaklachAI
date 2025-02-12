import { NextResponse } from "next/server"
import db  from "@/lib/db"
import { headers } from "next/headers"

export async function POST(request: Request) {
  try {
    // Verify webhook authenticity

    console.log("webhook route.ts")
    const timestamp =  (await headers()).get("X-Ultravox-Webhook-Timestamp")
    const signature =  (await headers()).get("X-Ultravox-Webhook-Signature")
    
    if (!timestamp || !signature) {
      return NextResponse.json({ error: "Missing headers" }, { status: 400 })
    }

    const body = await request.json()
    console.log('Ultravox webhook received:', body)

    // The payload contains a call object according to docs
    const { call } = body
    const userId = call.metadata?.userId

    if (!userId) {
      console.error('No userId in metadata:', call)
      return NextResponse.json({ error: "No userId found" }, { status: 400 })
    }

    switch (call.status) {
      case 'started':
        await db.callHistory.update({
          where: { ultravoxCallId: call.id },
          data: { callStartedAt: new Date() }
        })
        break

      case 'in_progress':
        // Only deduct credits every 15 seconds
        if (call.duration && call.duration % 15 === 0) {
          const user = await db.user.findUnique({
            where: { id: userId },
            select: { credits: true }
          })

          if (!user || user.credits < 0.25) {
            // End call if insufficient credits
            await fetch(`https://api.ultravox.ai/api/calls/${call.id}/end`, {
              method: 'POST',
              headers: {
                'X-API-Key': process.env.ULTRAVOX_API_KEY!,
                'Content-Type': 'application/json'
              }
            })
            return NextResponse.json({ error: "Insufficient credits" }, { status: 400 })
          }

          await db.user.update({
            where: { id: userId },
            data: {
              credits: {
                decrement: 0.25
              }
            }
          })
          console.log(`Deducted 0.25 credits at ${call.duration} seconds`)
        }
        break

      case 'ended':
        await db.callHistory.update({
          where: { ultravoxCallId: call.id },
          data: {
            callEndedAt: new Date(),
            callDuration: call.duration
          }
        })
        break
    }

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error) {
    console.error('Error processing Ultravox webhook:', error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
} 