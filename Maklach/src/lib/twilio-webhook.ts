import twilio from "twilio";
import db from "@/lib/db";

// Use the configured external origin, never untrusted forwarding headers.
export async function validTwilioWebhook(request: Request, form: FormData, userId?: string) {
  const accountSid = form.get("AccountSid");
  const signature = request.headers.get("x-twilio-signature");
  const origin = process.env.NEXT_PUBLIC_APP_URL;
  if (typeof accountSid !== "string" || !signature || !origin) return false;
  const number = await db.phoneNumber.findFirst({
    where: { sid: accountSid, ...(userId ? { userId, number: String(form.get("To") || "") } : {}) },
    select: { authToken: true },
  });
  const token = number?.authToken || (!userId && accountSid === process.env.TWILIO_ACCOUNT_SID ? process.env.TWILIO_AUTH_TOKEN : undefined);
  if (!token) return false;
  const params: Record<string, string> = {};
  for (const [key, value] of form.entries()) {
    if (typeof value !== "string") return false;
    params[key] = value;
  }
  const incoming = new URL(request.url);
  return twilio.validateRequest(token, signature, new URL(incoming.pathname + incoming.search, origin).toString(), params);
}
