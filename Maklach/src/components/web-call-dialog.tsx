import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { Loader2, Mic, MicOff } from "lucide-react"
import { toast } from "sonner"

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
      
      if (!callDetails.success) {
        throw new Error(callDetails.error)
      }

      const uvSession = new UltravoxSession({ 
        experimentalMessages: new Set(["debug"]),
        audioContext: new AudioContext(),
        // audio: {
        //   enableEchoCancellation: true,
        //   enableNoiseSuppression: true,
        //   enableAutoGainControl: true
        // }
      })

      uvSession.addEventListener('status', (e: any) => {
        const newStatus = e.target._status
        setStatus(newStatus)
        if (newStatus === 'connected') {
          setIsMicActive(true)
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

    } catch (error) {
      console.error('Error initializing call:', error)
      toast.error('Failed to initialize call')
      onClose()
    }
  }

  const handleEndCall = async () => {
    try {
      if (session) {
        await session.leaveCall()
        setSession(null)
      }
      onClose()
    } catch (error) {
      console.error('Error ending call:', error)
      toast.error('Failed to end call')
    }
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
          {/* <DialogTitle>Call with {assistant.name}</DialogTitle> */}
          <DialogDescription>
            Speaking with AI Assistant 
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="text-sm">
              Status: <span className="font-semibold">{status}</span>
            </div>
            {/* {!isLoading && (
              <Button
                variant="outline"
                size="sm"
                onClick={toggleMic}
                className={isMicActive ? "bg-green-100" : ""}
              >
                {isMicActive ? (
                  <Mic className="h-4 w-4 mr-2" />
                ) : (
                  <MicOff className="h-4 w-4 mr-2" />
                )}
                {isMicActive ? "Mic On" : "Mic Off"}
              </Button>
            )} */}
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
        </div>
      </DialogContent>
    </Dialog>
  )
} 