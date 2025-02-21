"use server";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";
import { speakFirstType } from "@prisma/client";
import { auth } from "@/lib/auth";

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
    console.log("params",params)
  const session = await auth();


  if(!session?.user?.id){
    throw Error(USER_NOT_AUTHENTICATED);
  }

  try{
    console.log("hello",params)
    
  const assistant = await db.assistant.create({
    data: {
      name: params.name,
      goal: params.goal,
      companyName: params.companyName,
      language:params.language,
      temprature:params.temprature,
      maxCallDuration:params.maxCallDuration,
      speakFirst: params.speakFirst,
      systemPrompt: params.systemPrompt,
      model: params.model,
      voice: params.voice,
      user: {
        connect: {
          id: session.user.id, 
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
