"use server";
import db from "@/lib/db";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";
import { speakFirstType } from "@prisma/client";

interface CreateAssistantParams {
    number: string;
    sid: string;
    authToken: string;
    name: string;
}

export async function createPhoneNumber(params: CreateAssistantParams) {
  const id = process.env.TEST_USER_ID;
  const session = { userId: id };


  if(!session){
    throw Error(USER_NOT_AUTHENTICATED);
  }

  try{
    
  const phoneNumber = await db.phoneNumber.create({
    data: {
      number: params.number,
      sid: params.sid,
      authToken: params.authToken,
      name: params.name,
      user: {
        connect: {
          id: session.userId, 
        },
      },
    },
  });

  return {success: true, data: phoneNumber};
}
catch(error: any){
    console.error(error);
    return { success: false, error: error.message };
}
}
