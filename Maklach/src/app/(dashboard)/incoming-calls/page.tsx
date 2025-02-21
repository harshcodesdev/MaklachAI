"use client"

import { useState, useEffect } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { updateIncomingCallConfig } from "@/actions/incoming-calls/updateConfig.action"
import { useSession } from "next-auth/react"
import { getAssistants } from "@/actions/assistant/getAssistants.action"
import { getIncomingCallConfig } from "@/actions/incoming-calls/getConfig.action"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"

interface Assistant {
  id: string
  name: string
}

export default function IncomingCallsPage() {
  const { data: session } = useSession()
  const [assistants, setAssistants] = useState<Assistant[]>([])
  const [selectedAssistant, setSelectedAssistant] = useState("")
  const [webhookUrl, setWebhookUrl] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch assistants
        const assistantsResult = await getAssistants()

        console.log(assistantsResult)
        if (assistantsResult) {
          setAssistants(assistantsResult)
        } else {
          toast.error("Failed to load assistants")
        }

        // Fetch current configuration
        if (session?.user?.id) {
          const configResult = await getIncomingCallConfig()
          if (configResult.success && configResult.data) {
            setSelectedAssistant(configResult.data.assistantId)
          }

          // Set webhook URL
          setWebhookUrl(`${window.location.origin}/api/incoming-call/${session.user.id}`)
        }
      } catch (error) {
        toast.error("Failed to load configuration")
      } finally {
        setIsFetching(false)
      }
    }

    if (session?.user?.id) {
      fetchData()
    }
  }, [session])

  const handleSaveConfig = async () => {
    setIsLoading(true)
    try {
      const result = await updateIncomingCallConfig({
        assistantId: selectedAssistant
      })
      if (result.success) {
        toast.success("Configuration updated successfully")
      } else {
        toast.error(result.error)
      }
    } catch (error) {
      toast.error("Failed to update configuration")
    }
    setIsLoading(false)
  }

  if (isFetching) {
    return (
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <div className="flex h-screen items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="mt-2">Loading configuration...</p>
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
        <header className="flex h-16 shrink-0 items-center gap-2 border-b">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbPage>Incoming Calls</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>

        <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
          <Card>
            <CardHeader>
              <CardTitle>Incoming Call Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Select Assistant</label>
                  <Select
                    value={selectedAssistant}
                    onValueChange={setSelectedAssistant}
                    disabled={isLoading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select an assistant" />
                    </SelectTrigger>
                    <SelectContent>
                      {assistants.map((assistant) => (
                        <SelectItem key={assistant.id} value={assistant.id}>
                          {assistant.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium">Webhook URL</label>
                  <div className="mt-1 flex">
                    <input
                      type="text"
                      readOnly
                      value={webhookUrl}
                      className="flex-1 rounded-md border p-2 bg-muted"
                    />
                    <Button
                      variant="outline"
                      className="ml-2"
                      onClick={() => {
                        navigator.clipboard.writeText(webhookUrl)
                        toast.success("Webhook URL copied to clipboard")
                      }}
                    >
                      Copy
                    </Button>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Use this URL in your Twilio Voice Configuration
                  </p>
                </div>

                <Button
                  onClick={handleSaveConfig}
                  disabled={isLoading || !selectedAssistant}
                  className="w-full"
                >
                  {isLoading ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2" />
                      Saving...
                    </div>
                  ) : (
                    "Save Configuration"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}