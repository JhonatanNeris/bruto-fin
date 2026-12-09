"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  BarChart3,
  CreditCard,
  LayoutDashboard,
  LogOut,
  PieChart,
  Repeat,
  Settings,
  Tags,
  Target,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Logo } from "@/components/logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { UserProfile } from "@/lib/types";

type NavItem = {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  showPendingBadge?: boolean;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Principal",
    items: [
      { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
      { href: "/transactions", icon: ArrowLeftRight, label: "Transações" },
      { href: "/accounts", icon: Wallet, label: "Contas" },
      { href: "/credit-cards", icon: CreditCard, label: "Cartões de Crédito" },
    ],
  },
  {
    label: "Planejamento",
    items: [
      { href: "/budgets", icon: PieChart, label: "Orçamentos" },
      { href: "/goals", icon: Target, label: "Metas" },
      { href: "/recurrings", icon: Repeat, label: "Recorrências" },
      { href: "/reports", icon: BarChart3, label: "Relatórios" },
    ],
  },
  {
    label: "Compartilhado",
    items: [
      {
        href: "/groups",
        icon: Users,
        label: "Grupos / Divisão",
        showPendingBadge: true,
      },
    ],
  },
  {
    label: "Sistema",
    items: [
      { href: "/categories", icon: Tags, label: "Categorias & Tags" },
      { href: "/settings", icon: Settings, label: "Configurações" },
    ],
  },
];

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

interface MainSidebarProps {
  initialUser?: UserProfile | null;
  pendingCount?: number;
}

export function MainSidebar({
  initialUser = null,
  pendingCount = 0,
}: MainSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { setOpenMobile } = useSidebar();
  const [user, setUser] = useState<UserProfile | null>(initialUser);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  // Ensure mobile navigation drawer closes whenever route changes
  useEffect(() => {
    setOpenMobile(false);
  }, [pathname, setOpenMobile]);

  useEffect(() => {
    if (initialUser) return;
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { authenticated?: boolean; user?: UserProfile | null } | null) => {
        if (active && data?.user) {
          setUser(data.user);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [initialUser]);

  const closeMobileDrawer = () => setOpenMobile(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    try {
      setLoggingOut(true);
      setOpenMobile(false);
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Sessão encerrada");
      router.replace("/auth");
      router.refresh();
    } catch {
      toast.error("Não foi possível encerrar a sessão.");
    } finally {
      setLoggingOut(false);
    }
  };

  const displayName = user?.name?.trim() || "Minha conta";
  const displayEmail = user?.email?.trim() || "Configurar perfil";
  const initials = getInitials(user?.name, user?.email);

  return (
    <Sidebar>
      <SidebarHeader className="flex h-16 items-center border-b px-4">
        <Link
          href="/dashboard"
          onClick={closeMobileDrawer}
          className="focus-visible:outline-none"
        >
          <Logo />
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2 py-2">
        {NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.label} className="py-1.5">
            <SidebarGroupLabel className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        tooltip={item.label}
                      >
                        <Link
                          href={item.href}
                          onClick={closeMobileDrawer}
                          className="flex w-full items-center justify-between"
                        >
                          <span className="flex items-center gap-2">
                            <item.icon className="h-4 w-4" />
                            <span>{item.label}</span>
                          </span>
                          {item.showPendingBadge && pendingCount > 0 && (
                            <Badge
                              variant="destructive"
                              className="px-1.5 py-0 text-[10px]"
                            >
                              {pendingCount}
                            </Badge>
                          )}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname === "/settings"}
              tooltip="Perfil e configurações"
              className="h-12 w-full justify-start gap-2"
            >
              <Link href="/settings" onClick={closeMobileDrawer}>
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col items-start overflow-hidden">
                  <span className="w-full truncate text-left text-sm font-medium">
                    {displayName}
                  </span>
                  <span className="w-full truncate text-left text-xs text-muted-foreground">
                    {displayEmail}
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <SidebarMenuItem>
            <SidebarMenuButton
              disabled={loggingOut}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive cursor-pointer"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              <span>{loggingOut ? "Saindo..." : "Sair"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
