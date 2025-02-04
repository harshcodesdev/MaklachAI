"use client"

import { useEffect, useState } from "react"
import { ScrollArea } from "./ui/scroll-area"
import { MessageSquare, User } from "lucide-react"
import { getTranscript } from "@/actions/transcript/getTranscript.action"

interface Message {
  role: string
  text: string
  timestamp: string
}

interface TranscriptData {
  messages: Message[]
  summary: string
  metrics: any
}

export function TranscriptView({ callId }: { callId: string }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchTranscript = async () => {
      try {
        const result = await getTranscript(callId)
        if (result.success && result.data && result.data.messages) {
          setMessages(result.data.messages as unknown as Message[])
        } else if (!result.success && result.error) {
          setError(result.error)
        }
      } catch (error) {
        setError('Failed to fetch transcript')
        console.error('Error fetching transcript:', error)
      } finally {
        setIsLoading(false)
      }
    }

    if (callId) {
      fetchTranscript()
    } else {
      setError('No call ID provided')
      setIsLoading(false)
    }
  }, [callId])

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[600px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-[600px] text-red-500">
        Error: {error}
      </div>
    )
  }

  if (!messages.length) {
    return (
      <div className="flex justify-center items-center h-[600px] text-muted-foreground">
        No messages found for this call
      </div>
    )
  }

  return (
    <ScrollArea className="h-[600px] pr-4">
      <div className="space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex gap-4 ${
              message.role === 'assistant' ? 'flex-row' : 'flex-row-reverse'
            }`}
          >
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              {message.role === 'assistant' ? (
                <MessageSquare className="h-5 w-5" />
              ) : (
                <User className="h-5 w-5" />
              )}
            </div>
            <div className={`flex-1 rounded-lg p-4 ${
              message.role === 'assistant' ? 'bg-muted' : 'bg-primary/10'
            }`}>
              <div className="flex justify-between mb-2">
                <span className="font-medium">
                  {message.role === 'assistant' ? 'Assistant' : 'Customer'}
                </span>
                <span className="text-sm text-muted-foreground">
                  {message.timestamp}
                </span>
              </div>
              <p>{message.text}</p>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  )
} 