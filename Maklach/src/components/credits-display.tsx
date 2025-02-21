"use client"

import { useEffect, useState } from 'react'
import { Badge } from "@/components/ui/badge"
import { Coins } from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function CreditsDisplay({ initialCredits = 0 }) {
  const [credits, setCredits] = useState(initialCredits)

  // Optional: Fetch credits periodically to keep them updated
  useEffect(() => {
    const fetchCredits = async () => {
      try {
        const response = await fetch('/api/user/credits')
        const data = await response.json()
        if (data.success) {
          setCredits(data.credits)
        }
      } catch (error) {
        console.error('Error fetching credits:', error)
      }
    }

    fetchCredits()
    const interval = setInterval(fetchCredits, 60000) // Update every minute
    return () => clearInterval(interval)
  }, [])

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>
          <Badge variant="secondary" className="ml-2 gap-1 px-3 py-1">
            <Coins className="h-4 w-4" />
            <span className="font-mono">{credits.toFixed(1)}</span>
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          <p>Available voice minutes</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
} 