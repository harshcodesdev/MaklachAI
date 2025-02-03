"use server";

import { auth } from "@/lib/auth";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";

export async function getCallHistory(callId: string) {
  const session = await auth();

  if (!session?.user?.id) {
    throw Error(USER_NOT_AUTHENTICATED);
  }

  try {
    const call = await db.callHistory.findUnique({
      where: {
        id: callId,
      },
    });

    if (!call) {
      return { 
        success: false, 
        error: "Call not found" 
      };
    }

    // Format the data to match the UI requirements
    const formattedCall = {
      id: call.id,
      customerName: call.customerName || "Unknown",
      phoneNumber: call.customerNumber,
      timestamp: call.callStartedAt ? new Date(call.callStartedAt).toLocaleString() : "N/A",
      duration: call.callDuration ? `${Math.floor(call.callDuration / 60)} min ${call.callDuration % 60} secs` : "N/A",
      status: call.callAnswered ? "COMPLETED" : "FAILED",
      assistantName: call.assistantName,
      campaignName: call.campaignName,
      transcript: call.transcript ? JSON.parse(call.transcript) : [],
      audioUrl: "", // Add your audio URL logic here
      callSummary: call.callSummary || "No summary available",
      metrics: {
        totalTurns: call.transcript ? JSON.parse(call.transcript).length : 0,
        avgResponseTime: "N/A", // Add if you track this
        intentAccuracy: "N/A", // Add if you track this
        customerSentiment: "Neutral" // Add if you track this
      }
    };

    return { 
      success: true, 
      data: formattedCall 
    };
  } catch (error) {
    console.error("Error fetching call history:", error);
    return { 
      success: false, 
      error: "Failed to fetch call details" 
    };
  }
} 