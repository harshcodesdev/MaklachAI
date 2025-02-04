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
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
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
import { Plus, Search, Pencil, Trash2, Loader2, AlertCircle } from "lucide-react"
import { Label } from "@/components/ui/label"
import Link from "next/link"

import { getContactLists } from "@/actions/contactList/getContactList.action"
import { createContactList } from "@/actions/contactList/createContactList.action"
import { deleteContactList } from "@/actions/contactList/deleteContactList.action"
import { updateContactList } from "@/actions/contactList/updateContactList.action"
import { getCampaignsByContactList } from "@/actions/campaign/campaigns.actions"

export interface ListFormData {
  name: string
  description: string
  file: File | null
}

export interface ContactList {
  id: string
  name: string
  description: string
  createdAt: string
  totalContacts: number
  file?: File | null
}

interface CampaignReference {
  id: string
  name: string
}

export default function ContactListPage() {
  const [lists, setLists] = useState<ContactList[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isErrorDialogOpen, setIsErrorDialogOpen] = useState(false)
  const [campaignReferences, setCampaignReferences] = useState<CampaignReference[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [editingList, setEditingList] = useState<ContactList | null>(null)
  const [formData, setFormData] = useState<ListFormData>({
    name: "",
    description: "",
    file: null
  })

  // Fetch contact lists
  useEffect(() => {
    loadContactLists()
  }, [])

  const loadContactLists = async () => {
    try {
      const data = await getContactLists()
      setLists(data.map(list => ({
        id: list.id,
        name: list.name,
        description: list.description,
        createdAt: new Date().toLocaleString(),
        totalContacts: list._count.contacts
      })))
    } catch (error) {
      toast.error("Failed to load contact lists")
    } finally {
      setIsLoading(false)
    }
  }

  // Filter lists based on search term
  const filteredLists = lists.filter(list => 
    list.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    list.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      if (!formData.name.trim()) {
        throw new Error("Please enter a list name")
      }

      if (editingList) {
        // Handle update
        const result = await updateContactList({
          id: editingList.id,
          name: formData.name,
          description: formData.description
        })

        if (result.success) {
          toast.success("Contact list updated successfully")
          await loadContactLists() // Reload lists
        } else {
          throw new Error(result.error)
        }
      } else {
        // Handle create
        const result = await createContactList({
          name: formData.name,
          description: formData.description
        })

        if (result.success) {
          toast.success("Contact list created successfully")
          await loadContactLists() // Reload lists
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

  const handleEdit = (list: ContactList) => {
    setEditingList(list)
    setFormData({
      name: list.name,
      description: list.description,
      file: null
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    try {
      // First check if the contact list is being used in any campaigns
      const campaigns = await getCampaignsByContactList(id)
      
      if (campaigns && campaigns.length > 0) {
        setCampaignReferences(campaigns)
        setIsErrorDialogOpen(true)
        return
      }

      // If not being used, proceed with deletion
      const result = await deleteContactList(id)
      if (result.success) {
        toast.success("Contact list deleted successfully")
        await loadContactLists() // Reload lists
      } else {
        throw new Error(result.error)
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete contact list")
    }
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setEditingList(null)
    setFormData({
      name: "",
      description: "",
      file: null
    })
  }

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
                  <BreadcrumbPage>Contact Lists</BreadcrumbPage>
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
          ) : lists.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-[80vh]">
              <div className="w-20 h-20 bg-blue-500 rounded-full flex items-center justify-center mb-6">
                <img src="/api/placeholder/80/80" alt="Logo" className="w-12 h-12" />
              </div>
              <h2 className="text-2xl font-semibold bg-gradient-to-r from-blue-500 to-teal-400 bg-clip-text text-transparent">
                Create your First Contact List
              </h2>
              <p className="text-muted-foreground mt-2 mb-8">
                Import contacts to organize and manage your customer base.
              </p>
              <Button 
                className="flex items-center gap-2"
                onClick={() => setIsDialogOpen(true)}
              >
                <Plus className="w-4 h-4" />
                CREATE FIRST CONTACT LIST
              </Button>
            </div>
          ) : (
            <div className="p-4">
              <div className="flex justify-between items-center mb-6">
                <div className="relative w-64">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search contact lists..."
                    className="pl-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button 
                  className="flex items-center gap-2"
                  onClick={() => setIsDialogOpen(true)}
                >
                  <Plus className="w-4 h-4" />
                  Add New Contact List
                </Button>
              </div>

              <div className="rounded-lg border bg-card">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Created At</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Total Contacts</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLists.map((list) => (
                      <TableRow key={list.id}>
                        <TableCell>
                          <Link href={`/contact-list/${list.id}`}>
                            <span className="font-medium underline">{list.name}</span>
                          </Link>
                        </TableCell>
                        <TableCell>{list.createdAt}</TableCell>
                        <TableCell>{list.description}</TableCell>
                        <TableCell>{list.totalContacts}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(list)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(list.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </main>

        {/* Create/Edit Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>
                {editingList ? "Edit Contact List" : "Create Contact List"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label>List Name</Label>
                  <Input
                    placeholder="Enter list name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Description</Label>
                  <Textarea
                    placeholder="Enter description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="outline" type="button" onClick={handleCloseDialog}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {editingList ? "Updating..." : "Creating..."}
                    </>
                  ) : (
                    editingList ? "Update List" : "Create List"
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Error Dialog */}
        <Dialog open={isErrorDialogOpen} onOpenChange={setIsErrorDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
              <div className="flex items-center gap-2 text-destructive">
                <AlertCircle className="h-6 w-6" />
                <DialogTitle>Unable to Delete Contact List</DialogTitle>
              </div>
              <DialogDescription className="pt-4">
                This contact list cannot be deleted because it's currently being used in the following campaigns:
              </DialogDescription>
            </DialogHeader>
            
            <div className="my-4 space-y-3">
              <div className="rounded-lg border bg-muted/50 p-4">
                <ul className="space-y-2">
                  {campaignReferences.map((campaign) => (
                    <li key={campaign.id} className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-primary"></div>
                      <Link 
                        href="/campaigns"
                        className="text-primary hover:underline"
                      >
                        {campaign.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="text-sm text-muted-foreground">
                Please remove this contact list from the above campaigns before attempting to delete it.
              </p>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsErrorDialogOpen(false)}>
                Got it
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </SidebarInset>
    </SidebarProvider>
  )
}