import React from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { MainSidebar } from "@/components/main-sidebar";
import { AppTopbar } from "@/components/app-topbar";
import { getCurrentUserProfile } from "@/services/finance";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUserProfile();

  return (
    <SidebarProvider>
      <MainSidebar initialUser={user} />
      <SidebarInset>
        <AppTopbar />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
