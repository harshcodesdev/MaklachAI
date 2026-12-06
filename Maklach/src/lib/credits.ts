import db from "@/lib/db";

export async function checkAndDeductCredits(userId: string, minutes: number) {
  if (!Number.isFinite(minutes) || minutes < 0) throw new Error("Invalid call duration");
  const updated = await db.$executeRaw`
    UPDATE users SET credits = GREATEST(0, credits - ${minutes}), "updatedAt" = NOW()
    WHERE id = ${userId}
  `;
  if (!updated) throw new Error("User not found");
  return true;
}
