import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import db from '@/lib/db'

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { assistantId } = body

    const assistant = await db.assistant.findUnique({
      where: { id: assistantId },
      include: { knowledgeBase: true }
    })

    if (!assistant) {
      return NextResponse.json({ success: false, error: 'Assistant not found' }, { status: 404 })
    }

    // Construct system prompt with knowledge base
    const content = assistant.knowledgeBase.map(item => item.content).join("\n")
    const systemPrompt = assistant.systemPrompt + 
      "\nThe knowledge base is as follows:\n" + 
      content + 
      `\nYou must respond in ${assistant.language}.`

    // Use assistant's configuration from database
    const ultravoxConfig = {
      systemPrompt,
      model: assistant.model,
      voice: assistant.voice,
      temperature: assistant.temprature,
      firstSpeaker: assistant.speakFirst === 'AGENT' ? "FIRST_SPEAKER_AGENT" : "FIRST_SPEAKER_USER",
      medium: { 
        webRtc: {} 
      }
    }

    const response = await fetch('https://api.ultravox.ai/api/calls', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': process.env.ULTRAVOX_API_KEY!
      },
      body: JSON.stringify(ultravoxConfig)
    })

    const data = await response.json()
    console.log('Ultravox response:', data)
    
    if (!data.joinUrl) {
      throw new Error(data.detail || 'Failed to create call')
    }

    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    console.error('Create web call error:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create call' },
      { status: 500 }
    )
  }
} 