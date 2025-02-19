import { NextResponse } from "next/server";
import db from "@/lib/db";

const ULTRAVOX_API_URL = "https://api.ultravox.ai/api/calls";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const callSid = formData.get('CallSid');

    if (!callSid) {
      return new NextResponse('Missing CallSid', { status: 400 });
    }

    // Find the call record
    const callRecord = await db.callHistory.findFirst({
      where: { callSid: callSid as string }
    });

    if (!callRecord) {
      console.error('No call record found for CallSid:', callSid);
      return new NextResponse('Call record not found', { status: 404 });
    }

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
      console.log("transcriptData", transcriptData);
      messages = transcriptData.results.map((msg: any) => ({
        role: msg.role === 'MESSAGE_ROLE_AGENT' ? 'assistant' : 'user',
        text: msg.text || '',
        timestamp: msg.callStageMessageIndex
      }));
    }
    console.log("messages", messages);
    // Calculate duration and update call history
    const endTime = new Date();
    const durationInSeconds = Math.floor(
      (endTime.getTime() - callRecord.callStartedAt!.getTime()) / 1000
    );
    const durationInMinutes = durationInSeconds / 60;
    const creditsToDeduct = Math.ceil(durationInMinutes * 4) / 4;

    // Update both user credits and call history
    await Promise.all([
      db.user.update({
        where: { id: callRecord.userId! },
        data: {
          credits: { decrement: creditsToDeduct }
        }
      }),
      db.callHistory.update({
        where: { id: callRecord.id },
        data: {
          callEndedAt: endTime,
          callDuration: durationInSeconds,
          transcript: JSON.stringify(messages),
          callAnswered: true
        }
      })
    ]);

    console.log(`Call ended. Duration: ${durationInMinutes}min, Deducted: ${creditsToDeduct} credits`);
    return new NextResponse('OK');
  } catch (error) {
    console.error("Call status webhook error:", error);
    return new NextResponse('Error', { status: 500 });
  }
} 