"use server";
import { auth } from "@/lib/auth";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";

export async function getAssistants() {
  const session = await auth();

  if (!session?.user!.id) {
    throw Error(USER_NOT_AUTHENTICATED);
  }
  try {
    return await db.assistant.findMany({
      where: {
        userId: session.user.id,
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
