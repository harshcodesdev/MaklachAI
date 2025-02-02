"use server";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";
import { speakFirstType } from "@prisma/client";

interface CreateAssistantParams {
  name: string;
  goal?: string;
  companyName?: string;
  speakFirst?: speakFirstType;
  systemPrompt: string;
  model: string;
  voice?: string;
  language?: string;
  temprature?: number;
  maxCallDuration?: number;
}

export async function createAssistant(params: CreateAssistantParams) {
  const id = process.env.TEST_USER_ID;
  const session = { userId: id };


  if(!session){
    throw Error(USER_NOT_AUTHENTICATED);
  }

  try{
    
  const assistant = await db.assistant.create({
    data: {
      name: params.name,
      goal: params.goal,
      companyName: params.companyName,
      speakFirst: params.speakFirst,
      systemPrompt: params.systemPrompt,
      model: params.model,
      voice: params.voice,
      user: {
        connect: {
          id: session.userId, 
        },
      },
    },
  });

  return {success: true, data: assistant};
}
catch(error: any){
    console.error(error);
    return { success: false, error: error.message };
}
}
