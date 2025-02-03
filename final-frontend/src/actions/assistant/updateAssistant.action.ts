"use server";
import { auth } from "@/lib/auth";
import db from "@/lib/db";
import { ASSISTANT_ID_REQUIRED, USER_NOT_AUTHENTICATED } from "@/lib/errors";
import { speakFirstType } from "@prisma/client";

interface CreateAssistantParams {
  assistantId: string;
  name?: string;
  goal?: string;
  companyName?: string;
  speakFirst?: speakFirstType;
  systemPrompt?: string;
  model?: string;
  voice?: string;
  language?: string;
  temprature?: number;
  maxCallDuration?: number;
}

export async function updateAssistant(params: CreateAssistantParams) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      throw Error(USER_NOT_AUTHENTICATED);
    }

    if (!params.assistantId) {
      throw Error(ASSISTANT_ID_REQUIRED);
    }

    const assistant = await db.assistant.update({
      where: {
        id: params.assistantId,
        userId: session.user.id,
      },
      data: {
        name: params.name,
        goal: params.goal,
        companyName: params.companyName,
        speakFirst: params.speakFirst,
        systemPrompt: params.systemPrompt,
        model: params.model,
        voice: params.voice,
        language: params.language,
        temprature: params.temprature,
        maxCallDuration: params.maxCallDuration,
      },
    });
    return { success: true, data: assistant };
  } catch (error: any) {
    console.log(error);
    return { success: false, error: error.message };
  }
}
