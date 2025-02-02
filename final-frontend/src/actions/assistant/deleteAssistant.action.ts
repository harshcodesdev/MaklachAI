"use server";
import db from "@/lib/db";
import { ASSISTANT_ID_REQUIRED, USER_NOT_AUTHENTICATED } from "@/lib/errors";
import { speakFirstType } from "@prisma/client";

interface CreateAssistantParams {
  assistantId: string;
}

export async function deleteAssistant(params: CreateAssistantParams) {
  try {
    const id = process.env.TEST_USER_ID;
    const session = { userId: id };
  
    if (!session) {
      throw Error(USER_NOT_AUTHENTICATED);
    }


    const assistant = await db.assistant.delete({
      where: {
        id: params.assistantId,
      },
    });

    return { success: true, data: assistant };
  } catch (error: any) {
    console.log(error);
    return { success: false, error: error.message };
  }
}
