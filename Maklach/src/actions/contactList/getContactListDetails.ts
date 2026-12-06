"use server"
import { auth } from "@/lib/auth";
import db from "@/lib/db";

export async function getContactListDetails(id: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: "Unauthorized" };
    const list = await db.contactList.findUnique({
      where: { id, userId: session.user.id },
      select: { name: true }
    })

    if (!list) {
      return { success: false, error: "Contact list not found" }
    }

    return { 
      success: true, 
      data: { name: list.name }
    }
  } catch (error) {
    console.error("Error fetching contact list details:", error)
    return { 
      success: false, 
      error: "An error occurred while fetching list details" 
    }
  }
}
