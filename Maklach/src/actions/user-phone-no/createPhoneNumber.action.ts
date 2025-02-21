"use server";
import { auth } from "@/lib/auth";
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
  const session = await auth();


  if(!session?.user?.id){
    throw Error(USER_NOT_AUTHENTICATED);
  }

  try{

  const existingPhoneNumber = await db.phoneNumber.findFirst({
    where: {
        number: params.number,
        user: {
            id: session.user.id,
        }
    }
  });
  
  if (existingPhoneNumber) {
    throw new Error("Phone number already exists for this user");
  }
    
  const phoneNumber = await db.phoneNumber.create({
    data: {
      number: params.number,
      sid: params.sid,
      authToken: params.authToken,
      name: params.name,
      user: {
        connect: {
          id: session.user.id, 
        },
      },
    },
  });

  return {success: true, data: phoneNumber};
}
catch(error: any){
    console.error(error.stack);
    return { success: false, error: error };
}
}
