"use server";

import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";

export async function deleteContact(id: string) {
  try {
    const userId = process.env.TEST_USER_ID;
    const session = { userId };

    if (!session) {
      throw Error(USER_NOT_AUTHENTICATED);
    }

    await db.contact.delete({
      where: { id }
    });

    return { success: true };
  } catch (error) {
    console.error("Error deleting contact:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete contact"
    };
  }
} 