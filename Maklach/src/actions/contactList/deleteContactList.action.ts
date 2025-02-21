"use server";
import db from "@/lib/db";
import { auth } from "@/lib/auth";

export async function deleteContactList(id: string) {
  try {
    const session = await auth();
    if (!session?.user) {
      return { success: false, error: "Unauthorized" };
    }

    // Check if the contact list is being used in any campaigns
    const campaignCount = await db.campaign.count({
      where: {
        contactListId: id
      }
    });

    if (campaignCount > 0) {
      return { 
        success: false, 
        error: "This contact list cannot be deleted because it is being used in one or more campaigns" 
      };
    }

    // First delete all contacts associated with this list
    await db.contact.deleteMany({
      where: {
        contactListId: id
      }
    });

    // Then delete the contact list itself
    await db.contactList.delete({
      where: {
        id: id,
        userId: session.user.id // Ensure user owns the contact list
      }
    });

    return { success: true };
  } catch (error) {
    console.error("Error deleting contact list:", error);
    return { 
      success: false, 
      error: "Failed to delete contact list" 
    };
  }
}
