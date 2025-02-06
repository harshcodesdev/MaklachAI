"use client"
import * as React from "react"
import {
  Phone,
  Users,
  Bot,
  History,
  BookOpen,
  Settings2,
  PuzzleIcon,
  FileCode,
  CreditCard,
  CalendarClock,
  ContactIcon,
  ListChecks,
  LayoutDashboard,
  LogOut,
  Loader2,
  PhoneIncomingIcon
} from "lucide-react"
import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { useSession, signOut as nextAuthSignOut } from "next-auth/react"
import { usePathname, useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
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

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { data: session, status } = useSession()
  const pathname = usePathname()
  const router = useRouter()
  const [isLoggingOut, setIsLoggingOut] = React.useState(false)

  const handleSignOut = async () => {
    try {
      setIsLoggingOut(true)
      await nextAuthSignOut({ redirect: true, callbackUrl: '/login' })
    } catch (error) {
      console.error('Error signing out:', error)
      setIsLoggingOut(false)
    }
  }

  // Navigation data with active state based on current path
  const navigationData = {
    teams: [
      {
        name: "Maklack AI",
        logo: Bot,
      },
    ],
    navMain: [
      {
        title: "Dashboard",
        url: "/dashboard",
        icon: LayoutDashboard,
        isActive: pathname === '/dashboard',
      },
      {
        title: "Assistants",
        url: "/assistants",
        icon: Bot,
        isActive: pathname === '/assistants',
      },
      {
        title: "Phone Numbers",
        url: "/phone-number",
        icon: Phone,
        isActive: pathname === '/phone-number',
      },
      {
        title: "Contact List",
        url: "/contact-list",
        icon: ContactIcon,
        isActive: pathname === '/contact-list',
      },
      {
        title: "Knowledge Bases",
        url: "/knowledge-bases",
        icon: BookOpen,
        isActive: pathname === '/knowledge-bases',
      },
      {
        title: "Incoming Calls",
        url: "/incoming-calls",
        icon: PhoneIncomingIcon,
        isActive: pathname === '/incoming-calls',
      },
      {
        title: "Campaigns",
        url: "/campaigns",
        icon: ListChecks,
        isActive: pathname === '/campaigns',
      },
      {
        title: "Call History",
        url: "/call-history",
        icon: History,
        isActive: pathname === '/call-history',
      },
    ],
    additionalLinks: [
      {
        name: "Support",
        url: "/support",
        icon: Users,
      },
      {
        name: "Pricing",
        url: "/pricing",
        icon: CreditCard,
      },
    ]
  }

  // User data from session
  const userData = {
    name: session?.user?.name || 'Guest',
    email: session?.user?.email || '',
    avatar: session?.user?.image || '/avatars/user.jpg',
  }

  if (status === "loading") {
    return (
      <Sidebar collapsible="icon" {...props}>
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </Sidebar>
    )
  }

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={navigationData.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navigationData.navMain} />
        <NavProjects
          projects={navigationData.additionalLinks}
        />
        <div className="px-2 py-2">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-start"
                disabled={isLoggingOut}
              >
                {isLoggingOut ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    <span>Signing out...</span>
                  </>
                ) : (
                  <>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Sign Out</span>
                  </>
                )}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure you want to sign out?</AlertDialogTitle>
                <AlertDialogDescription>
                  You will need to sign in again to access your account.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction 
                  onClick={handleSignOut}
                  disabled={isLoggingOut}
                >
                  {isLoggingOut ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing out...
                    </>
                  ) : (
                    'Sign out'
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={userData} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}