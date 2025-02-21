"use server";

import { auth } from "@/lib/auth";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";

interface ListCallHistoryParams {
  searchTerm?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export async function listCallHistory(params: ListCallHistoryParams) {
  const session = await auth();

  if (!session?.user?.id) {
    throw Error(USER_NOT_AUTHENTICATED);
  }

  try {
    // Get user's assistants first
    const userAssistants = await db.assistant.findMany({
      where: {
        userId: session.user.id
      },
      select: {
        name: true
      }
    });

    const assistantNames = userAssistants.map(a => a.name);

    const where = {
      AND: [
        {
          assistantName: {
            in: assistantNames
          }
        },
        params.searchTerm ? {
          OR: [
            { customerName: { contains: params.searchTerm, mode: 'insensitive' } },
            { customerNumber: { contains: params.searchTerm } },
            { assistantName: { contains: params.searchTerm, mode: 'insensitive' } },
            { campaignName: { contains: params.searchTerm, mode: 'insensitive' } },
          ]
        } : {},
        params.startDate ? {
          callStartedAt: {
            gte: new Date(params.startDate)
          }
        } : {},
        params.endDate ? {
          callStartedAt: {
            lte: new Date(params.endDate)
          }
        } : {},
      ]
    };

    const [calls, total] = await Promise.all([
      db.callHistory.findMany({
        where: where as any,
        orderBy: {
          callStartedAt: 'desc'
        },
        skip: ((params.page || 1) - 1) * (params.limit || 10),
        take: params.limit || 10,
      }),
      db.callHistory.count({ where: where as any })
    ]);

    const formattedCalls = calls.map(call => ({
      id: call.id,
      assistantName: call.assistantName,
      campaignName: call.campaignName,
      customerName: call.customerName || "Unknown",
      phoneNumber: call.customerNumber,
      status: call.callAnswered ? "ENDED" : "FAILED",
      callAnswered: call.callAnswered ? "YES" : "NO",
      callDuration: call.callDuration ? 
        `${Math.floor(call.callDuration / 60)} min ${call.callDuration % 60} secs` : 
        "0 min 0 secs",
      voicemailDetected: false, // Add if you track this
      customSMSInvoked: false, // Add if you track this
      date: call.callStartedAt ? 
        new Date(call.callStartedAt).toLocaleString('en-US', {
          month: 'long',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        }) : 
        "N/A"
    }));

    return {
      success: true,
      data: {
        calls: formattedCalls,
        total,
        pages: Math.ceil(total / (params.limit || 10))
      }
    };
  } catch (error) {
    console.error("Error listing call history:", error);
    return {
      success: false,
      error: "Failed to fetch call history"
    };
  }
} 