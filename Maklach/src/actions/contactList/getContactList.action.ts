"use server";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";
import { auth } from "@/lib/auth";

export async function getContactLists() {
  const session = await auth();


   if(!session?.user?.id){
    throw Error(USER_NOT_AUTHENTICATED);
  }
  try {
    return await db.contactList.findMany({
      where: {
        userId: session.user.id,
      },
      select: {
        id: true,
        name: true,
        description: true,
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
