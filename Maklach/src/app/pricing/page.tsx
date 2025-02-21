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
  {
    name: "Starter",
    price: "29",
    description: "Perfect for small businesses just getting started",
    features: [
      "Up to 3 AI Assistants",
      "100 minutes of calls per month",
      "Basic voice customization",
      "Email support",
      "Knowledge base up to 10MB"
    ],
    credits: 100,
    priceId: process.env.NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID
  },
  {
    name: "Professional",
    price: "99",
    description: "Ideal for growing businesses with more needs",
    features: [
      "Up to 10 AI Assistants",
      "500 minutes of calls per month",
      "Advanced voice customization",
      "Priority support",
      "Knowledge base up to 50MB",
      "Custom system prompts",
      "Analytics dashboard"
    ],
    credits: 500,
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID,
    popular: true
  },
  {
    name: "Enterprise",
    price: "299",
    description: "For large organizations requiring maximum flexibility",
    features: [
      "Unlimited AI Assistants",
      "2000 minutes of calls per month",
      "Full voice customization",
      "24/7 priority support",
      "Unlimited knowledge base",
      "Custom AI model fine-tuning",
      "Advanced analytics",
      "API access",
      "Custom integration support"
    ],
    credits: 2000,
    priceId: process.env.NEXT_PUBLIC_STRIPE_ENTERPRISE_PRICE_ID
  }
]

export default function PricingPage() {
  const handlePurchase = async (priceId: string, credits: number) => {
    try {
      console.log(priceId, credits)
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId,
          credits
        }),
      })

      const { url } = await response.json()
      if (url) {
        window.location.href = url
      }
    } catch (error) {
      console.error('Error:', error)
    }
  }

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold tracking-tight">Simple, credit-based pricing</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Purchase credits for AI voice calls. 1 credit = 1 minute of conversation
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        {tiers.map((tier) => (
          <Card 
            key={tier.name}
            className={`flex flex-col ${
              tier.popular ? 'border-primary shadow-lg scale-105' : ''
            }`}
          >
            <CardHeader>
              {tier.popular && (
                <div className="text-sm font-medium text-primary mb-2">
                  Most Popular
                </div>
              )}
              <CardTitle className="text-2xl">{tier.name}</CardTitle>
              <CardDescription>{tier.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <div className="mb-4">
                <span className="text-4xl font-bold">${tier.price}</span>
                <span className="text-muted-foreground"> for {tier.credits} credits</span>
              </div>
              <ul className="space-y-3">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full" 
                variant={tier.popular ? 'default' : 'outline'}
                onClick={() => handlePurchase(tier.priceId!, tier.credits)}
              >
                Get Started
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )
}