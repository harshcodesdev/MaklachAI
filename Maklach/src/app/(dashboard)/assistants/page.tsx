"use client"

import { useEffect, useState } from "react"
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
import { Plus, Bot, Trash2, Settings, MessageSquare, Search, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { getAssistantVoices } from "@/actions/agent/getVoiceAssistant.action"
import { getAssistants } from "@/actions/assistant/getAssistants.action"
import { updateAssistant } from "@/actions/assistant/updateAssistant.action"
import { deleteAssistant } from "@/actions/assistant/deleteAssistant.action"
import { speakFirstType } from "@prisma/client"
import { createAssistant } from "@/actions/assistant/createAssistant.action"
import { createCall } from "@/actions/agent/createCall.action"
import { Voices, availableModels, availableLanguages } from "@/lib/constants"
import { FileUpload } from "@/components/ui/file-upload"
import { uploadKnowledgeBase } from "@/actions/assistant/uploadKnowledgeBase.action"
import { WebCallDialog } from "@/components/web-call-dialog"

// Updated Assistant interface to match database schema
interface Assistant {
  id: string
  name: string
  goal?: string
  companyName?: string
  speakFirst: 'CLIENT' | 'AGENT'
  systemPrompt: string
  model: string
  voice: string
  language: string
  temprature: number
  maxCallDuration: number
  userId: string
  createdAt: Date
  updatedAt: Date
}

// This would come from your API/environment variables


export default function AssistantsPage() {
  const [assistants, setAssistants] = useState<Assistant[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const [availableVoices, setAvailableVoices] = useState<any>(Voices);

  const initialFormState = {
    voice: availableVoices[0]?.id || "",  // Use ID instead of name
    language: availableLanguages[0]?.id || "",
    model: availableModels[0]?.name || "",
    maxCallDuration: 180,
    speakFirst: 'AGENT' as const,
    temprature: 0.3,
    name: "",
    goal: "",
    companyName: "",
    systemPrompt: ""
  };

  const [formData, setFormData] = useState<Partial<Assistant>>(initialFormState);

  const [knowledgeBaseFiles, setKnowledgeBaseFiles] = useState<File[]>([])

  const [isDeleting, setIsDeleting] = useState(false)

  const [deletingAssistantId, setDeletingAssistantId] = useState<string | null>(null);

  const [selectedAssistant, setSelectedAssistant] = useState<Assistant | null>(null);

  const [isCallDialogOpen, setIsCallDialogOpen] = useState(false)
  const [selectedAssistantForCall, setSelectedAssistantForCall] = useState<Assistant | null>(null)
  const [phoneNumber, setPhoneNumber] = useState("")
  const [isCallLoading, setIsCallLoading] = useState(false)

  const [isWebCallDialogOpen, setIsWebCallDialogOpen] = useState(false)

  useEffect(() => {

    async function fetchVoices() {
      const res = await getAssistantVoices();
      setAvailableVoices(res.results);
      // console.log(availableVoices);
      console.log(res);

    }

    async function fetchAssistants() {
      setIsLoading(true)
      try {
        const res = await getAssistants();
        console.log(res);
        if (Array.isArray(res)) {
          setAssistants(res as Assistant[]);
        } else {
          toast.error("Failed to load assistants");
        }
      } catch (error) {
        console.error("Error fetching assistants:", error);
        toast.error("Failed to load assistants");
      } finally {
        setIsLoading(false)
      }
    }

    fetchAssistants();

    // fetchVoices();
  }, []);
  // State for search
  const [searchTerm, setSearchTerm] = useState("")

  // State for dialog
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [assistantToDelete, setAssistantToDelete] = useState<Assistant | null>(null)

  // Handler for form input changes
  const handleInputChange = (field: keyof Assistant, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  // Handler for saving assistant (create/update)
  const handleSave = async () => {
    setIsSubmitting(true);
    try {
      if (!formData.name || !formData.systemPrompt) {
        throw new Error("Name and System Prompt are required");
      }

      if (selectedAssistant) {
        // Update existing assistant
        const result = await updateAssistant({
          assistantId: selectedAssistant.id,
          ...formData,
          speakFirst: formData.speakFirst as speakFirstType,
        });

        if (result.success && knowledgeBaseFiles.length > 0) {
          // Upload knowledge base files for existing assistant
          //@ts-ignore
          await uploadKnowledgeBase(knowledgeBaseFiles, result.data.id)
        }

        if (result.success) {
          // @ts-ignore
          setAssistants(prev =>
            prev.map(a => (a.id === selectedAssistant.id ? result.data : a))
          );
          toast.success("Assistant updated successfully");
        } else {
          throw new Error(result.error);
        }
      } else {
        // Create new assistant

        console.log("formdata",formData)
        const result = await createAssistant({
          name: formData.name,
          goal: formData.goal,
          companyName: formData.companyName,
          speakFirst: formData.speakFirst as speakFirstType,
          systemPrompt: formData.systemPrompt,
          model: formData.model || initialFormState.model,
          voice: formData.voice || initialFormState.voice,
          language: formData.language || initialFormState.language,
          temprature: formData.temprature || initialFormState.temprature,
          maxCallDuration: formData.maxCallDuration || initialFormState.maxCallDuration,
        });
        if (result.success) {
          if (knowledgeBaseFiles.length > 0) {
            // Upload knowledge base files for new assistant
            //@ts-ignore
            await uploadKnowledgeBase(knowledgeBaseFiles, result.data.id)
          }
          setAssistants(prev => [...prev, result.data as Assistant]);
          toast.success("Assistant created successfully");
        } else {
          throw new Error(result.error);
        }
      }
      handleCloseDialog();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Operation failed");
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleEdit = (assistant: Assistant) => {
    setSelectedAssistant(assistant);
    setFormData({
      name: assistant.name,
      goal: assistant.goal || "",
      companyName: assistant.companyName || "",
      speakFirst: assistant.speakFirst,
      systemPrompt: assistant.systemPrompt,
      model: assistant.model,
      voice: assistant.voice,
      language: assistant.language,
      temprature: assistant.temprature,
      maxCallDuration: assistant.maxCallDuration
    });
    setIsDialogOpen(true);
  };


  const handleDelete = async (assistant: Assistant) => {
    if (!assistant?.id) return;

    setDeletingAssistantId(assistant.id);
    try {
      const result = await deleteAssistant({
        assistantId: assistant.id
      });

      if (result.success) {
        setAssistants(prev => prev.filter(a => a.id !== assistant.id));
        toast.success(`${assistant.name} deleted successfully`);
      } else {
        toast.error(result.error || "Failed to delete assistant");
      }
    } catch (error) {
      console.error("Error deleting assistant:", error);
      toast.error("Failed to delete assistant");
    } finally {
      setDeletingAssistantId(null);
    }
  };


  // Handler for closing dialog and resetting form
  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedAssistant(null);
    setFormData(initialFormState);
  };


  // Filter assistants based on search term
  const filteredAssistants = assistants.filter(
    assistant =>
      assistant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      assistant.goal?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // const handleInitiateCall = async () => {
  //   setIsCallLoading(true);
  //   try {
  //     if (!selectedAssistantForCall) {
  //       throw new Error("No assistant selected");
  //     }

  //     const result = await createCall({
  //       phoneNumber,
  //       assistantId: selectedAssistantForCall.id
  //     });

  //     if (result.success) {
  //       toast.success("Call initiated successfully");
  //       setIsCallDialogOpen(false);
  //       setPhoneNumber("");
  //     } else {
  //       throw new Error(result.error);
  //     }
  //   } catch (error) {
  //     toast.error(error instanceof Error ? error.message : "Failed to initiate call");
  //   } finally {
  //     setIsCallLoading(false);
  //   }
  // };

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
              <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto scrollbar-none">
              <DialogHeader>
                  <DialogTitle>
                    {selectedAssistant ? "Edit Assistant" : "Create New Assistant"}
                  </DialogTitle>
                  <DialogDescription>
                    Configure your AI assistant's personality and behavior
                  </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4 overflow-y-auto scrollbar-none">
                  <div className="grid grid-cols-2 gap-4">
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
                      <Label htmlFor="companyName">Company Name</Label>
                      <Input
                        id="companyName"
                        placeholder="e.g. Acme Corp"
                        value={formData.companyName || ""}
                        onChange={(e) => handleInputChange("companyName", e.target.value)}
                      />
                    </div>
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
                      <Label htmlFor="speakFirst">Who Speaks First</Label>
                      <Select
                        value={formData.speakFirst}
                        onValueChange={(value) => handleInputChange("speakFirst", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select who speaks first" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="AGENT">Agent</SelectItem>
                          <SelectItem value="CLIENT">Client</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="temprature">Temperature</Label>
                      <Input
                        id="temprature"
                        type="number"
                        step="0.1"
                        min="0"
                        max="1"
                        value={formData.temprature || 0.3}
                        onChange={(e) => handleInputChange("temprature", parseFloat(e.target.value))}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
  <Label htmlFor="voice">Voice</Label>
  <Select
    value={formData.voice || initialFormState.voice}
    onValueChange={(value) => handleInputChange("voice", value)}
  >
    <SelectTrigger>
      <SelectValue placeholder="Select Voice">
        {availableVoices.find((v: any) => v.voiceId === formData.voice)?.name || "Select voice"}
      </SelectValue>
    </SelectTrigger>
    <SelectContent>
      {availableVoices.map((voice: any) => (
        <SelectItem key={voice.voiceId} value={voice.voiceId}>
          {voice.name}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
</div>
                    <div className="grid gap-2">
                      <Label htmlFor="language">Language</Label>
                      <Select
                        value={formData.language || initialFormState.language}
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
                        value={formData.model || initialFormState.model}
                        onValueChange={(value) => handleInputChange("model", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select model" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableModels.map((model) => (
                            <SelectItem key={model.name} value={model.name}>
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

                  <div className="grid gap-2">
                    <Label>Knowledge Base</Label>
                    <FileUpload
                      onFilesSelected={setKnowledgeBaseFiles}
                      accept=".pdf,.docx"
                      multiple={true}
                      loading={isSubmitting}
                    />
                    <p className="text-xs text-muted-foreground">
                      Upload PDF or DOCX files to provide knowledge base for the assistant
                    </p>
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={handleCloseDialog} disabled={isSubmitting}>
                    Cancel
                  </Button>
                  <Button onClick={handleSave} disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {selectedAssistant ? "Updating..." : "Creating..."}
                      </>
                    ) : (
                      <>{selectedAssistant ? "Update" : "Create"} Assistant</>
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </header>
        {isLoading && (
          <div className="flex min-h-[400px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        <div className="p-6">
          {!isLoading && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredAssistants.map((assistant) => (
                <Card key={assistant.id} className="group relative overflow-hidden">
                  <div />
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-base font-medium">
                      {assistant.name}
                    </CardTitle>
                    <Bot className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <p className="text-sm text-muted-foreground">
                        {assistant.goal || "No goal specified"}
                      </p>
                      {assistant.companyName && (
                        <p className="text-sm text-muted-foreground">
                          Company: {assistant.companyName}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-2 text-sm">
                      <div className="rounded-lg bg-primary/10 px-2 py-1">
  {availableVoices.find((v: any) => v.id === assistant.voice)?.name || assistant.voice}
</div>

                        <div className="rounded-lg bg-primary/10 px-2 py-1">
                          {availableLanguages.find(l => l.id === assistant.language)?.name || assistant.language}
                        </div>
                        <div className="rounded-lg bg-primary/10 px-2 py-1">
                          {availableModels.find(m => m.name === assistant.model)?.name || assistant.model}
                        </div>
                        <div className="rounded-lg bg-primary/10 px-2 py-1">
                          Temp: {assistant.temprature}
                        </div>
                        <div className="rounded-lg bg-primary/10 px-2 py-1">
                          Speaks First: {assistant.speakFirst}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          className="flex-1"
                          size="sm"
                          onClick={() => {
                            setSelectedAssistantForCall(assistant);
                            setIsWebCallDialogOpen(true);
                          }}
                        >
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
                          onClick={() => handleDelete(assistant)}
                          disabled={deletingAssistantId === assistant.id}
                        >
                          {deletingAssistantId === assistant.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4 text-destructive" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {!isLoading && filteredAssistants.length === 0 && (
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

        {/* <Dialog open={isCallDialogOpen} onOpenChange={setIsCallDialogOpen}>
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle>Make a Demo Call</DialogTitle>
              <DialogDescription>
                Enter your phone number to receive a call from the assistant.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  placeholder="+1234567890"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  pattern="^\+[1-9]\d{1,14}$"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Enter number in E.164 format (e.g., +14155552671)
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsCallDialogOpen(false);
                  setPhoneNumber("");
                }}
                disabled={isCallLoading}
              >
                Cancel
              </Button>
              <Button
                onClick={handleInitiateCall}
                disabled={isCallLoading || !phoneNumber.match(/^\+[1-9]\d{1,14}$/)}
              >
                {isCallLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Initiating Call...
                  </>
                ) : (
                  "Start Call"
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog> */}

        <WebCallDialog
          isOpen={isWebCallDialogOpen}
          onClose={() => setIsWebCallDialogOpen(false)}
          assistant={selectedAssistantForCall!}
        />
      </SidebarInset>
    </SidebarProvider>
  )
}