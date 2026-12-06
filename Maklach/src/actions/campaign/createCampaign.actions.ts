// app/actions/campaign.ts
"use server";
import { auth } from "@/lib/auth";
import db from "@/lib/db"
import { CampaignStatus, CampaignType } from "@prisma/client";
import { formatInTimeZone } from 'date-fns-tz'

export async function createCampaign(formData: FormData) {
  try {
    const session = await auth();
   // Replace with your auth logic
    
    if (!session?.user?.id) {
      throw new Error("Not authenticated");
      
    }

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

    const [ownedAssistant, ownedNumber, ownedList] = await Promise.all([
      db.assistant.findUnique({ where: { id: assistantId, userId: session.user.id } }),
      db.phoneNumber.findUnique({ where: { id: numberId, userId: session.user.id } }),
      db.contactList.findUnique({ where: { id: contactListId, userId: session.user.id } }),
    ]);
    if (!ownedAssistant || !ownedNumber || !ownedList) throw new Error("Campaign resources not found");

    // Convert schedule times to UTC based on selected timezone
    let utcScheduleStart = null;
    let utcScheduleEnd = null;

    if (scheduleStart) {
      // Create a date object for today with the specified time
      const today = new Date();
      const [hours, minutes] = scheduleStart.split(':');
      today.setHours(parseInt(hours), parseInt(minutes), 0, 0);
      
      // Convert to UTC while considering the timezone
      utcScheduleStart =  formatInTimeZone(
        today,
        timezone,
        "yyyy-MM-dd'T'HH:mm:ssXXX"
      );
    }

    if (scheduleEnd) {
      const today = new Date();
      const [hours, minutes] = scheduleEnd.split(':');
      today.setHours(parseInt(hours), parseInt(minutes), 0, 0);
      
      utcScheduleEnd = formatInTimeZone(
        today,
        timezone,
        "yyyy-MM-dd'T'HH:mm:ssXXX"
      );    }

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
        userId: session.user.id,
        type,
        status: CampaignStatus.PENDING,
        maxAttempts,
        callsPerDay,
        scheduleStart: utcScheduleStart,
        scheduleEnd: utcScheduleEnd,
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