"use server";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";

export async function getPhoneNumbers() {
  const id = process.env.TEST_USER_ID;
  const session = { userId: id };

  if (!session) {
    throw Error(USER_NOT_AUTHENTICATED);
  }
  try {
    return await db.phoneNumber.findMany({
      select: {
        id: true,
        number: true,
      },
      orderBy: {
        number: "asc",
      },
    });
  } catch (error) {
    console.error("Error fetching phone numbers:", error);
    return [];
  }
}
