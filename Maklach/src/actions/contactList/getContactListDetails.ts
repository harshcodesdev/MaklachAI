"use server"
import db from "@/lib/db";


export async function getContactListDetails(id: string) {
  try {
    const list = await db.contactList.findUnique({
      where: { id },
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