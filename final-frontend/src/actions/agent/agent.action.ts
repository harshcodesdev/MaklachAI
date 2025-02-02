"use server";

import { revalidatePath } from "next/cache";
import db from "@/lib/db";
import twilio from "twilio";
import https from "https";
import { CampaignStatus } from "@prisma/client";

const ULTRAVOX_API_URL = "https://api.ultravox.ai/api/calls";

// Helper function to create Ultravox call
async function createUltravoxCall(config: any) {
  return new Promise((resolve, reject) => {
    const request = https.request(ULTRAVOX_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": process.env.ULTRAVOX_API_KEY!,
      },
    });

    let data = "";
    request.on("response", (response) => {
      response.on("data", (chunk) => (data += chunk));
      response.on("end", () => resolve(JSON.parse(data)));
    });
    request.on("error", reject);
    request.write(JSON.stringify(config));
    request.end();
  });
}

// Helper function to log campaign events
async function logCampaignEvent(campaignId: string, message: string, level: string = "INFO") {
  await db.campaignLog.create({
    data: {
      campaignId,
      message,
      level,
    },
  });
}

export async function startCampaign(campaignId: string) {
  try {
    // Fetch campaign and related data
    const campaign = await db.campaign.findUnique({
      where: { id: campaignId },
      include: {
        voiceAssistant: true,
        number: true,
        contactList: {
          include: {
            contacts: true,
          },
        },
      },
    });

    if (!campaign) throw new Error("Campaign not found");

    // Update campaign status
    await db.campaign.update({
      where: { id: campaignId },
      data: {
        status: CampaignStatus.RUNNING,
        startDate: new Date(),
        totalContacts: campaign.contactList.contacts.length,
      },
    });

    // Initialize Twilio client with phone number credentials
    const twilioClient = twilio(campaign.number.sid, campaign.number.authToken);

    // Process each contact
    for (const contact of campaign.contactList.contacts) {
      // Check campaign status before each call
      const currentStatus = await db.campaign.findUnique({
        where: { id: campaignId },
        select: { status: true },
      });

      if (currentStatus?.status !== CampaignStatus.RUNNING) break;

      // Configure Ultravox call
      const ultravoxConfig = {
        systemPrompt: campaign.voiceAssistant.systemPrompt,
        model: campaign.voiceAssistant.model,
        voice: campaign.voiceAssistant.voice,
        temperature: campaign.voiceAssistant.temprature,
        firstSpeaker: campaign.voiceAssistant.speakFirst === "AGENT" ? "FIRST_SPEAKER_AI" : "FIRST_SPEAKER_USER",
        medium: { twilio: {} },
      };

      try {
        // Create Ultravox call
        const { joinUrl } = (await createUltravoxCall(ultravoxConfig)) as { joinUrl: string };

        // Initiate Twilio call
        const call = await twilioClient.calls.create({
          twiml: `<?xml version="1.0" encoding="UTF-8"?><Response><Connect><Stream url="${joinUrl}"/></Connect></Response>`,
          to: contact.phoneNumber,
          from: campaign.number.number,
        });

        // Log call history
        await db.callHistory.create({
          data: {
            assistantName: campaign.voiceAssistant.name,
            campaignName: campaign.name,
            customerName: contact.name || undefined,
            customerNumber: contact.phoneNumber,
            callStartedAt: new Date(),
          },
        });

        // Log success
        await logCampaignEvent(campaignId, `Successfully initiated call to ${contact.phoneNumber}`);
      } catch (error) {
        await logCampaignEvent(
          campaignId,
          `Failed to call ${contact.phoneNumber}: ${error instanceof Error ? error.message : "Unknown error"}`,
          "ERROR"
        );
      }
    }

    // Update campaign completion
    await db.campaign.update({
      where: { id: campaignId },
      data: {
        status: CampaignStatus.COMPLETED,
        endDate: new Date(),
      },
    });

    revalidatePath("/campaigns");
    return { success: true };
  } catch (error) {
    console.error("Error starting campaign:", error);
    await logCampaignEvent(
      campaignId,
      `Campaign failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      "ERROR"
    );
    throw error;
  }
}

export async function pauseCampaign(campaignId: string) {
  try {
    await db.campaign.update({
      where: { id: campaignId },
      data: {
        status: CampaignStatus.PAUSED,
      },
    });

    await logCampaignEvent(campaignId, "Campaign paused");
    revalidatePath("/campaigns");
    return { success: true };
  } catch (error) {
    console.error("Error pausing campaign:", error);
    throw error;
  }
}

export async function stopCampaign(campaignId: string) {
  try {
    await db.campaign.update({
      where: { id: campaignId },
      data: {
        status: CampaignStatus.COMPLETED,
        endDate: new Date(),
      },
    });

    await logCampaignEvent(campaignId, "Campaign stopped");
    revalidatePath("/campaigns");
    return { success: true };
  } catch (error) {
    console.error("Error stopping campaign:", error);
    throw error;
  }
}