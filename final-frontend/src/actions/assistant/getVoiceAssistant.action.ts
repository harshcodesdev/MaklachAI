"use server";
import { auth } from "@/lib/auth";
import { ULTRAVOX_ENV_MISSING, USER_NOT_AUTHENTICATED } from "@/lib/errors";

export async function getAssistantVoices() {
    const session = await auth();
    const ULTRAVOX_API_KEY = process.env.ULTRAVOX_API_KEY;

    if(!ULTRAVOX_API_KEY){
    throw Error(ULTRAVOX_ENV_MISSING)
    }

    if (!session?.user?.id) {
        throw Error(USER_NOT_AUTHENTICATED);
    }
    try {
        const options = { method: 'GET', headers: { 'X-API-Key': ULTRAVOX_API_KEY! } };

        const res = await fetch('https://api.ultravox.ai/api/voices', options)
        const data = await res.json()

        return data;
    } catch (error) {
        console.error("Error fetching assistants:", error);
        return [];
    }
}
