"use client"

import { useEffect, useState, use } from "react"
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
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "sonner"
import { Plus, Search, Pencil, Trash2, Upload, Loader2, RefreshCcw } from "lucide-react"

import { getContacts } from "@/actions/contactList/contact/getContacts.action"
import { addContact } from "@/actions/contactList/contact/addContact.action"
import { updateContact } from "@/actions/contactList/contact/updateContact.action"
import { deleteContact } from "@/actions/contactList/contact/deleteContact.action"
import { addListData } from "@/actions/contactList/addListData.action"
import { getContactListDetails } from "@/actions/contactList/getContactListDetails"

interface Contact {
  id: string
  name?: string
  phoneNumber: string
  email?: string
  context?: string
}

export default function ContactListDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const [contacts, setContacts] = useState<Contact[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddContactOpen, setIsAddContactOpen] = useState(false)
  const [editingContact, setEditingContact] = useState<Contact | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    phoneNumber: "",
    email: "",
    context: ""
  })

  const [listName, setListName] = useState<string>("")

  useEffect(() => {
    // Fetch list details
    const fetchListDetails = async () => {
      try {
        const result = await getContactListDetails(resolvedParams.id)
        if (result.success && result.data) {
          setListName(result.data.name)
        }
      } catch (error) {
        toast.error("Failed to load list details")
      }
    }

    fetchListDetails()
    loadContacts()
  }, [resolvedParams.id])


  const loadContacts = async () => {
    setIsLoading(true)
    try {
      const result = await getContacts(resolvedParams.id)
      if (result.success && result.data) {
        setContacts(result.data as Contact[])
      } else if (!result.success) {
        throw new Error(result.error)
      }
    } catch (error) {
      toast.error("Failed to load contacts")
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.name.endsWith('.xlsx')) {
      toast.error("Please upload an Excel file")
      return
    }

    const formData = new FormData()
    formData.append("file", file)
    formData.append("contactListId", resolvedParams.id)

    try {
      const result = await addListData(formData)
      if (result.success) {
        toast.success(result.message)
        await loadContacts()
      } else {
        throw new Error(result.message)
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to upload contacts")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
  
    try {
      if (!formData.phoneNumber) {
        throw new Error("Phone number is required")
      }
  
      if (editingContact) {
        const result = await updateContact({
          id: editingContact.id,
          ...formData
        })
        if (result.success) {
          toast.success("Contact updated successfully")
          setContacts(prev => prev.map(contact => 
            contact.id === editingContact.id ? result.data as Contact : contact
          ))
          // Close dialog and reset form after successful update
          setIsAddContactOpen(false)
          setEditingContact(null)
          setFormData({
            name: "",
            phoneNumber: "",
            email: "",
            context: ""
          })
        } else {
          throw new Error(result.error)
        }
      } else {
        const result = await addContact({
          ...formData,
          contactListId: resolvedParams.id
        })
        if (result.success) {
          toast.success("Contact added successfully")
          setContacts(prev => [...prev, result.data as Contact])
          // Close dialog and reset form after successful creation
          setIsAddContactOpen(false)
          setFormData({
            name: "",
            phoneNumber: "",
            email: "",
            context: ""
          })
        } else {
          throw new Error(result.error)
        }
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Operation failed")
    } finally {
      setIsSubmitting(false)
    }
  }
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this contact?")) return

    try {
      const result = await deleteContact(id)
      if (result.success) {
        toast.success("Contact deleted successfully")
        setContacts(prev => prev.filter(contact => contact.id !== id))
      } else {
        throw new Error(result.error)
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete contact")
    }
  }

  const filteredContacts = contacts.filter(contact =>
    Object.values(contact).some(value =>
      value?.toString().toLowerCase().includes(searchTerm.toLowerCase())
    )
  )

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-background/95">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/contact-list">Contact List</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{listName}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-[80vh]">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          ) : contacts.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-[80vh]">
              <div className="w-20 h-20 bg-blue-500 rounded-full flex items-center justify-center mb-6">
                <img src="/api/placeholder/80/80" alt="Logo" className="w-12 h-12" />
              </div>
              <h2 className="text-2xl font-semibold bg-gradient-to-r from-blue-500 to-teal-400 bg-clip-text text-transparent">
                No contacts in this list
              </h2>
              <p className="text-muted-foreground mt-2 mb-8">
                You can either Upload Contacts or Create Manually
              </p>
              <div className="flex flex-col items-center gap-4">
                <div className="flex gap-4">
                  <Button className="flex items-center gap-2">
                    <label className="cursor-pointer flex items-center gap-2">
                      <Upload className="w-4 h-4" />
                      Upload Contacts
                      <Input
                        type="file"
                        className="hidden"
                        accept=".xlsx"
                        onChange={handleFileUpload}
                      />
                    </label>
                  </Button>
                </div>
                <div className="flex items-center gap-4 mt-2">
                  <span className="text-muted-foreground">OR</span>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setIsAddContactOpen(true)}
                >
                  Create Manually
                </Button>
              </div>
            </div>
          ) : (
            <div className="p-4">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  {/* <Button variant="outline" size="sm">
                    Dynamic Personalization
                  </Button> */}
                  <div className="relative w-64">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search contacts..."
                      className="pl-8"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline">
                    <RefreshCcw className="w-4 h-4 mr-2" />
                    REFRESH
                  </Button>
                  <Button>
                    <label className="cursor-pointer flex items-center gap-2">
                      <Upload className="w-4 h-4" />
                      UPLOAD
                      <Input
                        type="file"
                        className="hidden"
                        accept=".xlsx"
                        onChange={handleFileUpload}
                      />
                    </label>
                  </Button>
                  {/* <Button>
                    Import from CRM
                  </Button> */}
                  <Button onClick={() => setIsAddContactOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add New Contact
                  </Button>
                </div>
              </div>

              <div className="rounded-lg border bg-card">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Phone Number</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Context</TableHead>
                      <TableHead>Action</TableHead>

                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredContacts.map((contact) => (
                      <TableRow key={contact.id}>
                 
                        <TableCell>{contact.name}</TableCell>
                        <TableCell>{contact.phoneNumber}</TableCell>
                        <TableCell>{contact.email}</TableCell>
                        <TableCell>{contact.context}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditingContact(contact)
                                setFormData({
                                  name: contact.name || "",
                                  phoneNumber: contact.phoneNumber,
                                  email: contact.email || "",
                                  context: contact.context || ""
                                })
                                setIsAddContactOpen(true)
                              }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(contact.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </main>

        <Dialog open={isAddContactOpen} onOpenChange={setIsAddContactOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingContact ? "Edit Contact" : "Add New Contact"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label>Name</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter name"
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Phone Number*</Label>
                  <Input
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData(prev => ({ ...prev, phoneNumber: e.target.value }))}
                    placeholder="Enter phone number"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="Enter email"
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Context</Label>
                  <Input
                    value={formData.context}
                    onChange={(e) => setFormData(prev => ({ ...prev, context: e.target.value }))}
                    placeholder="Enter context"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="outline" type="button" onClick={() => {
                  setIsAddContactOpen(false)
                  setEditingContact(null)
                  setFormData({
                    name: "",
                    phoneNumber: "",
                    email: "",
                    context: ""
                  })
                }}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {editingContact ? "Updating..." : "Adding..."}
                    </>
                  ) : (
                    editingContact ? "Update Contact" : "Add Contact"
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </SidebarInset>
    </SidebarProvider>
  )
}