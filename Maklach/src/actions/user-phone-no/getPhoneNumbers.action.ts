"use server";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";
import { auth } from "@/lib/auth";

export async function getPhoneNumbers() {
  const session = await auth();

  if (!session?.user?.id) {
    throw Error(USER_NOT_AUTHENTICATED);
  }
  try {
    return await db.phoneNumber.findMany({
      where: {
        user: {
          id: session.user.id,
        }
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
