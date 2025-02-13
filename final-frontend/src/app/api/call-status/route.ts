import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const streamEvent = formData.get('StreamEvent');
    const callSid = formData.get('CallSid');
    const timestamp = formData.get('Timestamp');

    if (!callSid) {
      return new NextResponse('Missing CallSid', { status: 400 });
    }

    // First find the call record
    const callRecord = await db.callHistory.findFirst({
      where: { callSid: callSid as string }
    });

    if (!callRecord) {
      console.error('No call record found for CallSid:', callSid);
      return new NextResponse('Call record not found', { status: 404 });
    }

    switch (streamEvent) {
      case 'stream-started':
        await db.callHistory.update({
          where: { id: callRecord.id }, // Use record's ID instead of callSid
          data: {
            callStartedAt: new Date(timestamp as string),
            callAnswered: true
          }
        });
        break;

      case 'stream-stopped':
        if (callRecord.callStartedAt && callRecord.userId) {
          const startTime = new Date(callRecord.callStartedAt);
          const endTime = new Date(timestamp as string);
          const durationInSeconds = (endTime.getTime() - startTime.getTime()) / 1000;
          const durationInMinutes = durationInSeconds / 60;
          const creditsToDeduct = Math.ceil(durationInMinutes * 4) / 4;

          await Promise.all([
            db.user.update({
              where: { id: callRecord.userId },
              data: {
                credits: { decrement: creditsToDeduct }
              }
            }),
            db.callHistory.update({
              where: { id: callRecord.id }, // Use record's ID instead of callSid
              data: {
                callEndedAt: endTime,
                callDuration: durationInSeconds
              }
            })
          ]);

          console.log(`Call ended. Duration: ${durationInMinutes}min, Deducted: ${creditsToDeduct} credits`);
        }
        break;
    }

    return new NextResponse('OK');
  } catch (error) {
    console.error("Call status webhook error:", error);
    return new NextResponse('Error', { status: 500 });
  }
} 