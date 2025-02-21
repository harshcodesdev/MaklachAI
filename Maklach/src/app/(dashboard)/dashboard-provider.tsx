'use client';

import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen">
      <SidebarProvider>
        {/* <AppSidebar /> */}
        <main className="flex-1">
          {children}
        </main>
      </SidebarProvider>
    </div>
  );
}