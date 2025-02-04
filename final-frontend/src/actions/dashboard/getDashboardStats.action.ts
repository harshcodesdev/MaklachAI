"use server";

import { auth } from "@/lib/auth";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";

export async function getDashboardStats() {
  const session = await auth();

  if (!session?.user?.id) {
    throw Error(USER_NOT_AUTHENTICATED);
  }

  try {
    const now = new Date();
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);

    // Get user's assistants
    const userAssistants = await db.assistant.findMany({
      where: {
        userId: session.user.id
      },
      select: {
        id: true,
        name: true
      }
    });

    const assistantNames = userAssistants.map(a => a.name);

    const [totalCalls, recentCalls] = await Promise.all([
      // Get call statistics for user's assistants only
      db.callHistory.aggregate({
        _count: true,
        _sum: {
          callDuration: true
        },
        where: {
          AND: [
            {
              assistantName: {
                in: assistantNames
              }
            },
            {
              callStartedAt: {
                gte: lastMonth
              }
            }
          ]
        }
      }),

      // Get recent calls for user's assistants only
      db.callHistory.findMany({
        where: {
          assistantName: {
            in: assistantNames
          }
        },
        orderBy: {
          callStartedAt: 'desc'
        },
        take: 3,
        select: {
          id: true,
          customerNumber: true,
          callDuration: true,
          assistantName: true,
          callStartedAt: true,
          callAnswered: true
        }
      })
    ]);

    // Get last month's calls for comparison (user specific)
    const lastMonthCalls = await db.callHistory.count({
      where: {
        AND: [
          {
            assistantName: {
              in: assistantNames
            }
          },
          {
            callStartedAt: {
              gte: new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 1),
              lt: new Date(now.getFullYear(), now.getMonth(), 1)
            }
          }
        ]
      }
    });

    // Calculate average call duration
    const avgCallDuration = totalCalls._sum.callDuration 
      ? Math.floor(totalCalls._sum.callDuration / totalCalls._count)
      : 0;

    // Calculate percentage change
    const percentageChange = lastMonthCalls > 0 
      ? ((totalCalls._count - lastMonthCalls) / lastMonthCalls) * 100
      : 0;

    // Get today's calls count
    const todayCalls = recentCalls.filter(call => {
      const callDate = call.callStartedAt ? new Date(call.callStartedAt) : null;
      const today = new Date();
      return callDate && callDate.toDateString() === today.toDateString();
    }).length;

    // Get active assistants with call counts (user specific)
    const activeAssistants = await db.callHistory.groupBy({
      by: ['assistantName'],
      _count: {
        id: true
      },
      where: {
        AND: [
          {
            assistantName: {
              in: assistantNames
            }
          },
          {
            callStartedAt: {
              gte: lastMonth
            }
          }
        ]
      },
      orderBy: {
        _count: {
          id: 'desc'
        }
      },
      take: 3
    });

    return {
      success: true,
      data: {
        totalCalls: totalCalls._count,
        percentageChange: percentageChange.toFixed(1),
        avgCallDuration: `${Math.floor(avgCallDuration / 60)}m ${avgCallDuration % 60}s`,
        activeAssistants: userAssistants.length,
        todayCalls,
        recentCalls: recentCalls.map(call => ({
          id: call.id,
          phoneNumber: call.customerNumber,
          duration: `${Math.floor((call.callDuration || 0) / 60)}m ${(call.callDuration || 0) % 60}s`,
          assistant: call.assistantName,
          time: call.callStartedAt ? call.callStartedAt.toLocaleTimeString() : null,
          status: call.callAnswered ? "Completed" : "Failed"
        })),
        topAssistants: activeAssistants.map(assistant => ({
          name: assistant.assistantName,
          calls: assistant._count.id
        }))
      }
    };
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return {
      success: false,
      error: "Failed to fetch dashboard statistics"
    };
  }
} 