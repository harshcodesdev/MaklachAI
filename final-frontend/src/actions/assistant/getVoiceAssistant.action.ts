"use server";
import db from "@/lib/db";
import { ULTRAVOX_ENV_MISSING, USER_NOT_AUTHENTICATED } from "@/lib/errors";

export async function getAssistantVoices() {
    const id = process.env.TEST_USER_ID;
    const session = { userId: id };
    const ULTRAVOX_API_KEY = process.env.ULTRAVOX_API_KEY;

    if(!ULTRAVOX_API_KEY){
    throw Error(ULTRAVOX_ENV_MISSING)
    }

    if (!session) {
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
