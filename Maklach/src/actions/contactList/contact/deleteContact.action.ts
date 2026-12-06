"use server";

import { auth } from "@/lib/auth";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";

export async function deleteContact(id: string) {
  try {
    const session = await auth();

  if(!session?.user?.id){
    throw Error(USER_NOT_AUTHENTICATED);
  }
    await db.contact.delete({
      where: { id, contactList: { userId: session.user.id } }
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