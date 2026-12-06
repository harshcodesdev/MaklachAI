"use server";

import { USER_NOT_AUTHENTICATED } from "@/lib/errors";
import twilio from "twilio";
import https from "https";
import { auth } from "@/lib/auth";
import db from "@/lib/db";

interface CreateCallParams {
  phoneNumber: string;
  assistantId: string;
}

const createUltravoxCall = async (assistant: any) => {
  const content=assistant.knowledgeBase.map((item: any) => item.content).join("\n");

const systemPrompt= assistant.systemPrompt + "The knowledge base is as follows:\n" + content + `\n You must respond in ${assistant.language}.`;

  const config = {
    systemPrompt: systemPrompt,
    model: assistant.model,
    voice: assistant.voice,
    temperature: assistant.temprature,
    firstSpeaker: assistant.speakFirst === 'AGENT' ? "FIRST_SPEAKER_AGENT" : "FIRST_SPEAKER_USER",
    medium: { "twilio": {} }
  };

  // console.log("Ultravox config:", config); // For debugging

  return new Promise((resolve, reject) => {
    const request = https.request("https://api.ultravox.ai/api/calls", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": process.env.ULTRAVOX_API_KEY!
      }
    });

    let data = "";
    request.on("response", (response) => {
      response.on("data", chunk => data += chunk);
      response.on("end", () => {
        console.log("Ultravox response:", data); // For debugging
        resolve(JSON.parse(data));
      });
    });

    request.on("error", reject);
    request.write(JSON.stringify(config));
    request.end();
  });
};

// ... rest of the code remains the same ... 

export async function createCall(params: CreateCallParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) throw new Error(USER_NOT_AUTHENTICATED);
    // Validate phone number format (E.164)
    const phoneRegex = /^\+[1-9]\d{1,14}$/;
    if (!phoneRegex.test(params.phoneNumber)) {
      throw new Error("Invalid phone number format. Must be in E.164 format (e.g., +14155552671)");
    }

    // Get assistant details with all configuration
    const assistant = await db.assistant.findUnique({
      where: { id: params.assistantId, userId: session.user.id },
      include: { knowledgeBase: true }
    });

    if (!assistant) {
      throw new Error("Assistant not found");
    }

    // Create Ultravox call with assistant's configuration
    const ultravoxResponse = await createUltravoxCall(assistant);
    const data = ultravoxResponse as any;

    const joinUrl = data.joinUrl;

    if (!joinUrl) {
      throw new Error("Failed to get join URL from Ultravox");
    }

    // Initialize Twilio client
    const client = twilio(
      process.env.TWILIO_ACCOUNT_SID!,
      process.env.TWILIO_AUTH_TOKEN!
    );

    // Make the call
    const call = await client.calls.create({
      twiml: `<Response><Connect><Stream url="${joinUrl}"/></Connect></Response>`,
      to: params.phoneNumber,
      from: process.env.TWILIO_PHONE_NUMBER!
    });

    // Create call history record
    // await db.callHistory.create({
    //   data: {
    //     assistantName: assistant.name,
    //     campaignName: "Direct Call", // Since this is a direct call, not part of a campaign
    //     customerNumber: params.phoneNumber,
    //     callStartedAt: new Date(),
    //     // Other fields will be updated when the call completes
    //     transcript: "", // Will be updated after call
    //     callSummary: "", // Will be updated after call
    //     callAnswered: false, // Will be updated when call is answered
    //   }
    // });

    return { 
      success: true, 
      data: { 
        callSid: call.sid,
        assistantName: assistant.name,
        customerNumber: params.phoneNumber
      } 
    };
  } catch (error: any) {
    console.error("Create call error:", error);
    return { 
      success: false, 
      error: error.message || "Failed to create call" 
    };
  }
} 