"use server";

import { auth } from "@/lib/auth";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";

export async function getContacts(contactListId: string) {
  try {
    const session = await auth();


  if(!session?.user?.id){
    throw Error(USER_NOT_AUTHENTICATED);
  }

    // Verify contact list ownership
    const contactList = await db.contactList.findFirst({
      where: {
        id: contactListId,
        userId: session.user.id,
      },
    });

    if (!contactList) {
      throw new Error("Contact list not found or access denied");
    }

    // Get contacts
    const contacts = await db.contact.findMany({
      where: {
        contactListId,
      },
      select: {
        id: true,
        name: true,
        phoneNumber: true,
        email: true,
        context: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return { 
      success: true, 
      data: contacts.map(contact => ({
        ...contact,
        createdAt: contact.createdAt.toISOString(),
      })),
    };
  } catch (error) {
    console.error("Error fetching contacts:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Failed to fetch contacts" 
    };
  }
}
