"use server";

import { revalidatePath } from "next/cache";
import db from "@/lib/db";
import twilio from "twilio";
import https from "https";
import { CampaignStatus, CampaignType } from "@prisma/client";
import { checkAndDeductCredits } from "@/lib/credits";
import { auth } from "@/lib/auth";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";

const ULTRAVOX_API_URL = "https://api.ultravox.ai/api/calls";

// Helper function to create Ultravox call
async function createUltravoxCall(assistant: any) {
  const content = assistant.knowledgeBase.map((item: any) => item.content).join("\n");
  const systemPrompt = assistant.systemPrompt + "The knowledge base is as follows:\n" + content + `\n You must respond in ${assistant.language}.`;

  const config = {
    systemPrompt: systemPrompt,
    model: "fixie-ai/ultravox",
    voice: assistant.voice,
    temperature: assistant.temprature || 0.3,
    firstSpeaker: assistant.speakFirst === 'AGENT' ? "FIRST_SPEAKER_AGENT" : "FIRST_SPEAKER_USER",
    medium: { "twilio": {} }
  };

  try {
    const response = await new Promise((resolve, reject) => {
      const request = https.request(ULTRAVOX_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": process.env.ULTRAVOX_API_KEY || "",
          "Accept": "application/json"
        }
      });

      let data = "";

      request.on("response", (response) => {
        if (response.statusCode === 401) {
          reject(new Error("Unauthorized: Check your Ultravox API key"));
        }

        response.on("data", chunk => data += chunk);
        response.on("end", () => {
          try {
            const parsedData = JSON.parse(data);

            if (parsedData.joinUrl) {
              resolve(parsedData);
            } else {
              reject(new Error(parsedData.detail || parsedData.error || "Failed to create call"));
            }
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

    return response;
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
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: USER_NOT_AUTHENTICATED };
  try {

    const campaign = await db.campaign.findUnique({
      where: { id: campaignId, userId: session.user.id },
      include: {
        voiceAssistant: {
          include: {
            knowledgeBase: true
          }
        },
        contactList: {
          include: {
            contacts: true
          }
        },
        number: true
      }
    });

    if (!campaign || !campaign.number || campaign.voiceAssistant.userId !== session.user.id || campaign.contactList.userId !== session.user.id || campaign.number.userId !== session.user.id) {
      throw new Error("Campaign or phone number not found");
    }

    const client = twilio(
      campaign.number.sid,
      campaign.number.authToken
    );

    await db.campaign.update({
      where: { id: campaignId, userId: session.user.id },
      data: {
        status: CampaignStatus.RUNNING,
        startDate: new Date(),
        totalContacts: campaign.contactList.contacts.length,
      },
    });

    let successfulCalls = 0;
    let failedCalls = 0;

    for (const contact of campaign.contactList.contacts) {
      let callSid = null;
      let callHistory = null;
      let callDuration = 0;
      
      try {
        const currentStatus = await db.campaign.findUnique({
          where: { id: campaignId, userId: session.user.id },
          select: { status: true },
        });

        if (currentStatus?.status !== CampaignStatus.RUNNING) {

          break;
        }

        const userCredits = await db.user.findUnique({
          where: {
           id: session.user.id
          },
          select: {
            credits: true
          }
        })

        if(userCredits?.credits! < 0.5) {
          throw new Error("Insufficient credits");
        }

        const ultravoxResponse = await createUltravoxCall(campaign.voiceAssistant);

        //@ts-ignore
        if (!ultravoxResponse.joinUrl) {
          await logCampaignEvent(campaignId, `Failed to call ${contact.phoneNumber}: No join URL`, "ERROR");
          failedCalls++;
          continue;
        }

        const call = await client.calls.create({
          //@ts-ignore
          twiml: `<Response><Connect><Stream url="${ultravoxResponse.joinUrl}"/></Connect></Response>`,
          to: contact.phoneNumber,
          from: campaign.number.number,
          statusCallback: `${process.env.NEXT_PUBLIC_APP_URL}/api/twilio/status-callback`,
          statusCallbackEvent: ['completed', 'failed', 'no-answer'],
          statusCallbackMethod: 'POST'
        });

        callSid = call.sid;

        // Create call history record
        callHistory = await db.callHistory.create({
          data: {
            assistantName: campaign.voiceAssistant.name,
            campaignName: campaign.name,
            customerName: contact.name || "",
            customerNumber: contact.phoneNumber,
            callStartedAt: new Date(),
            callSid: callSid,
            userId: session.user.id,
            ultravoxCallId: (ultravoxResponse as any).callId,
            callAnswered: false,
            transcript: "",
            callSummary: "",
            callDuration: 0
          }
        });

        // Wait for call to complete with better error handling
        let callStatus = null;
        let callCompleted = false;
        let retryCount = 0;
        const maxRetries = 5;
        
        while (!callCompleted && retryCount < maxRetries) {
          try {
            await new Promise(resolve => setTimeout(resolve, 5000)); // Check every 5 seconds
            callStatus = await client.calls(callSid).fetch();

            if (callStatus.status === 'completed' || 
                callStatus.status === 'failed' || 
                callStatus.status === 'no-answer' ||
                callStatus.status === 'canceled') {
              callCompleted = true;
              // Save call duration for credit deduction
              callDuration = parseInt(callStatus.duration || '0');
            }
          } catch (fetchError) {
            retryCount++;
            console.error(`Error fetching call status (attempt ${retryCount}/${maxRetries}):`, fetchError);
            // If we've reached max retries, assume call is done to avoid hanging
            if (retryCount >= maxRetries) {

              callCompleted = true;
            }
            await new Promise(resolve => setTimeout(resolve, 2000)); // Wait before retry
          }
        }

        const options = {
          method: 'GET',
          headers: {
            'X-API-Key': process.env.ULTRAVOX_API_KEY || "",
            'Accept': 'application/json'
          }
        };
        
        // Get transcript data with better error handling
        try {
          const transcriptResponse = await fetch(
            //@ts-ignore
            `${ULTRAVOX_API_URL}/${ultravoxResponse.callId}/messages`,
            options
          );

          if (transcriptResponse.ok) {
            const transcriptData = await transcriptResponse.json();

            // Extract all messages from results, including both agent and user
            const messages = transcriptData.results
              .filter((msg: any) => msg.text && msg.text.trim()) // Filter out empty messages
              .map((msg: any) => ({
                role: msg.role === 'MESSAGE_ROLE_AGENT' ? 'assistant' : 'user',
                text: msg.text.trim(),
                timestamp: msg.callStageMessageIndex
              }))
              .sort((a: any, b: any) => a.timestamp - b.timestamp); // Sort by timestamp

            if (callHistory) {
              await db.callHistory.update({
                where: { id: callHistory.id },
                data: {
                  transcript: JSON.stringify(messages)
                }
              });
            }
          }
        } catch (transcriptError) {
          console.error("Error fetching transcript:", transcriptError);
          // Continue despite transcript error
        }

        // Update call history with final status if we have it
        if (callHistory) {
          await db.callHistory.update({
            where: { id: callHistory.id },
            data: {
              callAnswered: callStatus!.status === 'completed',
              callDuration: callDuration,
            }
          });
        }

        // Deduct credits based on call duration regardless of other errors
        if (callDuration > 0) {
          const minutesUsed = callDuration / 60;

          await checkAndDeductCredits(campaign.voiceAssistant.userId, minutesUsed);
        }

        if (callStatus && callStatus.status === 'completed') {
          successfulCalls++;
          await logCampaignEvent(campaignId, `Call completed successfully to ${contact.phoneNumber}`, "INFO");
        } else {
          failedCalls++;
          await logCampaignEvent(campaignId, `Call failed to ${contact.phoneNumber}: ${callStatus ? callStatus.status : 'Unknown status'}`, "ERROR");
        }

        // Wait additional 5 seconds before next call
        await new Promise(resolve => setTimeout(resolve, 5000));

      } catch (error) {
        console.error(`Error calling ${contact.phoneNumber}:`, error);
        failedCalls++;
        //@ts-ignore
        await logCampaignEvent(campaignId, `Failed to call ${contact.phoneNumber}: ${error.message}`, "ERROR");
        
        // Still attempt to deduct credits if we have call duration
        if (callDuration > 0) {
          try {
            const minutesUsed = callDuration / 60;

            await checkAndDeductCredits(campaign.voiceAssistant.userId, minutesUsed);
          } catch (creditError) {
            console.error("Failed to deduct credits:", creditError);
          }
        }
      }
    }

    // Update campaign with final stats
    await db.campaign.update({
      where: { id: campaignId, userId: session.user.id },
      data: {
        status: CampaignStatus.COMPLETED,
        endDate: new Date(),
        completedContacts: successfulCalls,
        failedContacts: failedCalls
      },
    });

    revalidatePath("/campaigns");
    return { success: true };

  } catch (error) {
    console.error("Campaign error:", error);
    await db.campaign.updateMany({
      where: { id: campaignId, userId: session.user.id },
      data: {
        status: CampaignStatus.FAILED,
        endDate: new Date(),
      },
    });
    return { success: false, error: error instanceof Error ? error.message : "Campaign failed" };
  }
}

export async function pauseCampaign(campaignId: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) throw new Error(USER_NOT_AUTHENTICATED);
    await db.campaign.update({
      where: { id: campaignId, userId: session.user.id },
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
    const session = await auth();
    if (!session?.user?.id) throw new Error(USER_NOT_AUTHENTICATED);
    await db.campaign.update({
      where: { id: campaignId, userId: session.user.id },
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