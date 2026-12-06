"use server";

import { auth } from "@/lib/auth";
import db from "@/lib/db";
import { ASSISTANT_ID_REQUIRED, USER_NOT_AUTHENTICATED } from "@/lib/errors";

interface DeleteAssistantParams {
  assistantId: string;
}

export async function deleteAssistant(params: DeleteAssistantParams) {
  try {
    // Validate input
    if (!params || !params.assistantId) {
      throw new Error(ASSISTANT_ID_REQUIRED);
    }
    const session = await auth();

    if(!session?.user?.id){
      throw Error(USER_NOT_AUTHENTICATED);
    }

    // Add validation to ensure the assistant belongs to the user
    const assistant = await db.assistant.findFirst({
      where: {
        id: params.assistantId,
        userId: session.user.id,
      },
    });

    if (!assistant) {
      throw new Error("Assistant not found");
    }

    // Delete the assistant

    const deletedAssistant = await db.assistant.delete({

      where: {
        id: params.assistantId,
      },
    });

    return { success: true, data: deletedAssistant };
  } catch (error: any) {

    return { 
      success: false, 
      error: error.message || "Failed to delete assistant"
    };
  }
}