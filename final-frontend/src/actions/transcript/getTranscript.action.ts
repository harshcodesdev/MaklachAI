"use server"

import { auth } from "@/lib/auth"
import { USER_NOT_AUTHENTICATED } from "@/lib/errors"

export async function getTranscript(callId: string) {
  const session = await auth()

  if (!session?.user?.id) {
    throw Error(USER_NOT_AUTHENTICATED)
  }

  try {
    const response = await fetch(`https://api.ultravox.ai/api/calls/ddafa038-c920-4099-a2e2-99b489f103ff
/messages`, {
      headers: {
        'X-API-Key': process.env.ULTRAVOX_API_KEY || ''
      }
    })
    console.log(response);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()

    if (!data.results || !Array.isArray(data.results)) {
      throw new Error('Invalid data format received')
    }

    // Transform the API response into our message format
    const formattedMessages = data.results.map((msg: any) => ({
      role: msg.role === 'MESSAGE_ROLE_AGENT' ? 'assistant' : 'customer',
      text: msg.text || '',
      timestamp: new Date().toLocaleTimeString() // You might want to get this from the API
    }))

    return {
      success: true,
      data: formattedMessages
    }
  } catch (error) {
    console.error('Error fetching transcript:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch transcript'
    }
  }
} 