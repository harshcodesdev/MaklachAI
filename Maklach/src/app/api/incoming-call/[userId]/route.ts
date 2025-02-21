import { NextResponse } from 'next/server';
import twilio from 'twilio';
import https from 'https';
import db from '@/lib/db';

const ULTRAVOX_API_URL = "https://api.ultravox.ai/api/calls";

async function createUltravoxCall(assistant: any) {
  const content=assistant.knowledgeBase.map((item: any) => item.content).join("\n");

const systemPrompt= assistant.systemPrompt + "The knowledge base is as follows:\n" + content + `\n You must respond in ${assistant.language}.`;
console.log(systemPrompt)
  const config = {
    systemPrompt: systemPrompt,
    model: "fixie-ai/ultravox",
    voice: assistant.voice,
    temperature: assistant.temprature || 0.3,
    firstSpeaker: assistant.speakFirst === 'AGENT' ? "FIRST_SPEAKER_AGENT" : "FIRST_SPEAKER_USER",
    medium: { "twilio": {} },
    transcriptOptional: false,
  };

  try {
    const response = await new Promise((resolve, reject) => {
      const request = https.request(ULTRAVOX_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": process.env.ULTRAVOX_API_KEY || "",
        }
      });

      let data = "";
      request.on("response", (response) => {
        response.on("data", chunk => data += chunk);
        response.on("end", () => {
          try {
            const parsedData = JSON.parse(data);
            if (parsedData.joinUrl) {
              resolve(parsedData);
            } else {
              reject(new Error(parsedData.detail || "Failed to create call"));
            }
          } catch (e) {
            reject(new Error("Failed to parse Ultravox response"));
          }
        });
      });

      request.on("error", reject);
      request.write(JSON.stringify(config));
      request.end();
    });

    return response;
  } catch (error) {
    throw error;
  }
}

export async function POST(
  request: Request,
  { params }: { params: { userId: string } }
) {
  try {
    // Parse the URL-encoded body first
    const body = await request.text();
    const formData = new URLSearchParams(body);
    const callSid = formData.get('CallSid');
    const fromNumber = formData.get('From');
    const userId = params.userId; // Store userId at the start

    console.log("CallSid from form:", callSid);
    console.log("From number:", fromNumber);

    // Get user's incoming call configuration
    const user = await db.user.findUnique({
      where: { id: userId }, // Use stored userId
      include: {
        IncomingCallConfig: {
          include: {
            assistant: {
              include: {
                knowledgeBase: true
              }
            }
          }
        }
      }
    });

    if (!user?.IncomingCallConfig?.assistant) {
      throw new Error("No incoming call configuration found");
    }

    // Create Ultravox call
    const ultravoxResponse = await createUltravoxCall(user.IncomingCallConfig.assistant);
    console.log("Ultravox response:", ultravoxResponse);

    // Create call history record
    const callHistory = await db.callHistory.create({
      data: {
        assistantName: user.IncomingCallConfig.assistant.name,
        campaignName: "Incoming Call",
        customerNumber: fromNumber || "unknown",
        callStartedAt: new Date(),
        callSid: callSid!, // Make sure CallSid is saved
        ultravoxCallId: ultravoxResponse.callId, // Save Ultravox call ID
        callAnswered: false,
        userId: userId, // Use stored userId
        transcript: "",
        callSummary: "",
        callDuration: 0
      }
    });

    console.log("Created call history:", callHistory);

    // Generate TwiML response
    const twiml = new twilio.twiml.VoiceResponse();
    const connect = twiml.connect();
    connect.stream({
      //@ts-ignore
      url: ultravoxResponse.joinUrl,
      name: 'ultravox',
      statusCallback: `${process.env.NEXT_PUBLIC_APP_URL}/api/call-status`
      // statusCallback: `https://december-promotion-rip-acre.trycloudflare.com/api/call-status`
    });

    return new NextResponse(twiml.toString(), {
      headers: {
        'Content-Type': 'text/xml'
      }
    });

  } catch (error) {
    console.error("Incoming call error:", error);
    const twiml = new twilio.twiml.VoiceResponse();
    twiml.say('Sorry, there was an error connecting your call.');
    
    return new NextResponse(twiml.toString(), {
      headers: {
        'Content-Type': 'text/xml'
      }
    });
  }
} 