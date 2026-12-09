"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, ChevronRight, Zap } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ThemeToggle } from "@/components/theme-toggle";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

const ROUTE_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  transactions: "Transações",
  accounts: "Contas",
  "credit-cards": "Cartões de Crédito",
  budgets: "Orçamentos",
  goals: "Metas",
  recurrings: "Recorrências",
  reports: "Relatórios",
  groups: "Grupos / Divisão",
  categories: "Categorias & Tags",
  settings: "Configurações",
};

function buildBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return [{ label: "Dashboard" }];

  const first = segments[0];
  const firstLabel = ROUTE_LABELS[first] ?? first;

  if (segments.length === 1) {
    return [{ label: firstLabel }];
  }

  return [
    { label: firstLabel, href: `/${first}` },
    { label: first === "groups" ? "Detalhes do grupo" : segments[1] },
  ];
}

interface AppTopbarProps {
  pendingCount?: number;
}

export function AppTopbar({ pendingCount = 0 }: AppTopbarProps) {
  const pathname = usePathname();
  const crumbs = buildBreadcrumbs(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-background/85 px-4 backdrop-blur-md transition-[width,height] ease-linear group-has-data-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
      {/* Left: Sidebar trigger + Dynamic Breadcrumb */}
      <div className="flex min-w-0 items-center gap-2">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-1 h-4" />
        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-1.5 text-sm"
        >
          {crumbs.map((crumb, idx) => {
            const isLast = idx === crumbs.length - 1;
            return (
              <span
                key={`${crumb.label}-${idx}`}
                className="flex min-w-0 items-center gap-1.5"
              >
                {idx > 0 && (
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                )}
                {crumb.href && !isLast ? (
                  <Link
                    href={crumb.href}
                    className="truncate text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="truncate font-medium text-foreground">
                    {crumb.label}
                  </span>
                )}
              </span>
            );
          })}
        </nav>
      </div>

      {/* Right: Quick Action + Notifications + Theme Toggle */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <Button
          type="button"
          size="sm"
          aria-label="Lançar rápido"
          className="h-8 gap-1.5 px-2.5 sm:px-3"
          onClick={() =>
            window.dispatchEvent(new CustomEvent("bruto:open-quick-add"))
          }
        >
          <Zap className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Lançar rápido</span>
          <kbd className="hidden md:inline-flex items-center rounded bg-primary-foreground/20 px-1.5 py-0.5 text-[10px] font-mono">
            Ctrl K
          </kbd>
        </Button>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              asChild
              variant="ghost"
              size="icon"
              aria-label={
                pendingCount > 0
                  ? `${pendingCount} pendência(s) em grupos`
                  : "Pendências em grupos"
              }
              className="relative h-9 w-9"
            >
              <Link href="/groups">
                <Bell className="h-4 w-4" aria-hidden="true" />
                {pendingCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-white">
                    {pendingCount > 9 ? "9+" : pendingCount}
                  </span>
                )}
              </Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {pendingCount > 0
              ? `${pendingCount} pendência(s) em grupos`
              : "Sem pendências em grupos"}
          </TooltipContent>
        </Tooltip>

        <ThemeToggle />
      </div>
    </header>
  );
}
