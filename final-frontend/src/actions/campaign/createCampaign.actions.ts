// app/actions/campaign.ts
"use server";
import db from "@/lib/db"
import { CampaignStatus, CampaignType } from "@prisma/client";


export async function createCampaign(formData: FormData) {
  try {
    const id = process.env.TEST_USER_ID;
    const session = { userId: id };
   // Replace with your auth logic
    
    if (!session?.userId) {
      throw new Error("Not authenticated");
      
    }

    console.log(formData);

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

    if (!name || !assistantId || !numberId || !contactListId) {
      throw new Error("Missing required fields");
    }

    // Get contact count from the selected list
    const contactList = await db.contactList.findUnique({
      where: { id: contactListId },
      include: { _count: { select: { contacts: true } } },
    });

    if (!contactList) {
      throw new Error("Contact list not found");
    }

    const campaign = await db.campaign.create({
      data: {
        name,
        description,
        assistantId,
        numberId,
        contactListId,
        userId: session.userId,
        type,
        status: CampaignStatus.PENDING,
        maxAttempts,
        callsPerDay,
        scheduleStart: scheduleStart ? new Date(`1970-01-01T${scheduleStart}Z`) : null,
        scheduleEnd: scheduleEnd ? new Date(`1970-01-01T${scheduleEnd}Z`) : null,
        timezone,
        totalContacts: contactList._count.contacts,
        logs: {
          create: {
            message: "Campaign created",
            level: "INFO",
          },
        },
      },
    });

    return {
      success: true,
      campaign,
    };

  } catch (error) {
    console.error("Campaign creation error:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to create campaign",
    };
  }
}