// app/(dashboard)/layout.tsx
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DashboardProvider } from "./dashboard-provider";
import { SidebarInset } from "@/components/ui/sidebar";

export const metadata = { robots: { index: false, follow: false } };

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <DashboardProvider>
      <SidebarInset>
        {children}
      </SidebarInset>
    </DashboardProvider>
  );
}