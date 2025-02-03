"use server";

import { auth } from "@/lib/auth";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";

export async function deleteContactList(id: string) {
  try {
    const session = await auth();

    if(!session?.user?.id){
      throw Error(USER_NOT_AUTHENTICATED);
    }

    // Verify ownership before deletion
    const contactList = await db.contactList.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!contactList) {
      throw new Error("Contact list not found or access denied");
    }

    await db.contactList.delete({
      where: { id },
    });

    return { success: true };
  } catch (error) {
    console.error("Error deleting contact list:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete contact list",
    };
  }
}
