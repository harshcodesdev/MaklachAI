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
import { format, startOfWeek, endOfWeek } from "date-fns"
import { useRouter } from "next/navigation"
import { listCallHistory } from "@/actions/call-history/listCallHistory.action"
import { toast } from "sonner"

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
  const [startDate, setStartDate] = useState(() => {
    const start = startOfWeek(new Date())
    return format(start, 'yyyy-MM-dd')
  })
  const [endDate, setEndDate] = useState(() => {
    const end = endOfWeek(new Date())
    return format(end, 'yyyy-MM-dd')
  })
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [callHistory, setCallHistory] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  const fetchCallHistory = async () => {
    setIsLoading(true)
    try {
      const result = await listCallHistory({
        searchTerm,
        startDate,
        endDate,
        page: currentPage,
        limit: rowsPerPage
      })

      if (result.success) {
        setCallHistory(result.data?.calls || [])
        setTotalPages(result.data?.pages || 1)
      } else {
        toast.error(result.error || "Failed to load call history")
      }
    } catch (error) {
      toast.error("Error loading call history")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchCallHistory()
  }, [searchTerm, startDate, endDate, currentPage, rowsPerPage])

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage)
    }
  }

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

            {isLoading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <>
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
                        <TableHead>Date</TableHead>
                        <TableHead>Explore More</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {callHistory.map((call, index) => (
                        <TableRow key={call.id || index}>
                          <TableCell>{call.assistantName}</TableCell>
                          <TableCell>{call.campaignName}</TableCell>
                          <TableCell className="text-blue-500">{call.customerName}</TableCell>
                          <TableCell>{call.phoneNumber}</TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              call.status === 'ENDED' ? 'bg-green-100 text-green-800' :
                              call.status === 'ACTIVE' ? 'bg-blue-100 text-blue-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {call.status}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              call.callAnswered === 'YES' ? 'bg-green-100 text-green-800' :
                              'bg-orange-100 text-orange-800'
                            }`}>
                              {call.callAnswered}
                            </span>
                          </TableCell>
                          <TableCell>{call.callDuration}</TableCell>
                          <TableCell>{call.date}</TableCell>
                          <TableCell>
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    disabled={call.callAnswered === 'NO'}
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
                    <span className="text-sm text-muted-foreground">Rows per page:</span>
                    <select
                      value={rowsPerPage}
                      onChange={(e) => {
                        setRowsPerPage(Number(e.target.value))
                        setCurrentPage(1)
                      }}
                      className="border rounded-md px-2 py-1 bg-primary/20"
                    >
                      <option value="10">10</option>
                      <option value="20">20</option>
                      <option value="50">50</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-sm text-muted-foreground">
                      {`${((currentPage - 1) * rowsPerPage) + 1}-${Math.min(currentPage * rowsPerPage, callHistory.length)} of ${callHistory.length}`}
                    </span>
                    <div className="flex gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                      >
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}