export function creditsForPrice(priceId: unknown): number | undefined {
  if (typeof priceId !== "string" || !priceId) return undefined;
  const offers = [
    [process.env.NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID, 100],
    [process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID, 500],
    [process.env.NEXT_PUBLIC_STRIPE_ENTERPRISE_PRICE_ID, 2000],
  ] as const;
  return offers.find(([id]) => id === priceId)?.[1];
}
