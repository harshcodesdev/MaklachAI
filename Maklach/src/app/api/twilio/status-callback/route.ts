import { validTwilioWebhook } from "@/lib/twilio-webhook";
import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    if (!await validTwilioWebhook(request, formData)) return new NextResponse("Forbidden", { status: 403 });
    const callSid = formData.get('CallSid') as string;
    const callStatus = formData.get('CallStatus') as string;
    const duration = formData.get('CallDuration') as string;

    if (!callSid) {
      return NextResponse.json({ error: 'CallSid is required' }, { status: 400 });
    }

    // Update call history with actual call status
    await db.callHistory.update({
      where: { callSid },
      data: {
        callAnswered: callStatus === 'completed',
        callDuration: duration ? parseInt(duration) : 0
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Status callback error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 