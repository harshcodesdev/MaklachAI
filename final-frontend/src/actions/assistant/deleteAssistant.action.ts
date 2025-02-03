"use server";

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

    const id = process.env.TEST_USER_ID;
    const session = { userId: id };
    
    if (!session) {
      throw new Error(USER_NOT_AUTHENTICATED);
    }

    // Add validation to ensure the assistant belongs to the user
    const assistant = await db.assistant.findFirst({
      where: {
        id: params.assistantId,
        userId: session.userId,
      },
    });

    if (!assistant) {
      throw new Error("Assistant not found");
    }

    // Delete the assistant
    console.log("Deleting assistant with ID:", params.assistantId);

    const deletedAssistant = await db.assistant.delete({

      where: {
        id: params.assistantId,
      },
    });

    console.log("Deleted assistant:", deletedAssistant);

    return { success: true, data: deletedAssistant };
  } catch (error: any) {
    console.log("Delete assistant error:", error.stack);
    return { 
      success: false, 
      error: error.message || "Failed to delete assistant"
    };
  }
}