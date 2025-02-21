"use server";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";
import { auth } from "@/lib/auth";

interface CreateAssistantParams {
    phoneNumberId: string;
}

export async function deletePhoneNumber(params: CreateAssistantParams) {
  const session = await auth();

  if(!session?.user?.id){
    throw Error(USER_NOT_AUTHENTICATED);
  }

  try{
    
  const phoneNumber = await db.phoneNumber.delete({
    where: {
        id: params.phoneNumberId,
        user: {
            id: session.user.id,
        }
    }
  });

  return {success: true, data: phoneNumber};

}
catch(error: any){
    console.error(error);
    return { success: false, error: error.message };
}
}
