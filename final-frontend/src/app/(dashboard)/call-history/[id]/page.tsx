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
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Clock,
  Phone,
  User,
  MessageSquare,
  VolumeX,
  Volume2,
  Download,
  PlayCircle,
  PauseCircle,
  Activity,
} from "lucide-react"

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

// In a real app, this would be fetched from your API
const sampleCallDetails: CallDetails = {
  id: "call-123",
  customerName: "Harsh Deep",
  phoneNumber: "917017446342",
  timestamp: "February 02, 03:34 pm",
  duration: "1 min 51 secs",
  status: "ENDED",
  assistantName: "Jessica",
  campaignName: "demo",
  transcript: [
    {
      role: "assistant",
      text: "Hello! This is Jessica from Demo company. How are you today?",
      timestamp: "00:00"
    },
    {
      role: "customer",
      text: "Hi, I'm doing well, thanks.",
      timestamp: "00:03"
    },
    {
      role: "assistant",
      text: "Great to hear that! I'm calling to discuss our new services...",
      timestamp: "00:05"
    }
  ],
  audioUrl: "/sample-audio.mp3",
  callSummary: "Initial greeting and introduction completed. Customer showed interest in the service. Key points discussed included product features and pricing.",
  metrics: {
    totalTurns: 12,
    avgResponseTime: "1.2s",
    intentAccuracy: "95%",
    customerSentiment: "Positive"
  }
}

export default function CallDetailsPage({ params }: { params: { id: string } }) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying)
    // Add actual audio playing logic here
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
              {/* Call Overview Section */}
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Customer</CardTitle>
                    <User className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{sampleCallDetails.customerName}</div>
                    <p className="text-xs text-muted-foreground">
                      {sampleCallDetails.phoneNumber}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Duration</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{sampleCallDetails.duration}</div>
                    <p className="text-xs text-muted-foreground">{sampleCallDetails.timestamp}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Assistant</CardTitle>
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{sampleCallDetails.assistantName}</div>
                    <p className="text-xs text-muted-foreground">{sampleCallDetails.campaignName}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Metrics</CardTitle>
                    <Activity className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{sampleCallDetails.metrics.intentAccuracy}</div>
                    <p className="text-xs text-muted-foreground">Intent Accuracy</p>
                  </CardContent>
                </Card>
              </div>

              {/* Main Content */}
              <Tabs defaultValue="transcript" className="space-y-4">
                <TabsList>
                  <TabsTrigger value="transcript">Transcript</TabsTrigger>
                  <TabsTrigger value="audio">Audio</TabsTrigger>
                  <TabsTrigger value="analytics">Analytics</TabsTrigger>
                </TabsList>

                <TabsContent value="transcript" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Call Summary</CardTitle>
                      <CardDescription>
                        {sampleCallDetails.callSummary}
                      </CardDescription>
                    </CardHeader>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Transcript</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[600px] pr-4">
                        <div className="space-y-4">
                          {sampleCallDetails.transcript.map((message, index) => (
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
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="audio">
                  <Card>
                    <CardHeader>
                      <CardTitle>Audio Recording</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={handlePlayPause}
                            >
                              {isPlaying ? (
                                <PauseCircle className="h-6 w-6" />
                              ) : (
                                <PlayCircle className="h-6 w-6" />
                              )}
                            </Button>
                            <span className="text-sm">00:00 / {sampleCallDetails.duration}</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <Button variant="outline" size="icon">
                              <Volume2 className="h-4 w-4" />
                            </Button>
                            <Button variant="outline">
                              <Download className="mr-2 h-4 w-4" />
                              Download Recording
                            </Button>
                          </div>
                        </div>
                        <div className="h-2 bg-muted rounded-full">
                          <div
                            className="h-full bg-primary rounded-full"
                            style={{ width: `${(currentTime / 100) * 100}%` }}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="analytics">
                  <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                      <CardHeader>
                        <CardTitle>Call Metrics</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span>Total Turns</span>
                          <span className="font-bold">{sampleCallDetails.metrics.totalTurns}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Average Response Time</span>
                          <span className="font-bold">{sampleCallDetails.metrics.avgResponseTime}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Intent Accuracy</span>
                          <span className="font-bold">{sampleCallDetails.metrics.intentAccuracy}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Customer Sentiment</span>
                          <span className={`font-bold ${
                            sampleCallDetails.metrics.customerSentiment === 'Positive' 
                              ? 'text-green-600' 
                              : sampleCallDetails.metrics.customerSentiment === 'Negative'
                              ? 'text-red-600'
                              : 'text-yellow-600'
                          }`}>
                            {sampleCallDetails.metrics.customerSentiment}
                          </span>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Call Timeline</CardTitle>
                      </CardHeader>
                      <CardContent>
                        {/* Add timeline visualization here */}
                        <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                          Timeline visualization would go here
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}