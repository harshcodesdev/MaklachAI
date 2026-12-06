import { validTwilioWebhook } from "@/lib/twilio-webhook";
import { NextResponse } from "next/server";
import db from "@/lib/db";

const ULTRAVOX_API_URL = "https://api.ultravox.ai/api/calls";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    if (!await validTwilioWebhook(request, formData)) return new NextResponse("Forbidden", { status: 403 });
    const callSid = formData.get('CallSid');

    if (!callSid) {
      return new NextResponse('Missing CallSid', { status: 400 });
    }

    if (formData.get("StreamEvent") !== "stream-stopped") return new NextResponse("OK");

    // Find the call record
    const callRecord = await db.callHistory.findFirst({
      where: { callSid: callSid as string }
    });

    if (!callRecord) {
      console.error('No call record found for CallSid:', callSid);
      return new NextResponse('Call record not found', { status: 404 });
    }

    if (callRecord.callEndedAt) return new NextResponse("OK");

    // Fetch transcript from Ultravox
    const options = {
      method: 'GET',
      headers: {
        'X-API-Key': process.env.ULTRAVOX_API_KEY!,
        'Content-Type': 'application/json',
      },
    };

    const transcriptResponse = await fetch(
      `${ULTRAVOX_API_URL}/${callRecord.ultravoxCallId}/messages`,
      options
    );

    let messages = [];
    if (transcriptResponse.ok) {
      const transcriptData = await transcriptResponse.json();

      messages = transcriptData.results.map((msg: any) => ({
        role: msg.role === 'MESSAGE_ROLE_AGENT' ? 'assistant' : 'user',
        text: msg.text || '',
        timestamp: msg.callStageMessageIndex
      }));
    }

    // Calculate duration and update call history
    const endTime = new Date();
    const durationInSeconds = Math.floor(
      (endTime.getTime() - callRecord.callStartedAt!.getTime()) / 1000
    );
    const durationInMinutes = durationInSeconds / 60;
    const creditsToDeduct = Math.ceil(durationInMinutes * 4) / 4;

    await db.$transaction(async (tx) => {
      const claimed = await tx.callHistory.updateMany({
        where: { id: callRecord.id, callEndedAt: null },
        data: { callEndedAt: endTime, callDuration: durationInSeconds, transcript: messages, callAnswered: true },
      });
      if (claimed.count && callRecord.userId) await tx.$executeRaw`
        UPDATE users SET credits = GREATEST(0, credits - ${creditsToDeduct}), "updatedAt" = NOW()
        WHERE id = ${callRecord.userId}
      `;
    });

    return new NextResponse('OK');
  } catch (error) {
    console.error("Call status webhook error:", error);
    return new NextResponse('Error', { status: 500 });
  }
} 