"use server";

import { auth } from "@/lib/auth";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";
import { checkAndDeductCredits } from "@/lib/credits";

export async function deductCredits(seconds: number) {
  const session = await auth();
  if (!session?.user?.id) {
    throw Error(USER_NOT_AUTHENTICATED);
  }

   await checkAndDeductCredits(session.user.id, seconds/60);
    // return campaigns;
}
