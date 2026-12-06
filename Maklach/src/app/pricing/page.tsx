"use client"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Check } from "lucide-react"
import { useState } from "react"

const tiers = [
  { name: "Starter", credits: 100, priceId: process.env.NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID },
  { name: "Professional", credits: 500, priceId: process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID },
  { name: "Enterprise", credits: 2000, priceId: process.env.NEXT_PUBLIC_STRIPE_ENTERPRISE_PRICE_ID },
];

export default function PricingPage() {
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState("");
  const handlePurchase = async (priceId: string) => {
    setPending(priceId);
    setError("");
    try {
      const response = await fetch("/api/create-checkout-session", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ priceId }),
      });
      if (!response.ok) throw new Error("Checkout is unavailable. Please try again or contact your administrator.");
      const { url } = await response.json();
      if (!url) throw new Error("No checkout link was returned.");
      window.location.href = url;
    } catch (error) {
      setError(error instanceof Error ? error.message : "Checkout failed.");
      setPending(null);
    }
  };
  return <main className="container mx-auto px-4 py-16">
    <div className="mb-12 text-center"><h1 className="text-4xl font-semibold tracking-tight">Credits for your next conversation</h1><p className="mt-4 text-muted-foreground">One-time credit packages. One credit represents one minute of conversation.</p><p className="mt-2 text-sm text-muted-foreground">Review the configured price and currency at Stripe checkout.</p></div>
    {error && <p role="alert" className="mb-6 rounded-lg border border-destructive p-4">{error}</p>}
    <div className="grid gap-6 md:grid-cols-3">{tiers.map((tier) => <Card key={tier.name}>
      <CardHeader><CardTitle>{tier.name}</CardTitle><CardDescription>One-time purchase</CardDescription></CardHeader>
      <CardContent><p className="text-4xl font-semibold">{tier.credits.toLocaleString()} <span className="text-base font-normal text-muted-foreground">credits</span></p></CardContent>
      <CardFooter><Button className="w-full" disabled={!tier.priceId || pending !== null} onClick={() => handlePurchase(tier.priceId!)}>{!tier.priceId ? "Not configured" : pending === tier.priceId ? "Opening checkout…" : "Continue to checkout"}</Button></CardFooter>
    </Card>)}</div>
  </main>;
}
