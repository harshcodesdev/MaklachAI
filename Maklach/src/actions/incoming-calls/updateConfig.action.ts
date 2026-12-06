"use server"

import { auth } from "@/lib/auth"
import db from "@/lib/db"
import { revalidatePath } from "next/cache"

interface UpdateConfigParams {
  assistantId: string
}

export async function updateIncomingCallConfig(params: UpdateConfigParams) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      throw new Error("Not authenticated")
    }

    const assistant = await db.assistant.findUnique({
      where: { id: params.assistantId, userId: session.user.id }
    });
    if (!assistant) throw new Error("Assistant not found");

    await db.incomingCallConfig.upsert({
      where: {
        userId: session.user.id
      },
      create: {
        userId: session.user.id,
        assistantId: params.assistantId
      },
      update: {
        assistantId: params.assistantId
      }
    })

    revalidatePath("/incoming-calls")
    return { success: true }
  } catch (error) {
    console.error("Update config error:", error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Failed to update configuration" 
    }
  }
} 