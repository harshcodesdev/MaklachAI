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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"



import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, ChevronRight, ArrowLeft, ArrowRight } from "lucide-react"
import { format } from "date-fns"
import { useRouter } from "next/navigation"

interface CallHistory {
  id: string
  assistantName: string
  campaignName: string
  customerName: string
  phoneNumber: string
  status: 'ENDED' | 'ACTIVE' | 'FAILED'
  callAnswered: 'YES' | 'NO'
  callDuration: string
  voicemailDetected: boolean
  customSMSInvoked: boolean
  date: string
}

export default function CallHistoryPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [rowsPerPage, setRowsPerPage] = useState("10")


  const router = useRouter()
  // Sample data - replace with real data from your API
  const callHistory: CallHistory[] = [
    {
      id: 'wjkhe',
      assistantName: "Jessica",
      campaignName: "demo",
      customerName: "Harsh Deep",
      phoneNumber: "917017446342",
      status: "ENDED",
      callAnswered: "NO",
      callDuration: "0 min 0 secs",
      voicemailDetected: false,
      customSMSInvoked: false,
      date: "February 02, 03:34 pm"
    },
    {
      id: '2nd',
      assistantName: "Jessica",
      campaignName: "demo",
      customerName: "Harsh Deep",
      phoneNumber: "917017446342",
      status: "ENDED",
      callAnswered: "YES",
      callDuration: "1 min 51 secs",
      voicemailDetected: false,
      customSMSInvoked: false,
      date: "February 01, 11:38 pm"
    }
  ]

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
                    <BreadcrumbPage>Call History</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
          </header>

          <div className="p-4 space-y-4">
            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search History"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 w-full"
                />
              </div>

              <div className="flex flex-col md:flex-row gap-4">
                <div>
                  <label className="text-sm text-muted-foreground">Start Date</label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="text-sm text-muted-foreground">End Date</label>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Assistant Name</TableHead>
                    <TableHead>Campaign Name</TableHead>
                    <TableHead>Customer Name</TableHead>
                    <TableHead>Phone Number</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Call Answered</TableHead>
                    <TableHead>Call Duration</TableHead>
                    <TableHead>Voicemail Detected</TableHead>
                    <TableHead>Custom SMS Invoked</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Explore More</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {callHistory.map((call, index) => (
                    <TableRow key={index}>
                      <TableCell>{call.assistantName}</TableCell>
                      <TableCell>{call.campaignName}</TableCell>
                      <TableCell className="text-blue-500">{call.customerName}</TableCell>
                      <TableCell>{call.phoneNumber}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs ${call.status === 'ENDED' ? 'bg-green-100 text-green-800' :
                            call.status === 'ACTIVE' ? 'bg-blue-100 text-blue-800' :
                              'bg-red-100 text-red-800'
                          }`}>
                          {call.status}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs ${call.callAnswered === 'YES' ? 'bg-green-100 text-green-800' :
                            'bg-orange-100 text-orange-800'
                          }`}>
                          {call.callAnswered}
                        </span>
                      </TableCell>
                      <TableCell>{call.callDuration}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs ${call.voicemailDetected ? 'bg-green-100 text-green-800' :
                            'bg-orange-100 text-orange-800'
                          }`}>
                          {call.voicemailDetected ? 'True' : 'False'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs ${call.customSMSInvoked ? 'bg-green-100 text-green-800' :
                            'bg-orange-100 text-orange-800'
                          }`}>
                          {call.customSMSInvoked ? 'True' : 'False'}
                        </span>
                      </TableCell>
                      <TableCell>{call.date}</TableCell>
                      <TableCell>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => router.push(`/call-history/${call.id}`)}
                                className="hover:bg-primary/10"
                              >
                                <ChevronRight className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>View call details</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground ">Rows per page:</span>
                <select
                  value={rowsPerPage}
                  onChange={(e) => setRowsPerPage(e.target.value)}
                  className="border rounded-md px-2 py-1 bg-primary/20"
                >
                  <option value="10">10</option>
                  <option value="20">20</option>
                  <option value="50">50</option>
                </select>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground">1-2 of 2</span>
                <div className="flex gap-1">
                  <Button variant="outline" size="icon" disabled>
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="icon" disabled>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}