"use server";

import { revalidatePath } from "next/cache";
import db from "@/lib/db";
import twilio from "twilio";
import https from "https";
import { CampaignStatus, CampaignType } from "@prisma/client";

const ULTRAVOX_API_URL = "https://api.ultravox.ai/api/calls";

// Helper function to create Ultravox call
async function createUltravoxCall(assistant: any) {
  const config = {
    systemPrompt: assistant.systemPrompt,
    model: assistant.model,
    voice: assistant.voice,
    temperature: assistant.temprature,
    firstSpeaker: assistant.speakFirst === 'AGENT' ? "FIRST_SPEAKER_AGENT" : "FIRST_SPEAKER_USER",
    medium: { "twilio": {} }
  };

  console.log("Ultravox config:", config);

  try {
    const response = await new Promise((resolve, reject) => {
      const request = https.request(ULTRAVOX_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": process.env.ULTRAVOX_API_KEY  || "uxCCSQ4a.kFa15BNyABYZpw9lF1KzH6sAFybvwtno"
         }
      });

      request.on("response", (response) => {
        let data = "";
        response.on("data", chunk => data += chunk);
        response.on("end", () => {
          try {
            const parsedData = JSON.parse(data);
            console.log("Ultravox response:", parsedData);
            
            // Check for subscription limit error
            if (parsedData.detail?.includes('subscription')) {
              reject(new Error("Ultravox subscription limit reached"));
            }
            
            resolve(parsedData);
          } catch (e) {
            console.error("Failed to parse Ultravox response:", data);
            reject(new Error("Failed to parse Ultravox response"));
          }
        });
      });

      request.on("error", (error) => {
        console.error("Ultravox request error:", error);
        reject(error);
      });

      request.write(JSON.stringify(config));
      request.end();
    });

    // Check if response has the expected structure
    if (!response || typeof response !== 'object') {
      console.error("Invalid Ultravox response structure:", response);
      throw new Error("Invalid Ultravox response structure");
    }

    // Extract the join URL from the response based on actual structure
    const joinUrl = response.joinUrl; 
    
    if (!joinUrl) {
      console.error("No join URL in response:", response);
      throw new Error("No join URL in Ultravox response");
    }

    return { joinUrl };
  } catch (error) {
    console.error("Ultravox call creation error:", error);
    throw error;
  }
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
    const campaign = await db.campaign.findUnique({
      where: { id: campaignId },
      include: {
        voiceAssistant: true,
        contactList: {
          include: {
            contacts: true
          }
        },
        number: true // Include the campaign's phone number
      }
    });

    if (!campaign || !campaign.number) {
      throw new Error("Campaign or phone number not found");
    }

    // Initialize Twilio client with the campaign's phone number credentials
    const client = twilio(
      campaign.number.sid,
      campaign.number.authToken
    );

    await db.campaign.update({
      where: { id: campaignId },
      data: {
        status: CampaignStatus.RUNNING,
        startDate: new Date(),
        totalContacts: campaign.contactList.contacts.length,
      },
    });

    let successfulCalls = 0;
    let failedCalls = 0;

    for (const contact of campaign.contactList.contacts) {
      try {
        const currentStatus = await db.campaign.findUnique({
          where: { id: campaignId },
          select: { status: true },
        });

        if (currentStatus?.status !== CampaignStatus.RUNNING) {
          console.log("Campaign stopped or paused");
          break;
        }

        console.log(`Attempting to call ${contact.phoneNumber}`);
        const ultravoxResponse = await createUltravoxCall(campaign.voiceAssistant);
        
        const call = await client.calls.create({
          twiml: `<Response><Connect><Stream url="${ultravoxResponse.joinUrl}"/></Connect></Response>`,
          to: contact.phoneNumber,
          from: campaign.number.number,
          statusCallback: `${process.env.NEXT_PUBLIC_APP_URL}/api/twilio/status-callback`,
          statusCallbackEvent: ['completed'],
          statusCallbackMethod: 'POST'
        });

        console.log(`Created call with SID: ${call.sid}`);

        await db.callHistory.create({
          data: {
            assistantName: campaign.voiceAssistant.name,
            campaignName: campaign.name,
            customerName: contact.name || "",
            customerNumber: contact.phoneNumber,
            callStartedAt: new Date(),
            callSid: call.sid,
            callAnswered: false,
            transcript: "",
            callSummary: "",
            callDuration: 0
          }
        });

        successfulCalls++;
        await new Promise(resolve => setTimeout(resolve, 5000));

      } catch (error) {
        console.error(`Error calling ${contact.phoneNumber}:`, error);
        failedCalls++;
        
        if (error.message.includes('subscription')) {
          // Update campaign status to failed if subscription limit is reached
          await db.campaign.update({
            where: { id: campaignId },
            data: {
              status: CampaignStatus.FAILED,
              endDate: new Date(),
              completedContacts: successfulCalls,
              failedContacts: failedCalls
            },
          });
          throw new Error("Campaign stopped: Ultravox subscription limit reached");
        }

        // Log the error but continue with next contact
        await db.campaignLog.create({
          data: {
            campaignId,
            message: `Failed to call ${contact.phoneNumber}: ${error.message}`,
            level: "ERROR"
          }
        });
      }
    }

    // Update campaign with final stats
    await db.campaign.update({
      where: { id: campaignId },
      data: {
        status: CampaignStatus.COMPLETED,
        endDate: new Date(),
        completedContacts: successfulCalls,
        failedContacts: failedCalls
      },
    });

    console.log(`Campaign completed. Success: ${successfulCalls}, Failed: ${failedCalls}`);
    revalidatePath("/campaigns");
    return { success: true };

  } catch (error) {
    console.error("Campaign error:", error);
    
    // Update campaign status to failed
    await db.campaign.update({
      where: { id: campaignId },
      data: {
        status: CampaignStatus.FAILED,
        endDate: new Date(),
      },
    });

    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Campaign failed" 
    };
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