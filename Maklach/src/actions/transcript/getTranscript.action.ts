'use server';

import  db  from '@/lib/db';

interface TranscriptResponse {
  success: boolean;
  data?: any;
  error?: string;
}

export async function getTranscript(callId: string): Promise<TranscriptResponse> {
  try {
    const callHistory = await db.callHistory.findUnique({
      where: {
        id: callId,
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