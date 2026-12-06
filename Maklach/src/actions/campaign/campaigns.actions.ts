// app/actions/campaign.actions.ts
"use server";

import { revalidatePath } from "next/cache";
import db from "@/lib/db";
import { CampaignStatus } from "@prisma/client";
import { auth } from "@/lib/auth";
import { USER_NOT_AUTHENTICATED } from "@/lib/errors";

export interface Campaign {
  id: string;
  name: string;
  status: CampaignStatus;
  totalContacts: number;
  completedContacts: number;
  failedContacts: number;
}

export async function fetchCampaigns(): Promise<{ 
  data?: Campaign[], 
  error?: string 
}> {
  try {
    const session = await auth();

    if(!session?.user?.id){
      throw Error(USER_NOT_AUTHENTICATED);
    }

    const campaigns = await db.campaign.findMany({
      where: {
        userId: session.user.id,
      },
      include: {
        number: {
          select: {
            number: true,
          },
        },
        voiceAssistant: {
          select: {
            name: true,
          },
        },
        contactList: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return { 
      data: campaigns.map(campaign => ({
        ...campaign,
        createdAt: campaign.createdAt.toLocaleString(),
      })),
    };
  } catch (error) {
    console.error("Error fetching campaigns:", error);
    return { error: "Failed to fetch campaigns" };
  }
}

// export async function startCampaign(id: string) {
//   try {
//     const session = await auth();

//     if(!session?.user?.id){
//       throw Error(USER_NOT_AUTHENTICATED);
//     }

//     await db.campaign.update({
//       where: { id, userId: session.user.id },
//       data: { status: CampaignStatus.RUNNING }
//     });
//     revalidatePath("/campaigns");
//     return { success: true };
//   } catch (error) {
//     console.error("Error starting campaign:", error);
//     return { error: "Failed to start campaign" };
//   }
// }

export async function pauseCampaign(id: string) {
  try {
    const session = await auth();

    if(!session?.user?.id){
      throw Error(USER_NOT_AUTHENTICATED);
    }

    await db.campaign.update({
      where: { id, userId: session.user.id },
      data: { status: CampaignStatus.PAUSED }
    });
    revalidatePath("/campaigns");
    return { success: true };
  } catch (error) {
    console.error("Error pausing campaign:", error);
    return { error: "Failed to pause campaign" };
  }
}

export async function stopCampaign(id: string) {
  try {
    const session = await auth();

    if(!session?.user?.id){
      throw Error(USER_NOT_AUTHENTICATED);
    }

    await db.campaign.update({
      where: { id, userId: session.user.id },
      data: { status: CampaignStatus.COMPLETED }
    });
    revalidatePath("/campaigns");
    return { success: true };
  } catch (error) {
    console.error("Error stopping campaign:", error);
    return { error: "Failed to stop campaign" };
  }
}

export async function getCampaignsByContactList(contactListId: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) throw new Error(USER_NOT_AUTHENTICATED);
    const campaigns = await db.campaign.findMany({
      where: {
        contactListId: contactListId,
        userId: session.user.id
      },
      select: {
        id: true,
        name: true
      }
    })
    return campaigns
  } catch (error) {
    console.error("Error fetching campaigns by contact list:", error)
    throw error
  }
}