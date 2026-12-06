import { beforeEach, describe, expect, it, vi } from "vitest";
import twilio from "twilio";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(), assistant: vi.fn(), phone: vi.fn(), history: vi.fn(),
  raw: vi.fn(), checkout: vi.fn(), constructEvent: vi.fn(), grant: vi.fn(), update: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({ auth: mocks.auth }));
vi.mock("@/lib/db", () => ({ default: {
  assistant: { findUnique: mocks.assistant }, phoneNumber: { findFirst: mocks.phone },
  callHistory: { findUnique: mocks.history }, $executeRaw: mocks.raw,
  $transaction: async (fn: (tx: unknown) => unknown) => fn({
    stripeCreditGrant: { createMany: mocks.grant }, user: { update: mocks.update },
  }),
} }));
vi.mock("@/lib/stripe", () => ({ getStripe: () => ({
  checkout: { sessions: { create: mocks.checkout } },
  webhooks: { constructEvent: mocks.constructEvent },
}) }));
import { POST as checkout } from "@/app/api/create-checkout-session/route";
import { POST as webhook } from "@/app/api/webhooks/stripe/route";
import { POST as webCall } from "@/app/api/create-web-call/route";
import { getTranscript } from "@/actions/transcript/getTranscript.action";
import { checkAndDeductCredits } from "@/lib/credits";
import { validTwilioWebhook } from "@/lib/twilio-webhook";

beforeEach(() => {
  vi.resetAllMocks();
  vi.unstubAllEnvs();
  mocks.auth.mockResolvedValue({ user: { id: "owner" } });
});

function request(body: unknown) {
  return new Request("https://app.example/api/create-checkout-session", { method: "POST", body: JSON.stringify(body) });
}

describe("checkout", () => {
  it("ignores browser-supplied credits and grants the configured package", async () => {
    vi.stubEnv("NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID", "price_starter");
    mocks.checkout.mockResolvedValue({ url: "https://checkout.stripe.com/example" });
    expect((await checkout(request({ priceId: "price_starter", credits: 999999 }))).status).toBe(200);
    expect(mocks.checkout.mock.calls[0][0].metadata).toEqual({ userId: "owner", credits: "100" });
  });
  it("rejects an unknown price before contacting Stripe", async () => {
    expect((await checkout(request({ priceId: "attacker_price", credits: 999999 }))).status).toBe(400);
    expect(mocks.checkout).not.toHaveBeenCalled();
  });
  it("requires a session", async () => {
    mocks.auth.mockResolvedValue(null);
    expect((await checkout(request({}))).status).toBe(401);
  });
});

describe("payment webhook", () => {
  beforeEach(() => {
    vi.stubEnv("STRIPE_SECRET_KEY", "test-placeholder");
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "test-placeholder");
  });
  function event(status = "paid") {
    return { type: "checkout.session.completed", data: { object: {
      id: "checkout_1", payment_status: status, metadata: { userId: "owner", credits: "100" },
    } } };
  }
  it("does not grant unpaid sessions", async () => {
    mocks.constructEvent.mockReturnValue(event("unpaid"));
    expect((await webhook(request({}))).status).toBe(200);
    expect(mocks.grant).not.toHaveBeenCalled();
  });
  it("only increments for the first recorded grant", async () => {
    mocks.constructEvent.mockReturnValue(event());
    mocks.grant.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });
    expect((await webhook(request({}))).status).toBe(200);
    expect((await webhook(request({}))).status).toBe(200);
    expect(mocks.grant.mock.calls[0][0]).toMatchObject({ skipDuplicates: true, data: { sessionId: "checkout_1" } });
    expect(mocks.update).toHaveBeenCalledTimes(1);
  });
  it("rejects an invalid signature", async () => {
    mocks.constructEvent.mockImplementation(() => { throw new Error("invalid"); });
    expect((await webhook(request({}))).status).toBe(400);
    expect(mocks.grant).not.toHaveBeenCalled();
  });
});

describe("account isolation", () => {
  it("never reads transcripts without a session", async () => {
    mocks.auth.mockResolvedValue(null);
    expect((await getTranscript("private_call")).success).toBe(false);
    expect(mocks.history).not.toHaveBeenCalled();
  });
  it("scopes transcript lookup to the owner", async () => {
    mocks.history.mockImplementation(({ where }) => where.userId === "another_owner" ? { transcript: "private" } : null);
    expect((await getTranscript("private_call")).success).toBe(false);
    expect(mocks.history.mock.calls[0][0].where).toEqual({ id: "private_call", userId: "owner" });
  });
  it("does not create a provider call for another owner's assistant", async () => {
    mocks.assistant.mockImplementation(({ where }) => where.userId === "another_owner" ? { id: "private" } : null);
    expect((await webCall(request({ assistantId: "private" }))).status).toBe(404);
    expect(mocks.assistant.mock.calls[0][0].where).toEqual({ id: "private", userId: "owner" });
  });
});

it.each([-1, NaN, Infinity])("rejects invalid debit %s before database access", async (value) => {
  await expect(checkAndDeductCredits("owner", value)).rejects.toThrow("Invalid call duration");
  expect(mocks.raw).not.toHaveBeenCalled();
});

describe("Twilio signatures", () => {
  it("validates the exact external callback URL and rejects tampering", async () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://app.example");
    mocks.phone.mockResolvedValue({ authToken: "local-test-token" });
    const params = { AccountSid: "account_1", CallSid: "call_1", To: "+15555550100" };
    const form = new FormData();
    Object.entries(params).forEach(([key, value]) => form.set(key, value));
    const signature = twilio.getExpectedTwilioSignature("local-test-token", "https://app.example/api/call-status", params);
    const req = new Request("http://internal:3000/api/call-status", { headers: { "x-twilio-signature": signature } });
    expect(await validTwilioWebhook(req, form, "owner")).toBe(true);
    expect(mocks.phone.mock.calls[0][0].where).toMatchObject({ userId: "owner", number: params.To });
    form.set("CallSid", "tampered");
    expect(await validTwilioWebhook(req, form, "owner")).toBe(false);
  });
  it("rejects unsigned requests before querying credentials", async () => {
    expect(await validTwilioWebhook(new Request("https://app.example"), new FormData())).toBe(false);
    expect(mocks.phone).not.toHaveBeenCalled();
  });
});
