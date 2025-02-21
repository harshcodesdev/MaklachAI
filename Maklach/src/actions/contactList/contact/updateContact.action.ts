"use server";

import { auth } from "@/lib/auth";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";

interface UpdateContactParams {
  id: string;
  name?: string;
  phoneNumber: string;
  email?: string;
  context?: string;
}

export async function updateContact(params: UpdateContactParams) {
  try {
    const session = await auth();

    if(!session?.user?.id){
      throw Error(USER_NOT_AUTHENTICATED);
    }

    // Validate phone number format (E.164)
    const phoneRegex = /^\+[1-9]\d{1,14}$/;
    if (!phoneRegex.test(params.phoneNumber)) {
      throw new Error("Phone number must be in E.164 format (e.g., +14155552671)");
    }

    // Verify contact ownership through contact list
    const contact = await db.contact.findFirst({
      where: {
        id: params.id,
        contactList: {
          userId: session.user.id,
        },
      },
    });

    if (!contact) {
      throw new Error("Contact not found or access denied");
    }

    // Update contact
    const updatedContact = await db.contact.update({
      where: { id: params.id },
      data: {
        name: params.name,
        phoneNumber: params.phoneNumber,
        email: params.email,
        context: params.context,
      },
      select: {
        id: true,
        name: true,
        phoneNumber: true,
        email: true,
        context: true,
        createdAt: true,
      },
    });

    return { 
      success: true, 
      data: {
        ...updatedContact,
        createdAt: updatedContact.createdAt.toISOString(),
      },
    };
  } catch (error) {
    console.error("Error updating contact:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update contact",
    };
  }
}
