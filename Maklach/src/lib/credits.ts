import db from "@/lib/db";

export async function checkAndDeductCredits(userId: string, minutes: number) {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { credits: true },
  });
  console.log("credit.ts");
  if (user!.credits < minutes) {
    // throw new Error("Insufficient credits")
    await db.user.update({
      where: { id: userId },
      data: {
        credits: 0,
      },
    });
  } else {
    await db.user.update({
      where: { id: userId },
      data: {
        credits: {
          decrement: minutes,
        },
      },
    });
  }

  return true;
}
