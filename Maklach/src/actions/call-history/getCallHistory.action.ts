"use server";

import { auth } from "@/lib/auth";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";

export async function getCallHistory(id: string) {
  try {
    const session = await auth();
    if (!session?.user) {
      return { success: false, error: "Unauthorized" };
    }

    const call = await db.callHistory.findUnique({
      where: { id }
    });

    if (!call) {
      return { success: false, error: "Call not found" };
    }

    console.log("cla",call)
    console.log("id",id)

    return {
      success: true,
      data: {
        id: call.id,
        customerName: call.customerName || "Unknown",
        phoneNumber: call.customerNumber,
        timestamp: call.callStartedAt?.toISOString() || "",
        duration: call.callDuration ? 
          `${Math.floor(call.callDuration / 60)}:${String(call.callDuration % 60).padStart(2, '0')}` : 
          "0:00",
        status: call.callAnswered ? "Completed" : "Failed",
        assistantName: call.assistantName,
        campaignName: call.campaignName,
        transcript: call.transcript || [], // No need to parse, it's already JSON
        audioUrl: "", // Add your audio URL logic here
        callSummary: call.callSummary || "No summary available",
        metrics: call.metrics || {
          totalTurns: 0,
          avgResponseTime: "0s",
          intentAccuracy: "0%",
          customerSentiment: "Neutral"
        }
      }
    };
  } catch (error) {
    console.error("Error fetching call history:", error);
    return { 
      success: false, 
      error: "Failed to fetch call details" 
    };
  }
} 