"use server";

import { revalidatePath } from "next/cache";
import db from "@/lib/db";
import twilio from "twilio";
import https from "https";
import { CampaignStatus, CampaignType } from "@prisma/client";
import { isWithinInterval, parse, format } from "date-fns";
import { utcToZonedTime, zonedTimeToUtc } from 'date-fns-tz';

const ULTRAVOX_API_URL = "https://api.ultravox.ai/api/calls";

// Helper function to create Ultravox call
async function createUltravoxCall(assistant: any) {
  const config = {
    systemPrompt: assistant.systemPrompt,
    model: "fixie-ai/ultravox",
    voice: assistant.voice,
    temperature: assistant.temprature || 0.3,
    firstSpeaker: assistant.speakFirst === 'AGENT' ? "FIRST_SPEAKER_AGENT" : "FIRST_SPEAKER_USER",
    medium: { "twilio": {} },
  };

  console.log("Ultravox config:", config);

  try {
    const response = await new Promise((resolve, reject) => {
      console.log("ENV :  ", process.env.ULTRAVOX_API_KEY);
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
            console.log("Ultravox response:", parsedData);
            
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

async function fetchCallDetails(callId: string) {
  try {
    const response = await fetch(`https://api.ultravox.ai/api/calls/${callId}`, {
      headers: {
        'X-API-Key': process.env.ULTRAVOX_API_KEY || ''
      }
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch call details: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error fetching call details:', error);
    throw error;
  }
}

async function fetchTranscript(callId: string) {
  try {
    const response = await fetch(`https://api.ultravox.ai/api/calls/${callId}/messages`, {
      headers: {
        'X-API-Key': process.env.ULTRAVOX_API_KEY || ''
      }
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch transcript: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error fetching transcript:', error);
    throw error;
  }
}

// Helper function to check if current time is within campaign hours
function isWithinCampaignHours(campaign: any): boolean {
  const now = new Date();
  const utcNow = zonedTimeToUtc(now, 'UTC');
  const campaignNow = utcToZonedTime(utcNow, campaign.timezone);
  
  const currentTime = format(campaignNow, 'HH:mm');
  
  // Convert campaign times to comparable format
  const startTime = campaign.startTime;
  const endTime = campaign.endTime;

  return currentTime >= startTime && currentTime <= endTime;
}

// Helper function to check and update daily call limits
async function checkDailyCallLimits(campaign: any): Promise<boolean> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Reset counter if it's a new day
  if (!campaign.lastCallDate || campaign.lastCallDate < today) {
    await db.campaign.update({
      where: { id: campaign.id },
      data: {
        currentDayCallCount: 0,
        lastCallDate: new Date()
      }
    });
    return true;
  }

  // Check if we've hit the daily limit
  return campaign.currentDayCallCount < campaign.maxCallsPerDay;
}

// Helper function to check and update call attempts
async function checkAndUpdateCallAttempts(campaignId: string, phoneNumber: string): Promise<boolean> {
  const campaign = await db.campaign.findUnique({
    where: { id: campaignId }
  });

  if (!campaign) return false;

  const callAttempt = await db.callAttempt.upsert({
    where: {
      campaignId_phoneNumber: {
        campaignId,
        phoneNumber
      }
    },
    update: {
      attempts: { increment: 1 },
      lastAttempt: new Date()
    },
    create: {
      campaignId,
      phoneNumber,
      attempts: 1,
      lastAttempt: new Date()
    }
  });

  return callAttempt.attempts <= campaign.maxAttempts;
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
        number: true
      }
    });

    if (!campaign || !campaign.number) {
      throw new Error("Campaign or phone number not found");
    }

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

        // Check if we're within campaign hours
        if (!isWithinCampaignHours(campaign)) {
          console.log("Outside campaign hours, waiting for next window");
          continue;
        }

        // Check daily call limits
        const canMakeMoreCalls = await checkDailyCallLimits(campaign);
        if (!canMakeMoreCalls) {
          console.log("Daily call limit reached");
          continue;
        }

        // Check call attempts for this number
        const canAttemptCall = await checkAndUpdateCallAttempts(campaignId, contact.phoneNumber);
        if (!canAttemptCall) {
          console.log(`Max attempts reached for ${contact.phoneNumber}`);
          continue;
        }

        // Increment daily call counter
        await db.campaign.update({
          where: { id: campaignId },
          data: {
            currentDayCallCount: { increment: 1 },
            lastCallDate: new Date()
          }
        });

        console.log(`Attempting to call ${contact.phoneNumber}`);
        const ultravoxResponse = await createUltravoxCall(campaign.voiceAssistant) as { joinUrl: string, callId: string };
        
        if (!ultravoxResponse.joinUrl) {
          await logCampaignEvent(campaignId, `Failed to call ${contact.phoneNumber}: No join URL`, "ERROR");
          failedCalls++;
          continue;
        }

        const call = await client.calls.create({
          twiml: `<Response><Connect><Stream url="${ultravoxResponse.joinUrl}"/></Connect></Response>`,
          to: contact.phoneNumber,
          from: campaign.number.number,
          statusCallback: `${process.env.NEXT_PUBLIC_APP_URL}/api/twilio/status-callback`,
          statusCallbackEvent: ['completed', 'failed', 'no-answer'],
          statusCallbackMethod: 'POST'
        });

        console.log(`Created call with SID: ${call.sid}`);

        // Create call history record
        const callHistory = await db.callHistory.create({
          data: {
            assistantName: campaign.voiceAssistant.name,
            campaignName: campaign.name,
            customerName: contact.name || "",
            customerNumber: contact.phoneNumber,
            callStartedAt: new Date(),
            callSid: call.sid,
            ultravoxCallId: ultravoxResponse.callId,
            callAnswered: false,
            transcript: undefined,
            callSummary: "",
            callDuration: 0
          }
        });

        // Wait for call to complete
        let callStatus = await client.calls(call.sid).fetch();
        while (callStatus.status !== 'completed' && 
               callStatus.status !== 'failed' && 
               callStatus.status !== 'no-answer' &&
               callStatus.status !== 'canceled') {
          await new Promise(resolve => setTimeout(resolve, 5000));
          callStatus = await client.calls(call.sid).fetch();
        }

        // After call ends, fetch call details and transcript
        if (callStatus.status === 'completed') {
          try {
            const [callDetails, transcriptData] = await Promise.all([
              fetchCallDetails(ultravoxResponse.callId),
              fetchTranscript(ultravoxResponse.callId)
            ]);

            // Format transcript messages
            const formattedTranscript = transcriptData.results.map((msg: any) => ({
              role: msg.role === 'MESSAGE_ROLE_AGENT' ? 'assistant' : 'customer',
              text: msg.text,
              timestamp: new Date().toISOString() // You might want to get this from the API
            }));

            // Calculate basic metrics
            const metrics = {
              totalTurns: transcriptData.results.length,
              avgResponseTime: "2.5s", // You might want to calculate this
              intentAccuracy: "95%", // You might want to get this from the API
              customerSentiment: "Neutral" // You might want to analyze this
            };

            // Update call history with details
            await db.callHistory.update({
              where: { id: callHistory.id },
              data: {
                callAnswered: true,
                callEndedAt: new Date(),
                callDuration: parseInt(callStatus.duration || '0'),
                transcript: formattedTranscript,
                callSummary: callDetails.summary || "",
                shortSummary: callDetails.shortSummary || "",
                metrics: metrics
              }
            });
          } catch (error) {
            console.error('Error updating call details:', error);
          }
          successfulCalls++;
          await logCampaignEvent(campaignId, `Call completed successfully to ${contact.phoneNumber}`, "INFO");
        } else {
          failedCalls++;
          await logCampaignEvent(campaignId, `Call failed to ${contact.phoneNumber}: ${callStatus.status}`, "ERROR");
        }

        // Wait additional 5 seconds before next call
        await new Promise(resolve => setTimeout(resolve, 5000));

      } catch (error) {
        console.error(`Error calling ${contact.phoneNumber}:`, error);
        failedCalls++;
        const errorMessage = error instanceof Error ? error.message : String(error);
        await logCampaignEvent(campaignId, `Failed to call ${contact.phoneNumber}: ${errorMessage}`, "ERROR");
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
    await db.campaign.update({
      where: { id: campaignId },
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