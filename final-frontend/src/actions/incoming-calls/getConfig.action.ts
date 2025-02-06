"use server"

import { auth } from "@/lib/auth"
import db from "@/lib/db"

export async function getIncomingCallConfig() {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      throw new Error("Not authenticated")
    }

    const config = await db.incomingCallConfig.findUnique({
      where: {
        userId: session.user.id
      },
      include: {
        assistant: true
      }
    })

    return { 
      success: true, 
      data: config 
    }
  } catch (error) {
    console.error("Get config error:", error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Failed to get configuration"
    }
  }
} 