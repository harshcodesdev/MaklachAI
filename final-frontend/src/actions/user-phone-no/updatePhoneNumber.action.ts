"use server";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";


interface CreateAssistantParams {
    phoneNumberId: string;
    number: string;
    sid: string;
    authToken: string;
    name: string;
}

export async function updatePhoneNumber(params: CreateAssistantParams) {
  const id = process.env.TEST_USER_ID;
  const session = { userId: id };


  if(!session){
    throw Error(USER_NOT_AUTHENTICATED);
  }

  try{
    
  const phoneNumber = await db.phoneNumber.update({
    where: {
        id: params.phoneNumberId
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
