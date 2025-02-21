
"use client"

import { useState } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import {
  Clock,
  User,
  MessageSquare,
  Volume2,
  Download,
  PlayCircle,
  PauseCircle,
  Activity,
} from "lucide-react"
import { TranscriptView } from "@/components/transcript-view"

interface TranscriptMessage {
  role: 'assistant' | 'customer'
  text: string
  timestamp: string
}

interface CallDetails {
  id: string
  customerName: string
  phoneNumber: string
  timestamp: string
  duration: string
  status: string
  assistantName: string
  campaignName: string
  transcript: TranscriptMessage[]
  audioUrl: string
  callSummary: string
  metrics: {
    totalTurns: number
    avgResponseTime: string
    intentAccuracy: string
    customerSentiment: 'Positive' | 'Neutral' | 'Negative'
  }
}

export function CallDetailsClient({ initialData }: { initialData: CallDetails }) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying)
    // Add actual audio playing logic here
  }

  if (!initialData) {
    return (
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <div className="flex h-screen items-center justify-center">
            <div className="text-center">
              <p>Call details not found</p>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <div className="flex flex-col h-screen">
          <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-background/95">
            <div className="flex items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1" />
              <Separator orientation="vertical" className="mr-2 h-4" />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/call-history">Call History</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Call Details</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
          </header>

          <div className="flex-1 overflow-auto p-6">
            <div className="grid gap-6">
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Customer</CardTitle>
                    <User className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{initialData.customerName}</div>
                    <p className="text-xs text-muted-foreground">{initialData.phoneNumber}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Duration</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{initialData.duration}</div>
                    <p className="text-xs text-muted-foreground">{initialData.timestamp}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Assistant</CardTitle>
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{initialData.assistantName}</div>
                    <p className="text-xs text-muted-foreground">{initialData.campaignName}</p>
                  </CardContent>
                </Card>
               
              </div>

              <Tabs defaultValue="transcript" className="space-y-4">
                <TabsList>
                  <TabsTrigger value="transcript">Transcript</TabsTrigger>
                </TabsList>

                <TabsContent value="transcript" className="space-y-4">
               
                  <Card>
                    <CardHeader>
                      <CardTitle>Transcript</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <TranscriptView callId={initialData.id} />
                    </CardContent>
                  </Card>
                </TabsContent>

             

            
              </Tabs>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}