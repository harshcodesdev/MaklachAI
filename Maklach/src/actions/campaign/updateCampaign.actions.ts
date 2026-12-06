"use server";

import { revalidatePath } from "next/cache";
import db from "@/lib/db";
import { CampaignType } from "@prisma/client";
import { auth } from "@/lib/auth";

interface UpdateCampaignResponse {
  success: boolean;
  campaign?: any;
  message?: string;
}

export async function updateCampaign(
  campaignId: string, 
  formData: FormData
): Promise<UpdateCampaignResponse> {
  try {
    const session = await auth();
    
      if (!session?.user?.id) {
      throw new Error("Not authenticated");
    }

    // Extract and validate form data
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    const assistantId = formData.get("assistantId") as string;
    const numberId = formData.get("numberId") as string;
    const contactListId = formData.get("contactListId") as string;
    const type = formData.get("type") as CampaignType;
    const maxAttempts = parseInt(formData.get("maxAttempts") as string);
    const callsPerDay = parseInt(formData.get("callsPerDay") as string);
    const scheduleStart = formData.get("scheduleStart") as string;
    const scheduleEnd = formData.get("scheduleEnd") as string;
    const timezone = formData.get("timezone") as string;

    // Validate required fields
    if (!name || !assistantId || !numberId || !contactListId) {
      throw new Error("Missing required fields");
    }

    const [ownedAssistant, ownedNumber, ownedList] = await Promise.all([
      db.assistant.findUnique({ where: { id: assistantId, userId: session.user.id } }),
      db.phoneNumber.findUnique({ where: { id: numberId, userId: session.user.id } }),
      db.contactList.findUnique({ where: { id: contactListId, userId: session.user.id } }),
    ]);
    if (!ownedAssistant || !ownedNumber || !ownedList) throw new Error("Campaign resources not found");

    // Verify campaign exists and belongs to user
    const existingCampaign = await db.campaign.findFirst({
      where: {
        id: campaignId,
        userId: session.user.id,
      },
    });

    if (!existingCampaign) {
      throw new Error("Campaign not found or access denied");
    }

    // Update campaign
    const updatedCampaign = await db.campaign.update({
      where: { id: campaignId },
      data: {
        name,
        description,
        assistantId,
        numberId,
        contactListId,
        type,
        maxAttempts,
        callsPerDay,
        scheduleStart: scheduleStart ? new Date(`1970-01-01T${scheduleStart}Z`) : null,
        scheduleEnd: scheduleEnd ? new Date(`1970-01-01T${scheduleEnd}Z`) : null,
        timezone,
        logs: {
          create: {
            message: "Campaign updated",
            level: "INFO",
          },
        },
      },
      include: {
        number: {
          select: {
            number: true,
          },
        },
        voiceAssistant: {
          select: {
            name: true,
          },
        },
        contactList: {
          select: {
            name: true,
          },
        },
      },
    });

    // Revalidate the campaigns page
    revalidatePath("/campaigns");

    return {
      success: true,
      campaign: {
        ...updatedCampaign,
        createdAt: updatedCampaign.createdAt.toLocaleString(),
        updatedAt: updatedCampaign.updatedAt.toLocaleString(),
      },
    };

  } catch (error) {
    console.error("Campaign update error:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to update campaign",
    };
  }
}
