import { Dialog, DialogContent, DialogHeader, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { Loader2, Mic, MicOff } from "lucide-react"
import { toast } from "sonner"
import { deductCredits } from "@/actions/credit/deductCredits.action"

interface WebCallDialogProps {
  isOpen: boolean
  onClose: () => void
  assistant: {
    id: string
    name: string
    systemPrompt: string
    model: string
    voice: string
    language: string
    speakFirst: 'CLIENT' | 'AGENT'
    temperature: number
    knowledgeBase: Array<{ content: string }>
  }
}

export function WebCallDialog({ isOpen, onClose, assistant }: WebCallDialogProps) {
  const [status, setStatus] = useState("Initializing")
  const [transcript, setTranscript] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [session, setSession] = useState<any>(null)
  const [isMicActive, setIsMicActive] = useState(false)
  const [callStartTime, setCallStartTime] = useState<number | null>(null)

  // Clear transcript and reset states when dialog closes
  useEffect(() => {
    if (!isOpen) {
      setTranscript([])
      setStatus("Initializing")
      setIsLoading(true)
      setIsMicActive(false)
      if (session) {
        session.leaveCall()
        setSession(null)
      }
    }
  }, [isOpen])

  useEffect(() => {
    if (isOpen && assistant?.id) {
      initializeCall()
    }
    return () => {
      if (session) {
        session.leaveCall()
        setSession(null)
      }
    }
  }, [isOpen, assistant?.id])

  const initializeCall = async () => {
    try {
      const { UltravoxSession } = await import('ultravox-client')
      
      const response = await fetch('/api/create-web-call', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          assistantId: assistant.id
        })
      })

      const callDetails = await response.json()
      console.log(callDetails)
      
      if (!callDetails.success) {
        throw new Error(callDetails.error)
      }

      const uvSession = new UltravoxSession({ 
        experimentalMessages: new Set(["debug"]),
        audioContext: new AudioContext(),
      })

      uvSession.addEventListener('status', (e: any) => {
        const newStatus = e.target._status
        setStatus(newStatus)
        console.log(newStatus);
        if (newStatus === 'idle') {
          setIsMicActive(true)
          setCallStartTime(Date.now())
        }
      })

      uvSession.addEventListener('transcripts', (e: any) => {
        const transcripts = e.target._transcripts
        setTranscript(transcripts
          .filter((t: any) => t && t.speaker)
          .map((t: any) => ({
            text: t.text,
            speaker: t.speaker === "user" ? "You" : "Assistant"
          }))
          .map((t: any) => `${t.speaker}: ${t.text}`))
      })

      await uvSession.joinCall(callDetails.data.joinUrl)
      setSession(uvSession)
      setIsLoading(false)

    } catch (error: any) {
      console.error('Error initializing call:', error)
      toast.error(error.message)
      onClose()
    }
  }

  const handleEndCall = async () => {
    try {
      if (session) {
        await session.leaveCall()
        setSession(null)
        if (callStartTime) {
          const callDuration = (Date.now() - callStartTime) / 1000;
          await deductCredits(callDuration);
          console.log(`Call duration: ${callDuration} seconds`)
        }
      }
      onClose()
    } catch (error) {
      console.error('Error ending call:', error)
      toast.error('Failed to end call')
    }
    // finally{
    //   // console.log((Date.now() - callStartTime!)/1000.tofix);
    //   const elapsedTime = Date.now() - callStartTime!
    //   // console.log((elapsedTime/1000).toFixed(3))
    //   console.log(Date.now())
    //   console.log(callStartTime);
    // }
  }

  const toggleMic = () => {
    if (session) {
      session.toggleMic()
      setIsMicActive(!isMicActive)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogDescription>
            Speaking with AI Assistant 
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="text-sm"></div>
              Status: <span className="font-semibold">{status}</span>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <div className="h-[300px] overflow-y-auto border rounded-md p-4">
              {transcript.map((text, i) => (
                <p key={i} className="mb-2">
                  {text}
                </p>
              ))}
            </div>
          )}

          <div className="flex justify-end">
            <Button onClick={handleEndCall} variant="destructive">
              End Call
            </Button>
          </div>
      </DialogContent>
    </Dialog>
   )
}
