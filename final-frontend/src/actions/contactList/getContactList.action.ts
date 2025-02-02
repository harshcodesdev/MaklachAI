"use server";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";

export async function getContactLists() {
  const id = process.env.TEST_USER_ID;
  const session = { userId: id };

  if (!session) {
    throw Error(USER_NOT_AUTHENTICATED);
  }
  try {
    return await db.contactList.findMany({
      select: {
        id: true,
        name: true,
        _count: {
          select: { contacts: true },
        },
      },
      orderBy: {
        name: "asc",
      },
    });
  } catch (error) {
    console.error("Error fetching contact lists:", error);
    return [];
  }
}
