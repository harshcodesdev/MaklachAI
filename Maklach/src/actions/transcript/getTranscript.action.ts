'use server';
import { auth } from "@/lib/auth";

import  db  from '@/lib/db';

interface TranscriptResponse {
  success: boolean;
  data?: any;
  error?: string;
}

export async function getTranscript(callId: string): Promise<TranscriptResponse> {
  try {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: "Unauthorized" };
    const callHistory = await db.callHistory.findUnique({
      where: {
        id: callId,
        userId: session.user.id,
      },
      select: {
        transcript: true,
      },
    });

    if (!callHistory?.transcript) {
      return {
        success: false,
        error: 'Transcript not found',
      };
    }

    return {
      success: true,
      data: callHistory.transcript,
    };
  } catch (error) {
    console.error('Error fetching transcript:', error);
    return {
      success: false,
      error: 'Failed to fetch transcript',
    };
  }
}
