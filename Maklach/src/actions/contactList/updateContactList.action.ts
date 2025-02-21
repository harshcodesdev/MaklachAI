"use server";

import { auth } from "@/lib/auth";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";

interface UpdateContactListParams {
  id: string;
  name: string;
  description: string;
}

export async function updateContactList(params: UpdateContactListParams) {
  try { 
    const session = await auth();

    if(!session?.user?.id){
      throw Error(USER_NOT_AUTHENTICATED);
    }

    // Validate required fields
    if (!params.name.trim()) {
      throw new Error("Name is required");
    }

    // Verify ownership before update
    const existingList = await db.contactList.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existingList) {
      throw new Error("Contact list not found or access denied");
    }

    // Update the contact list
    const updatedList = await db.contactList.update({
      where: { id: params.id },
      data: {
        name: params.name,
        description: params.description,
      },
      include: {
        _count: {
          select: { contacts: true },
        },
      },
    });

    return {
      success: true,
      data: {
        ...updatedList,
        totalContacts: updatedList._count.contacts,
      },
    };
  } catch (error) {
    console.error("Error updating contact list:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update contact list",
    };
  }
}
