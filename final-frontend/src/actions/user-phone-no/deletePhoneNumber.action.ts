"use server";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";


interface CreateAssistantParams {
    phoneNumberId: string;
}

export async function deletePhoneNumber(params: CreateAssistantParams) {
  const id = process.env.TEST_USER_ID;
  const session = { userId: id };

  if(!session){
    throw Error(USER_NOT_AUTHENTICATED);
  }

  try{
    
  const phoneNumber = await db.phoneNumber.delete({
    where: {
        id: params.phoneNumberId
    }
  });

  return {success: true, data: phoneNumber};

}
catch(error: any){
    console.error(error);
    return { success: false, error: error.message };
}
}
