// app/actions/campaign.actions.ts
"use server";

import { revalidatePath } from "next/cache";
import db from "@/lib/db";
import { CampaignStatus } from "@prisma/client";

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
    const campaigns = await db.campaign.findMany({
      select: {
        id: true,
        name: true,
        status: true,
        totalContacts: true,
        completedContacts: true,
        failedContacts: true,
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return { data: campaigns };
  } catch (error) {
    console.error("Error fetching campaigns:", error);
    return { error: "Failed to fetch campaigns" };
  }
}

export async function startCampaign(id: string) {
  try {
    await db.campaign.update({
      where: { id },
      data: { status: CampaignStatus.RUNNING }
    });
    revalidatePath("/campaigns");
    return { success: true };
  } catch (error) {
    console.error("Error starting campaign:", error);
    return { error: "Failed to start campaign" };
  }
}

export async function pauseCampaign(id: string) {
  try {
    await db.campaign.update({
      where: { id },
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
    await db.campaign.update({
      where: { id },
      data: { status: CampaignStatus.COMPLETED }
    });
    revalidatePath("/campaigns");
    return { success: true };
  } catch (error) {
    console.error("Error stopping campaign:", error);
    return { error: "Failed to stop campaign" };
  }
}