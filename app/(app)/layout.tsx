import React from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { MainSidebar } from "@/components/main-sidebar";
import { AppTopbar } from "@/components/app-topbar";
import { QuickAddDialog } from "@/components/quick-add-dialog";
import { getCurrentUserProfile } from "@/services/finance";
import { fetchPendingActionsServer } from "@/services/shared-groups";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, pendingActions] = await Promise.all([
    getCurrentUserProfile(),
    fetchPendingActionsServer(),
  ]);
  const pendingCount = pendingActions?.totalCount ?? 0;

  return (
    <SidebarProvider>
      <MainSidebar initialUser={user} pendingCount={pendingCount} />
      <SidebarInset>
        <AppTopbar pendingCount={pendingCount} />
        <div className="flex-1 overflow-y-auto">{children}</div>
        <QuickAddDialog />
      </SidebarInset>
    </SidebarProvider>
  );
}
