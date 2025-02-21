"use client"

import { useState, useEffect } from "react"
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
import { Phone, Plus, ExternalLink, Pencil, Trash2, Loader2 } from "lucide-react"
import { getPhoneNumbers } from "@/actions/user-phone-no/getPhoneNumbers.action"
import { deletePhoneNumber } from "@/actions/user-phone-no/deletePhoneNumber.action"
import { updatePhoneNumber } from "@/actions/user-phone-no/updatePhoneNumber.action"
import { createPhoneNumber } from "@/actions/user-phone-no/createPhoneNumber.action"

interface PhoneNumber {
  id: string
  number: string
  name: string
  sid: string
  authToken: string
}

export default function PhoneNumbersPage() {
  const [phoneNumbers, setPhoneNumbers] = useState<PhoneNumber[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingNumber, setEditingNumber] = useState<PhoneNumber | null>(null)
  const [formData, setFormData] = useState({
    number: "",
    sid: "",
    authToken: "",
    name: ""
  })

  useEffect(() => {
    loadPhoneNumbers()
  }, [])

  const loadPhoneNumbers = async () => {
    try {
      const numbers = await getPhoneNumbers()
      setPhoneNumbers(numbers)
    } catch (error) {
      toast.error("Failed to load phone numbers")
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleEdit = (number: PhoneNumber) => {
    setEditingNumber(number)
    setFormData({
      number: number.number,
      sid: number.sid,
      authToken: number.authToken,
      name: number.name
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this phone number?")) return

    try {
      const result = await deletePhoneNumber({ phoneNumberId: id })
      if (result.success) {
        toast.success("Phone number deleted successfully")
        setPhoneNumbers(prev => prev.filter(num => num.id !== id))
      } else {
        throw new Error(result.error)
      }
    } catch (error) {
      toast.error("Failed to delete phone number")
    }
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      // Validate phone number format (E.164)
      const phoneRegex = /^\+[1-9]\d{1,14}$/
      if (!phoneRegex.test(formData.number)) {
        throw new Error("Phone number must be in E.164 format (e.g., +14155552671)")
      }

      if (editingNumber) {
        const result = await updatePhoneNumber({
          phoneNumberId: editingNumber.id,
          ...formData
        })
        if (result.success) {
          setPhoneNumbers(prev =>
            prev.map(num =>
              num.id === editingNumber.id ? result.data as PhoneNumber : num
            )
          )
          toast.success("Phone number updated successfully")
        } else {
          throw new Error(result.error)
        }
      } else {
        const result = await createPhoneNumber(formData)
        if (result.success) {
          setPhoneNumbers(prev => [...prev, result.data as PhoneNumber])
          toast.success("Phone number added successfully")
        } else {
          throw new Error(result.error)
        }
      }
      handleCloseDialog()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Operation failed")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setEditingNumber(null)
    setFormData({
      number: "",
      sid: "",
      authToken: "",
      name: ""
    })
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
            {phoneNumbers.length == 0 && !isLoading  && (
              <Button 
                variant="outline" 
                className="gap-2"
                onClick={() => window.open('https://www.twilio.com/en-us', '_blank')}
              >
                <ExternalLink size={16} />
                BUY A NUMBER
              </Button>
            )}
            <Button 
              className="gap-2"
              onClick={() => {
                setEditingNumber(null)
                setFormData({
                  number: "",
                  sid: "",
                  authToken: "",
                  name: ""
                })
                setIsDialogOpen(true)
              }}
            >
              <Plus size={16} />
              Add Phone Number
            </Button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : phoneNumbers.length === 0 ? (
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
                          Click on 'HOW TO BUY A NUMBER' button. Sign up your Twilio account.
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
                          Choose any number of your choice and click on "Buy".
                        </li>
                        <li className="flex gap-2">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">5</span>
                          Click on your account name (top left), then scroll down to view your Account SID and Auth Token.
                        </li>
                      </ol>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {phoneNumbers.map((number) => (
                  <div key={number.id} className="rounded-lg border bg-card p-4 space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                          <Phone className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <h4 className="font-semibold">{number.name}</h4>
                          <p className="text-sm text-muted-foreground">{number.number}</p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(number)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(number.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Account SID</span>
                        <span className="font-mono bg-muted px-2 py-1 rounded text-xs">
                          {number.sid.slice(0, 10)}...{number.sid.slice(-4)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Auth Token</span>
                        <span className="font-mono bg-muted px-2 py-1 rounded text-xs">
                          {number.authToken.slice(0, 10)}...{number.authToken.slice(-4)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Phone Number</span>
                        <span className="font-mono">{number.number}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Name</span>
                        <span>{number.name}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>ID: {number.id.slice(0, 8)}...</span>
                        <span>Twilio Number</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>
                {editingNumber ? "Edit Phone Number" : "Add Phone Number"}
              </DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Name*</Label>
                <Input
                  id="name"
                  placeholder="Enter a Name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phone">Phone Number*</Label>
                <Input
                  id="phone"
                  placeholder="Enter Phone Number (e.g., +1234567890)"
                  value={formData.number}
                  onChange={(e) => handleInputChange("number", e.target.value)}
                  required
                  pattern="^\+[1-9]\d{1,14}$"
                  title="Phone number must be in E.164 format (e.g., +1234567890)"
                />
                <p className="text-xs text-muted-foreground">
                  Must be in E.164 format (e.g., +1234567890)
                </p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="sid">Account SID*</Label>
                <Input
                  id="sid"
                  type="password"
                  placeholder="Enter Account SID"
                  value={formData.sid}
                  onChange={(e) => handleInputChange("sid", e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Find this in your Twilio Console
                </p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="token">Auth Token*</Label>
                <Input
                  id="token"
                  type="password"
                  placeholder="Enter Auth Token"
                  value={formData.authToken}
                  onChange={(e) => handleInputChange("authToken", e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Find this in your Twilio Console
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {editingNumber ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  editingNumber ? "Update" : "Create"
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </SidebarInset>
    </SidebarProvider>
  )
}