"use client"

import { useState, useEffect } from "react"
import { createCampaign } from "@/actions/campaign/createCampaign.actions"
import { AppSidebar } from "@/components/app-sidebar"
import { 
  Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage 
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { 
  SidebarInset, SidebarProvider, SidebarTrigger 
} from "@/components/ui/sidebar"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Progress } from "@/components/ui/progress"
import { 
  Card, CardContent, CardHeader
} from "@/components/ui/card"
import { toast } from "sonner"
import { 
  RefreshCw, Plus, Search, Play, Pause, Pencil
} from "lucide-react"
import { getAssistants } from "@/actions/assistant/getAssistants.action"
import { getPhoneNumbers } from "@/actions/user-phone-no/getPhoneNumbers.action"
import { getContactLists } from "@/actions/contactList/getContactList.action"

interface Campaign {
  id: string
  name: string
  description?: string
  createdAt: string
  phoneNumber: string
  assistant: string
  contactList: string
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'PAUSED'
  type: 'OUTBOUND_CALLS' | 'SMS' | 'MIXED'
  stats: {
    totalCalls: number
    answeredCalls: number
    failedCalls: number
    totalContacts: number
    completedContacts: number
  }
  schedule: {
    maxAttempts: number
    callsPerDay: number
    scheduleStart?: string
    scheduleEnd?: string
    timezone: string
  }
}

interface Assistant {
  id: string
  name: string
}

interface PhoneNumber {
  id: string
  number: string
}

interface ContactList {
  id: string
  name: string
  _count: {
    contacts: number
  }
}

interface FormData {
  name: string
  description: string
  assistantId: string
  numberId: string
  contactListId: string
  maxAttempts: number
  callsPerDay: number
  scheduleStart: string
  scheduleEnd: string
  timezone: string
  type: 'OUTBOUND_CALLS' | 'SMS' | 'MIXED'
}

export default function CampaignsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [assistants, setAssistants] = useState<Assistant[]>([])
  const [phoneNumbers, setPhoneNumbers] = useState<PhoneNumber[]>([])
  const [contactLists, setContactLists] = useState<ContactList[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [testMode, setTestMode] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null)
  const [formData, setFormData] = useState<FormData>({
    name: "",
    description: "",
    assistantId: "",
    numberId: "",
    contactListId: "",
    maxAttempts: 3,
    callsPerDay: 100,
    scheduleStart: "",
    scheduleEnd: "",
    timezone: "UTC",
    type: "OUTBOUND_CALLS"
  })

  useEffect(() => {
    const loadFormData = async () => {
      try {
        const [assistantsData, numbersData, listsData] = await Promise.all([
          getAssistants(),
          getPhoneNumbers(),
          getContactLists()
        ])
        setAssistants(assistantsData)
        setPhoneNumbers(numbersData)
        setContactLists(listsData)
      } catch (error) {
        toast.error("Failed to load form data. Please refresh the page.")
      }
    }
    loadFormData()
  }, [])

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setSelectedCampaign(null)
    setFormData({
      name: "",
      description: "",
      assistantId: "",
      numberId: "",
      contactListId: "",
      maxAttempts: 3,
      callsPerDay: 100,
      scheduleStart: "",
      scheduleEnd: "",
      timezone: "UTC",
      type: "OUTBOUND_CALLS"
    })
  }

  const handleEditCampaign = (campaign: Campaign) => {
    setSelectedCampaign(campaign)
    setFormData({
      name: campaign.name,
      description: campaign.description || "",
      assistantId: assistants.find(a => a.name === campaign.assistant)?.id || "",
      numberId: phoneNumbers.find(p => p.number === campaign.phoneNumber)?.id || "",
      contactListId: contactLists.find(c => c.name === campaign.contactList)?.id || "",
      maxAttempts: campaign.schedule.maxAttempts,
      callsPerDay: campaign.schedule.callsPerDay,
      scheduleStart: campaign.schedule.scheduleStart || "",
      scheduleEnd: campaign.schedule.scheduleEnd || "",
      timezone: campaign.schedule.timezone,
      type: campaign.type
    })
    setIsDialogOpen(true)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsLoading(true)

    try {
      const formDataToSend = new FormData(event.currentTarget)
      
      const scheduleStart = formDataToSend.get('scheduleStart') as string
      const scheduleEnd = formDataToSend.get('scheduleEnd') as string
      
      if (scheduleStart && scheduleEnd && scheduleStart >= scheduleEnd) {
        throw new Error('End time must be after start time')
      }

      if (selectedCampaign) {
        // Update existing campaign
        setCampaigns(prev =>
          prev.map(campaign =>
            campaign.id === selectedCampaign.id
              ? {
                  ...campaign,
                  ...formData,
                  phoneNumber: phoneNumbers.find(p => p.id === formData.numberId)?.number || '',
                  assistant: assistants.find(a => a.id === formData.assistantId)?.name || '',
                  contactList: contactLists.find(c => c.id === formData.contactListId)?.name || '',
                }
              : campaign
          )
        )
        toast.success("Campaign updated successfully!")
      } else {
        // Create new campaign
        const result = await createCampaign(formDataToSend)
        
        if (result.success) {
          const newCampaign: Campaign = {
            id: result.campaign!.id,
            name: formData.name,
            description: formData.description,
            createdAt: new Date().toLocaleString(),
            phoneNumber: phoneNumbers.find(p => p.id === formData.numberId)?.number || '',
            assistant: assistants.find(a => a.id === formData.assistantId)?.name || '',
            contactList: contactLists.find(c => c.id === formData.contactListId)?.name || '',
            status: 'PENDING',
            type: formData.type,
            stats: {
              totalCalls: 0,
              answeredCalls: 0,
              failedCalls: 0,
              totalContacts: contactLists.find(c => c.id === formData.contactListId)?._count.contacts || 0,
              completedContacts: 0
            },
            schedule: {
              maxAttempts: formData.maxAttempts,
              callsPerDay: formData.callsPerDay,
              scheduleStart: formData.scheduleStart,
              scheduleEnd: formData.scheduleEnd,
              timezone: formData.timezone
            }
          }
          setCampaigns(prev => [newCampaign, ...prev])
          toast.success("Campaign created successfully!")
        } else {
          toast.error(result.message || "Failed to create campaign")
        }
      }

      handleCloseDialog()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Operation failed")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <div className="flex flex-col h-screen">
          <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-background/95 px-4 md:px-6">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbPage>Campaigns</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </header>

          <main className="flex-1 overflow-y-auto">
            {campaigns.length === 0 ? (
              <div className="flex flex-col items-center justify-center min-h-[80vh]">
                {/* Empty state remains the same */}
                <div className="w-20 h-20 bg-blue-500 rounded-full flex items-center justify-center mb-6">
                  <img src="/api/placeholder/80/80" alt="Logo" className="w-12 h-12" />
                </div>
                <h2 className="text-2xl font-semibold bg-gradient-to-r from-blue-500 to-teal-400 bg-clip-text text-transparent">
                  Start Your First Campaign
                </h2>
                <p className="text-muted-foreground mt-2 mb-8 text-center px-4">
                  Creating campaigns will help you accomplish your goals, such as lead generation.
                </p>
                <Button
                  className="flex items-center gap-2"
                  onClick={() => setIsDialogOpen(true)}
                >
                  <Plus className="w-4 h-4" />
                  Create New Campaign
                </Button>
              </div>
            ) : (
              <div className="p-4 md:p-6 space-y-4">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Switch
                        id="test-mode"
                        checked={testMode}
                        onCheckedChange={setTestMode}
                      />
                      <Label htmlFor="test-mode">Test Mode</Label>
                    </div>
                    <Button variant="outline" size="sm">
                      <RefreshCw className="w-4 h-4 mr-2" />
                      REFRESH
                    </Button>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="relative w-64">
                      <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search campaign..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-8"
                      />
                    </div>
                    <Button
                      className="flex items-center gap-2"
                      onClick={() => setIsDialogOpen(true)}
                    >
                      <Plus className="w-4 h-4" />
                      Create New Campaign
                    </Button>
                  </div>
                </div>

          <div className="grid gap-4">
  {campaigns.map((campaign) => (
    <Card key={campaign.id} className="overflow-hidden">
      <CardHeader className="p-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold">{campaign.name}</h3>
              <span className={`px-2 py-0.5 rounded-full text-xs ${
                campaign.status === 'RUNNING' ? 'bg-green-100 text-green-800' :
                campaign.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                campaign.status === 'COMPLETED' ? 'bg-blue-100 text-blue-800' :
                campaign.status === 'FAILED' ? 'bg-red-100 text-red-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {campaign.status}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Created {campaign.createdAt} • {campaign.type}
            </p>
            {campaign.description && (
              <p className="text-sm text-muted-foreground">{campaign.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleEditCampaign(campaign)}
            >
              <Pencil className="w-4 h-4 mr-2" />
              Edit
            </Button>
            {campaign.status === 'PENDING' && (
              <Button variant="outline" size="sm">
                <Play className="w-4 h-4 mr-2" />
                START
              </Button>
            )}
            {campaign.status === 'RUNNING' && (
              <Button variant="outline" size="sm">
                <Pause className="w-4 h-4 mr-2" />
                PAUSE
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-4">
            <div>
              <Label className="text-sm text-muted-foreground">Phone Number</Label>
              <p className="text-sm font-medium">{campaign.phoneNumber}</p>
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Voice Assistant</Label>
              <p className="text-sm font-medium">{campaign.assistant}</p>
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Contact List</Label>
              <p className="text-sm font-medium">{campaign.contactList}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label className="text-sm text-muted-foreground">Schedule</Label>
              <div className="text-sm">
                <p>Max Attempts: {campaign.schedule.maxAttempts}</p>
                <p>Calls Per Day: {campaign.schedule.callsPerDay}</p>
                {campaign.schedule.scheduleStart && (
                  <p>Time: {campaign.schedule.scheduleStart} - {campaign.schedule.scheduleEnd}</p>
                )}
                <p>Timezone: {campaign.schedule.timezone}</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label className="text-sm text-muted-foreground">Progress</Label>
              <span className="text-sm font-medium">
                {campaign.stats.completedContacts}/{campaign.stats.totalContacts}
              </span>
            </div>
            <Progress 
              value={(campaign.stats.completedContacts / campaign.stats.totalContacts) * 100} 
              className="h-2"
            />
            <div className="grid grid-cols-3 gap-2 mt-4">
              <div className="text-center">
                <div className="text-lg font-semibold">{campaign.stats.totalCalls}</div>
                <Label className="text-xs text-muted-foreground">Total Calls</Label>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-green-600">
                  {campaign.stats.answeredCalls}
                </div>
                <Label className="text-xs text-muted-foreground">Answered</Label>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-red-600">
                  {campaign.stats.failedCalls}
                </div>
                <Label className="text-xs text-muted-foreground">Failed</Label>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  ))}
</div>
              </div>
            )}
          </main>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                        <DialogTitle>
  {selectedCampaign ? "Edit Campaign" : "Create Campaign"}
</DialogTitle>            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Campaign Name*</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="Enter campaign name"
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Enter campaign description"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="assistantId">Assistant*</Label>
                  <Select name="assistantId" required>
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

                <div className="grid gap-2">
                  <Label htmlFor="numberId">Phone Number*</Label>
                  <Select name="numberId" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a phone number" />
                    </SelectTrigger>
                    <SelectContent>
                      {phoneNumbers.map((number) => (
                        <SelectItem key={number.id} value={number.id}>
                          {number.number}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="contactListId">Contact List*</Label>
                  <Select name="contactListId" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a contact list" />
                    </SelectTrigger>
                    <SelectContent>
                      {contactLists.map((list) => (
                        <SelectItem key={list.id} value={list.id}>
                          {list.name} ({list._count.contacts} contacts)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="maxAttempts">Maximum Attempts</Label>
                    <Input
                      id="maxAttempts"
                      name="maxAttempts"
                      type="number"
                      min="1"
                      max="10"
                      defaultValue="3"
                    />
                  </div>
                  
                  <div className="grid gap-2">
                    <Label htmlFor="callsPerDay">Calls Per Day</Label>
                    <Input
                      id="callsPerDay"
                      name="callsPerDay"
                      type="number"
                      min="1"
                      max="1000"
                      defaultValue="100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="scheduleStart">Schedule Start</Label>
                    <Input
                      id="scheduleStart"
                      name="scheduleStart"
                      type="time"
                    />
                  </div>
                  
                  <div className="grid gap-2">
                    <Label htmlFor="scheduleEnd">Schedule End</Label>
                    <Input
                      id="scheduleEnd"
                      name="scheduleEnd"
                      type="time"
                    />
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="type">Campaign Type</Label>
                  <Select name="type" defaultValue="OUTBOUND_CALLS">
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="OUTBOUND_CALLS">Outbound Calls</SelectItem>
                      <SelectItem value="SMS">SMS</SelectItem>
                      <SelectItem value="MIXED">Mixed (Calls & SMS)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select name="timezone" defaultValue="UTC">
                    <SelectTrigger>
                      <SelectValue placeholder="Select timezone" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="UTC">UTC</SelectItem>
                      <SelectItem value="America/New_York">Eastern Time</SelectItem>
                      <SelectItem value="America/Chicago">Central Time</SelectItem>
                      <SelectItem value="America/Denver">Mountain Time</SelectItem>
                      <SelectItem value="America/Los_Angeles">Pacific Time</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  type="button" 
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading}>
  {isLoading ? (selectedCampaign ? "Updating..." : "Creating...") : 
   selectedCampaign ? "Update Campaign" : "Create Campaign"}
</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </SidebarInset>
    </SidebarProvider>
  )
}