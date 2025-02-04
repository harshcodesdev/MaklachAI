"use server"

import { auth } from "@/lib/auth"
import { USER_NOT_AUTHENTICATED } from "@/lib/errors"
import db from "@/lib/db"

export async function getTranscript(callId: string) {
  const session = await auth()

  if (!session?.user?.id) {
    throw Error(USER_NOT_AUTHENTICATED)
  }

  try {
    const call = await db.callHistory.findUnique({
      where: {
        id: callId
      },
      select: {
        transcript: true,
        callSummary: true,
        shortSummary: true,
        metrics: true
      }
    })

    if (!call || !call.transcript) {
      return {
        success: false,
        error: "Transcript not found"
      }
    }

    return {
      success: true,
      data: {
        messages: call.transcript,
        summary: call.callSummary || call.shortSummary,
        metrics: call.metrics
      }
    }
  } catch (error) {
    console.error('Error fetching transcript:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch transcript'
    }
  }
} 