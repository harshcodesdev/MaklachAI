"use server";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";

export async function getAssistants() {
  const id = process.env.TEST_USER_ID;
  const session = { userId: id };

  if (!session) {
    throw Error(USER_NOT_AUTHENTICATED);
  }
  try {
    return await db.assistant.findMany({
      where: {
        userId: session.userId,
      },
      orderBy: {
        name: "asc",
      },
    });
  } catch (error: any){
    console.error("Error fetching assistants:", error.stack);
    return [];
  }
}
