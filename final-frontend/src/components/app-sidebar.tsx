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
  LayoutDashboard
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

// Updated data structure to match your application
const data = {
  user: {
    name: "User",
    email: "user@example.com",
    avatar: "/avatars/user.jpg",
  },
  teams: [
    {
      name: "VoiceGenie",
      logo: Bot,
    },
  ],
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: LayoutDashboard,
      isActive: true,
    },
    {
      title: "Assistants",
      url: "/assistants",
      icon: Bot,
      isActive: true,
    },
    {
      title: "Phone Numbers",
      url: "/phone-number",
      icon: Phone,
    },
    {
      title: "Contact List",
      url: "/contact-list",
      icon: ContactIcon,
    },
    {
      title: "Knowledge Bases",
      url: "/knowledge-bases",
      icon: BookOpen,
    },
    {
      title: "Campaigns",
      url: "/campaigns",
      icon: ListChecks,
    },
    {
      title: "Call History",
      url: "/call-history",
      icon: History,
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

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavProjects 
          projects={[ ...data.additionalLinks]} 
        />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}