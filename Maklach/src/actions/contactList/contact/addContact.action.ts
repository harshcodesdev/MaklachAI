"use server";

import { auth } from "@/lib/auth";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";

// E.164 format validation regex
const e164Regex = /^\+[1-9]\d{1,14}$/;

interface AddContactParams {
  name?: string;
  phoneNumber: string;
  email?: string;
  context?: string;
  contactListId: string;
}

function normalizePhoneNumber(phone: string): string {
  let normalizedPhone = phone.toString();
  normalizedPhone = normalizedPhone.replace(/[^\d+]/g, "").replace(/^\+*/, "+");

  if (!normalizedPhone.startsWith("+")) {
    normalizedPhone = "+" + normalizedPhone;
  }

  return normalizedPhone;
}

function validatePhoneNumber(phone: string): boolean {
  return e164Regex.test(phone);
}

export async function addContact(params: AddContactParams) {
  try {
    const session = await auth();

    if(!session?.user?.id){
      throw Error(USER_NOT_AUTHENTICATED);
    }
    if (!params.phoneNumber || !params.contactListId) {
      throw new Error("Phone number and contact list ID are required");
    }

    const list = await db.contactList.findUnique({
      where: { id: params.contactListId, userId: session.user.id }
    });
    if (!list) throw new Error("Contact list not found");

    const normalizedPhone = normalizePhoneNumber(params.phoneNumber);

    if (!validatePhoneNumber(normalizedPhone)) {
      throw new Error(
        "Invalid phone number format. Must be in E.164 format (e.g., +14155552671)"
      );
    }

    const contact = await db.contact.create({
      data: {
        name: params.name || null,
        phoneNumber: normalizedPhone,
        email: params.email || null,
        context: params.context || null,
        contactListId: params.contactListId,
      },
    });

    return { success: true, data: contact };
  } catch (error: any) {
    console.error("Error adding contact:", error);
    return {
      success: false,
      error: error.message,
    };
  }
}
