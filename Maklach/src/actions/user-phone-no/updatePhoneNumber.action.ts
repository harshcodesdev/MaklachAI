"use server";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";
import { auth } from "@/lib/auth";

interface CreateAssistantParams {
    phoneNumberId: string;
    number: string;
    sid: string;
    authToken: string;
    name: string;
}

export async function updatePhoneNumber(params: CreateAssistantParams) {
    const session = await auth();


    if(!session?.user?.id){
    throw Error(USER_NOT_AUTHENTICATED);
  }

  try{
    
  const phoneNumber = await db.phoneNumber.update({
    where: {
        id: params.phoneNumberId,
        user: {
            id: session.user.id,
        }
    },
    data: {
      number: params.number,
      sid: params.sid,
      authToken: params.authToken,
      name: params.name,
    },
  });
  return {success: true, data: phoneNumber};
}
catch(error: any){
    console.error(error);
    return { success: false, error: error.message };
}
}
