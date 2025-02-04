"use server"

import { auth } from "@/lib/auth"
import db from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function deleteCampaign(campaignId: string) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return {
        success: false,
        error: "Not authenticated",
      }
    }

    console.log("Deleting campaign:", campaignId)

    // Check if campaign exists and belongs to user
    const campaign = await db.campaign.findFirst({
      where: {
        id: campaignId,
        userId: session.user.id,
      },
    })

    if (!campaign) {
      return {
        success: false,
        error: "Campaign not found",
      }
    }

    // Delete campaign logs first
    await db.campaignLog.deleteMany({
      where: {
        campaignId: campaignId,
      },
    })

    // Delete call histories associated with the campaign
    // await db.callHistory.deleteMany({
    //   where: {
    //     campaignName: campaign.name,
    //   },
    // })

    // Delete the campaign
    await db.campaign.delete({
      where: {
        id: campaignId,
      },
    })

    revalidatePath("/campaigns")
    
    return {
      success: true,
      message: "Campaign and associated data deleted successfully",
    }
  } catch (error) {
    console.error("Delete campaign error:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}