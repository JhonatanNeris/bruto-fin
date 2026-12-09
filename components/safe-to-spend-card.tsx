"use client";

import Link from "next/link";
import {
    AlertTriangle,
    CheckCircle2,
    Flame,
    Scale,
    Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import type { SafeToSpendReport } from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";

interface SafeToSpendCardProps {
    data: SafeToSpendReport;
}

export function SafeToSpendCard({ data }: SafeToSpendCardProps) {
    const isDeficit = data.status === "Deficit";
    const isTight = data.status === "Tight";

    const statusMeta = isDeficit
        ? {
              badgeText: "Atenção ao mês",
              badgeVariant: "destructive" as const,
              borderClass:
                  "border-rose-500/35 bg-gradient-to-br from-rose-500/10 via-background to-background",
              accentClass: "text-rose-600 dark:text-rose-400",
              Icon: AlertTriangle,
              subtitle:
                  "Suas contas previstas e faturas superam o saldo atual. Ajuste gastos ou confira seus saldos.",
          }
        : isTight
          ? {
                badgeText: "Ritmo apertado",
                badgeVariant: "secondary" as const,
                borderClass:
                    "border-amber-500/35 bg-gradient-to-br from-amber-500/10 via-background to-background",
                accentClass: "text-amber-600 dark:text-amber-400",
                Icon: Flame,
                subtitle:
                    "Você ainda fecha no azul, mas com margem diária reduzida até o fim do mês.",
            }
          : {
                badgeText: "No controle",
                badgeVariant: "outline" as const,
                borderClass:
                    "border-emerald-500/35 bg-gradient-to-br from-emerald-500/10 via-background to-background",
                accentClass: "text-emerald-600 dark:text-emerald-400",
                Icon: CheckCircle2,
                subtitle:
                    "Valor já descontando contas fixas, parcelas e faturas em aberto previstas até o fim do mês.",
            };

    const StatusIcon = statusMeta.Icon;
    const expectedIncome =
        data.pendingRecurringIncomeCents + data.futureScheduledIncomeCents;
    const expectedObligations =
        data.pendingRecurringExpenseCents + data.futureScheduledExpenseCents;

    return (
        <Card className={cn("overflow-hidden", statusMeta.borderClass)}>
            <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 pb-3">
                <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <CardTitle className="flex items-center gap-2 text-base">
                            <StatusIcon
                                className={cn("h-4 w-4", statusMeta.accentClass)}
                            />
                            Livre para gastar
                        </CardTitle>
                        <Badge variant={statusMeta.badgeVariant}>
                            {statusMeta.badgeText}
                        </Badge>
                        <Badge variant="outline" className="tabular-nums">
                            Faltam {data.daysRemainingInMonth} dia(s) no mês
                        </Badge>
                    </div>
                    <CardDescription>{statusMeta.subtitle}</CardDescription>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                            window.dispatchEvent(
                                new CustomEvent("bruto:open-quick-add")
                            )
                        }
                    >
                        <Zap className="mr-1.5 h-3.5 w-3.5" />
                        Lançar rápido
                    </Button>
                    <Button asChild size="sm" variant="outline">
                        <Link href="/accounts">
                            <Scale className="mr-1.5 h-3.5 w-3.5" />
                            Conferir saldos
                        </Link>
                    </Button>
                </div>
            </CardHeader>

            <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-lg border bg-background/80 p-3.5">
                        <p className="text-xs text-muted-foreground">
                            Disponível por dia (hoje)
                        </p>
                        <p
                            className={cn(
                                "mt-1 text-2xl font-bold tabular-nums",
                                statusMeta.accentClass
                            )}
                        >
                            {formatCurrency(data.safeToSpendPerDayCents)}
                        </p>
                    </div>

                    <div className="rounded-lg border bg-background/80 p-3.5">
                        <p className="text-xs text-muted-foreground">
                            Livre para os próximos 7 dias
                        </p>
                        <p className="mt-1 text-2xl font-bold tabular-nums">
                            {formatCurrency(data.safeToSpendThisWeekCents)}
                        </p>
                    </div>

                    <div className="rounded-lg border bg-background/80 p-3.5">
                        <p className="text-xs text-muted-foreground">
                            Livre no restante do mês
                        </p>
                        <p
                            className={cn(
                                "mt-1 text-2xl font-bold tabular-nums",
                                data.safeToSpendMonthCents < 0 &&
                                    "text-rose-600 dark:text-rose-400"
                            )}
                        >
                            {formatCurrency(data.safeToSpendMonthCents)}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground border-t pt-3">
                    <span className="tabular-nums">
                        Saldo atual:{" "}
                        <strong className="text-foreground">
                            {formatCurrency(data.currentBalanceCents)}
                        </strong>
                    </span>
                    <span className="tabular-nums">
                        + Entradas previstas:{" "}
                        <strong className="text-emerald-600 dark:text-emerald-400">
                            {formatCurrency(expectedIncome)}
                        </strong>
                    </span>
                    <span className="tabular-nums">
                        − Fixos / parcelas:{" "}
                        <strong className="text-foreground">
                            {formatCurrency(expectedObligations)}
                        </strong>
                    </span>
                    <span className="tabular-nums">
                        − Faturas abertas:{" "}
                        <strong className="text-foreground">
                            {formatCurrency(data.unpaidInvoicesDueThisMonthCents)}
                        </strong>
                    </span>
                    {data.totalBudgetLimitCents > 0 && (
                        <span className="tabular-nums">
                            · Orçamentos restantes:{" "}
                            <strong className="text-foreground">
                                {formatCurrency(data.totalBudgetRemainingCents)}
                            </strong>{" "}
                            de {formatCurrency(data.totalBudgetLimitCents)}
                        </span>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
