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
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Phone, Plus, ExternalLink } from "lucide-react"

interface PhoneNumber {
  id: string
  number: string
  name: string
  sid: string
  authToken: string
}

export default function PhoneNumbersPage() {
  const [phoneNumbers, setPhoneNumbers] = useState<PhoneNumber[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    number: "",
    sid: "",
    authToken: "",
    name: ""
  })
  
  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    try {
      const newPhoneNumber = {
        id: Math.random().toString(36).substr(2, 9),
        ...formData
      }
      setPhoneNumbers(prev => [...prev, newPhoneNumber])
      setIsDialogOpen(false)
      setFormData({
        number: "",
        sid: "",
        authToken: "",
        name: ""
      })
      toast.success("Phone number added successfully")
    } catch (error) {
      toast.error("Failed to add phone number")
    }
  }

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
                  <BreadcrumbPage>Phone Numbers</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <div className="ml-auto flex items-center gap-4 pr-4">
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={() => window.open('https://www.twilio.com/en-us', '_blank')}
            >
              <ExternalLink size={16} />
              GO TO TWILIO
            </Button>
            <Button 
              className="flex items-center gap-2"
              onClick={() => setIsDialogOpen(true)}
            >
              <Plus size={16} />
              Add Phone Number
            </Button>
          </div>
        </header>

        <div className="p-6">
          <div className="mb-8 rounded-lg border bg-card p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Phone className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Follow these steps to buy your Twilio Phone Number</h3>
                <div className="mt-2 text-sm text-muted-foreground">
                  <p className="mb-4">Note: Twilio offers $15 in complimentary credit for new Twilio Users on their Twilio account which can be used to purchase a Twilio number and make outbound calls using that number.</p>
                  <ol className="space-y-3">
                    <li className="flex gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">1</span>
                      Click on 'Go To Twilio' button. Sign up your Twilio account.
                    </li>
                    <li className="flex gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">2</span>
                      Go to "Phone Numbers" in the left panel.
                    </li>
                    <li className="flex gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">3</span>
                      Select "Manage" then "Buy a Number".
                    </li>
                    <li className="flex gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">4</span>
                      Choose any number of your choice and click on "Buy". Now Agree with the T&C and click on Buy.
                    </li>
                    <li className="flex gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">5</span>
                      Click on your account name (top left), then scroll down to view your Account SID and Auth Token.
                    </li>
                    <li className="flex gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">6</span>
                      To add this number to VoiceGenie, click on "Add Phone Number" button above & enter the details and Click on "Save".
                    </li>
                  </ol>
                </div>
              </div>
            </div>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Create Phone Number</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="phone">Phone Number*</Label>
                  <Input
                    id="phone"
                    placeholder="Enter Phone Number"
                    value={formData.number}
                    onChange={(e) => handleInputChange("number", e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="sid">Account SID*</Label>
                  <Input
                    id="sid"
                    type="password"
                    placeholder="Enter Dialer Auth ID"
                    value={formData.sid}
                    onChange={(e) => handleInputChange("sid", e.target.value)}
                  />
                  <span className="text-xs text-muted-foreground">Your AuthId will be encrypted at our end. Nobody will be able to see your AuthId.</span>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="token">Auth Token*</Label>
                  <Input
                    id="token"
                    type="password"
                    placeholder="Enter Dialer Auth Token"
                    value={formData.authToken}
                    onChange={(e) => handleInputChange("authToken", e.target.value)}
                  />
                  <span className="text-xs text-muted-foreground">Your Auth Token will be encrypted at our end. Nobody will be able to see your token.</span>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="name">Name*</Label>
                  <Input
                    id="name"
                    placeholder="Enter a Name for this number"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSave}>
                  Save
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}