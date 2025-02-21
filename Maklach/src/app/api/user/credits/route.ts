import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import db from "@/lib/db"

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { credits: true }
    })

    return NextResponse.json({ success: true, credits: user?.credits || 0 })
  } catch (error) {
    console.error("Error fetching credits:", error)
    return NextResponse.json(
      { success: false, error: "Failed to fetch credits" },
      { status: 500 }
    )
  }
} 