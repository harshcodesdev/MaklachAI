"use client"

import { useState } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Plus, Bot, Trash2, Settings, MessageSquare, Search } from "lucide-react"
import { toast } from "sonner"

// Types for our assistant
interface Assistant {
  id: string
  name: string
  goal: string
  companyName?: string
  voice: string
  language: string
  systemPrompt: string
  model: string
  maxCallDuration: number
  speakFirst: 'CLIENT' | 'AGENT'
}

// This would come from your API/environment variables
const availableVoices = [
  { id: "mark", name: "Mark (Male)" },
  { id: "anna", name: "Anna (Female)" },
  { id: "josh", name: "Josh (Male)" },
  { id: "emma", name: "Emma (Female)" },
]

const availableLanguages = [
  { id: "english", name: "English" },
  { id: "spanish", name: "Spanish" },
  { id: "french", name: "French" },
  { id: "german", name: "German" },
]

const availableModels = [
  { id: "gpt-4", name: "GPT-4 (Recommended)" },
  { id: "gpt-3.5", name: "GPT-3.5 Turbo" },
]

export default function AssistantsPage() {
  // State for assistants list
  const [assistants, setAssistants] = useState<Assistant[]>([
    {
      id: "1",
      name: "Sales Assistant",
      goal: "Handle sales inquiries and convert leads",
      companyName: "Tech Corp",
      voice: "mark",
      language: "english",
      systemPrompt: "You are a professional sales assistant...",
      model: "gpt-4",
      maxCallDuration: 180,
      speakFirst: 'AGENT'
    },
  ])

  // State for search
  const [searchTerm, setSearchTerm] = useState("")

  // State for dialog
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
const [assistantToDelete, setAssistantToDelete] = useState<Assistant | null>(null)

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedAssistant, setSelectedAssistant] = useState<Assistant | null>(null);
  const [formData, setFormData] = useState<Partial<Assistant>>({
    voice: "mark",
    language: "english",
    model: "gpt-4",
    maxCallDuration: 180,
    speakFirst: 'AGENT'
  });
  // Handler for form input changes
  const handleInputChange = (field: keyof Assistant, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  // Handler for saving assistant (create/update)
  const handleSave = async () => {
    try {
      if (selectedAssistant) {
        // Update existing assistant
        setAssistants(prev =>
          prev.map(a => (a.id === selectedAssistant.id ? { ...a, ...formData } : a))
        )
        toast.success("Assistant updated successfully")
      } else {
        // Create new assistant
        const newAssistant = {
          ...formData,
          id: Math.random().toString(36).substr(2, 9),
        } as Assistant
        setAssistants(prev => [...prev, newAssistant])
        toast.success("Assistant created successfully")
      }
      handleCloseDialog()
    } catch (error) {
      toast.error("Something went wrong")
    }
  }

  const handleEdit = (assistant: Assistant) => {
    setSelectedAssistant(assistant)
    setFormData(assistant)
    setIsDialogOpen(true)
  }
  
  const handleDelete = (assistant: Assistant) => {
    setAssistantToDelete(assistant)
    setIsDeleteDialogOpen(true)
  }
  // Handler for closing dialog and resetting form
  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setSelectedAssistant(null)
    setFormData({
      voice: "mark",
      language: "english",
      model: "gpt-4",
      maxCallDuration: 180,
      speakFirst: 'AGENT'
    })
  }

  // Filter assistants based on search term
  const filteredAssistants = assistants.filter(
    assistant =>
      assistant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      assistant.goal.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbPage>Assistants</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <div className="ml-auto flex items-center gap-4 pr-4">
            <div className="relative w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search assistants..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
  <DialogTrigger asChild>
    <Button className="flex items-center gap-2">
      <Plus size={16} />
      Create Assistant
    </Button>
  </DialogTrigger>
  <DialogContent className="sm:max-w-[600px]">
    <DialogHeader>
      <DialogTitle>
        {selectedAssistant ? "Edit Assistant" : "Create New Assistant"}
      </DialogTitle>
      <DialogDescription>
        Configure your AI assistant's personality and behavior
      </DialogDescription>
    </DialogHeader>

                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Assistant Name</Label>
                    <Input
                      id="name"
                      placeholder="e.g. Sales Assistant"
                      value={formData.name || ""}
                      onChange={(e) => handleInputChange("name", e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="goal">Goal</Label>
                    <Textarea
                      id="goal"
                      placeholder="What is the primary objective of this assistant?"
                      value={formData.goal || ""}
                      onChange={(e) => handleInputChange("goal", e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="voice">Voice</Label>
                      <Select
                        value={formData.voice}
                        onValueChange={(value) => handleInputChange("voice", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select voice" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableVoices.map((voice) => (
                            <SelectItem key={voice.id} value={voice.id}>
                              {voice.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="language">Language</Label>
                      <Select
                        value={formData.language}
                        onValueChange={(value) => handleInputChange("language", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select language" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableLanguages.map((language) => (
                            <SelectItem key={language.id} value={language.id}>
                              {language.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="systemPrompt">System Prompt</Label>
                    <Textarea
                      id="systemPrompt"
                      placeholder="Define the assistant's behavior and knowledge..."
                      className="h-32"
                      value={formData.systemPrompt || ""}
                      onChange={(e) => handleInputChange("systemPrompt", e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="model">Model</Label>
                      <Select
                        value={formData.model}
                        onValueChange={(value) => handleInputChange("model", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select model" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableModels.map((model) => (
                            <SelectItem key={model.id} value={model.id}>
                              {model.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="maxDuration">Max Call Duration (seconds)</Label>
                      <Input
                        id="maxDuration"
                        type="number"
                        value={formData.maxCallDuration || 180}
                        onChange={(e) => handleInputChange("maxCallDuration", parseInt(e.target.value))}
                        min={60}
                        max={600}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={handleCloseDialog}>
                    Cancel
                  </Button>
                  <Button onClick={handleSave}>
                    {selectedAssistant ? "Update" : "Create"} Assistant
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </header>

        <div className="p-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredAssistants.map((assistant) => (
  <Card key={assistant.id} className="group relative overflow-hidden">
    <div  />
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-base font-medium">
        {assistant.name}
      </CardTitle>
      <Bot className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          {assistant.goal}
        </p>
        <div className="flex flex-wrap gap-2 text-sm">
          <div className="rounded-lg bg-primary/10 px-2 py-1">
            {availableVoices.find(v => v.id === assistant.voice)?.name}
          </div>
          <div className="rounded-lg bg-primary/10 px-2 py-1">
            {availableLanguages.find(l => l.id === assistant.language)?.name}
          </div>
          <div className="rounded-lg bg-primary/10 px-2 py-1">
            {availableModels.find(m => m.id === assistant.model)?.name}
          </div>
        </div>
        <div className="flex gap-2">
          <Button className="flex-1" size="sm">
            <MessageSquare className="mr-2 h-4 w-4" />
            Talk
          </Button>
          
          {/* Edit Button */}
          <Button
            variant="outline"
            size="sm"
            className="px-2"
            onClick={() => {
              setSelectedAssistant(assistant);
              setFormData(assistant);
              setIsDialogOpen(true);
            }}
          >
            <Settings className="h-4 w-4" />
          </Button>

          {/* Delete Button */}
          <Button 
            variant="outline" 
            size="sm" 
            className="px-2"
            onClick={() => {
              setAssistants(prev => prev.filter(a => a.id !== assistant.id));
              toast.success(`${assistant.name} deleted successfully`);
            }}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>
    </CardContent>
  </Card>
))}
          </div>

          {filteredAssistants.length === 0 && (
            <div className="flex min-h-[400px] flex-col items-center justify-center rounded-lg border border-dashed">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
                <Bot className="h-10 w-10 text-primary" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">No assistants found</h3>
              <p className="mt-2 text-center text-sm text-muted-foreground">
                {searchTerm ? 
                  "No assistants match your search criteria. Try adjusting your search." :
                  "Get started by creating your first AI assistant."
                }
              </p>
              <Button
                onClick={() => setIsDialogOpen(true)}
                className="mt-4"
              >
                <Plus className="mr-2 h-4 w-4" />
                Create Assistant
              </Button>
            </div>
          )}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}