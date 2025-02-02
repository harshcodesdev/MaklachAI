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
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
import { Plus, Search, Pencil, Trash2, Upload } from "lucide-react"
import { Label } from "@/components/ui/label"
import Link from "next/link"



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
  
export default function ContactListPage() {
    const [lists, setLists] = useState<ContactList[]>([])
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [searchTerm, setSearchTerm] = useState("")
    const [editingList, setEditingList] = useState<ContactList | null>(null)
    const [formData, setFormData] = useState<ListFormData>({
      name: "",
      description: "",
      file: null
    })
  
    const handleCreate = () => {
      if (!formData.name.trim()) {
        toast.error("Please enter a list name")
        return
      }
  
      if (editingList) {
        setLists(prevLists =>
          prevLists.map(list =>
            list.id === editingList.id
              ? { ...list, name: formData.name, description: formData.description }
              : list
          )
        )
        toast.success("Contact list updated successfully")
      } else {
        const newList: ContactList = {
          id: Math.random().toString(36).substr(2, 9),
          name: formData.name,
          description: formData.description,
          createdAt: new Date().toLocaleString(),
          totalContacts: 0
        }
        setLists(prev => [...prev, newList])
        toast.success("Contact list created successfully")
      }
      handleCloseDialog()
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
  
    const handleDelete = (id: string) => {
      setLists(prev => prev.filter(list => list.id !== id))
      toast.success("Contact list deleted successfully")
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
                  <BreadcrumbPage>Contact List</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>

        {lists.length === 0 ? (
          // Empty state
          <div className="flex flex-col items-center justify-center min-h-[80vh]">
            <div className="w-20 h-20 bg-blue-500 rounded-full flex items-center justify-center mb-6">
              <img 
                src="/api/placeholder/80/80"
                alt=" Logo"
                className="w-12 h-12"
              />
            </div>
            <h2 className="text-2xl font-semibold bg-gradient-to-r from-blue-500 to-teal-400 bg-clip-text text-transparent">
              Create your First Contact List
            </h2>
            <p className="text-muted-foreground mt-2 mb-8">
              Categorize customers into separate groups for better targeting.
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
          // List view
          <div className="p-4">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-4">
                <Button variant="outline" size="sm">
                  Dynamic Personalization
                </Button>
                <div className="relative w-64">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search contact list..."
                    className="pl-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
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
                  {filteredLists.map((list:any) => (
                    <TableRow key={list.id}>
                   <Link href={`/contact-list/${list.id}`}>   <TableCell className="font-medium underline">{list.name}</TableCell> </Link>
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

        {/* Create/Edit Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>
                {editingList ? "Edit Contact List" : "Create Contact List"}
              </DialogTitle>
            </DialogHeader>
            <Tabs defaultValue="details">
              <TabsList className="grid w-full grid-cols-1 bg-card">
                {/* <TabsTrigger value="details">Details</TabsTrigger> */}

              </TabsList>

              <TabsContent value="details" className="space-y-4">
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label>List Name</Label>
                    <Input
                      placeholder="Enter list name"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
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
              </TabsContent>

              <TabsContent value="upload" className="space-y-4">
                <div className="grid gap-4 py-4">
                  
                </div>
              </TabsContent>

              <TabsContent value="manual" className="space-y-4">
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label>Name</Label>
                    <Input placeholder="Contact name" />
                  </div>
                  <div className="grid gap-2">
                    <Label>Phone Number</Label>
                    <Input placeholder="Contact phone number" />
                  </div>
                  <div className="grid gap-2">
                    <Label>Email</Label>
                    <Input placeholder="Contact email" />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button onClick={handleCreate}>
                {editingList ? "Save Changes" : "Create List"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </SidebarInset>
    </SidebarProvider>
  )
}