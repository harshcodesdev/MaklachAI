"use server";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";
import { contact } from "@prisma/client";

interface ContactListParams {
  name: string;
  description: string;
  contacts?: Array<contact>;
}

export async function createContactList(params: ContactListParams) {
  const id = process.env.TEST_USER_ID;
  const session = { userId: id };

  if (!session) {
    throw Error(USER_NOT_AUTHENTICATED);
  }

  try {
    const contactList = await db.contactList.create({
      data: {
        name: params.name,
        description: params.description,
        user: {
          connect: {
            id: session.userId,
          },
        },
      },
    });

    return { success: true, data: contactList };
  } catch (error: any) {
    console.error(error);
    return { success: false, error: error.message };
  }
}
