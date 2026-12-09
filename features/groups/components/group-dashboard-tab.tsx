"use client";

import { useState } from "react";
import {
    AlertTriangle,
    CalendarClock,
    ChevronLeft,
    ChevronRight,
    Landmark,
    Receipt,
    Target,
    TrendingUp,
} from "lucide-react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { toast } from "sonner";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import type { GroupDashboard } from "@/lib/types";
import { formatCurrency, cn } from "@/lib/utils";
import { apiRequest } from "@/features/groups/lib/api-client";
import {
    BUDGET_ALERT_META,
    formatMonthYear,
    formatShortDate,
} from "@/features/groups/lib/formatters";

interface GroupDashboardTabProps {
    groupId: number;
    dashboard: GroupDashboard;
    onDashboardChange: (next: GroupDashboard) => void;
}

const SHORT_MONTHS = [
    "Jan",
    "Fev",
    "Mar",
    "Abr",
    "Mai",
    "Jun",
    "Jul",
    "Ago",
    "Set",
    "Out",
    "Nov",
    "Dez",
];

export function GroupDashboardTab({
    groupId,
    dashboard,
    onDashboardChange,
}: GroupDashboardTabProps) {
    const [loadingPeriod, setLoadingPeriod] = useState(false);

    const loadPeriod = async (month: number, year: number) => {
        try {
            setLoadingPeriod(true);
            const next = await apiRequest<GroupDashboard>(
                `/api/groups/${groupId}/dashboard?month=${month}&year=${year}&evolutionMonths=6`
            );
            onDashboardChange(next);
        } catch (err) {
            toast.error(
                err instanceof Error
                    ? err.message
                    : "Erro ao carregar dashboard do período."
            );
        } finally {
            setLoadingPeriod(false);
        }
    };

    const shiftMonth = (delta: number) => {
        const d = new Date(dashboard.year, dashboard.month - 1 + delta, 1);
        loadPeriod(d.getMonth() + 1, d.getFullYear());
    };

    const alertBudgetsCount = dashboard.budgets.filter(
        (b) => b.alertLevel === "Warning" || b.alertLevel === "Exceeded"
    ).length;

    const chartData = dashboard.monthlyEvolution.map((item) => ({
        label: `${SHORT_MONTHS[item.month - 1]}/${String(item.year).slice(-2)}`,
        totalReais: Number((item.totalExpensesCents / 100).toFixed(2)),
        totalCents: item.totalExpensesCents,
        count: item.expensesCount,
    }));

    return (
        <div className="space-y-6">
            {/* Navegador de competência */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-base font-semibold">
                        Visão Consolidada — {formatMonthYear(dashboard.month, dashboard.year)}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                        Gastos aprovados do grupo, caixa em contas conjuntas, orçamentos e metas da família.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        size="icon"
                        variant="outline"
                        aria-label="Mês anterior"
                        disabled={loadingPeriod}
                        onClick={() => shiftMonth(-1)}
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="min-w-[140px] text-center text-sm font-medium">
                        {formatMonthYear(dashboard.month, dashboard.year)}
                    </span>
                    <Button
                        size="icon"
                        variant="outline"
                        aria-label="Próximo mês"
                        disabled={loadingPeriod}
                        onClick={() => shiftMonth(1)}
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* KPIs principais */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Gastos do Grupo no Mês"
                    value={formatCurrency(dashboard.totalMonthExpensesCents)}
                    icon={Receipt}
                    description={`${dashboard.monthExpensesCount} despesa(s) aprovada(s)`}
                />
                <StatCard
                    title="Saldo em Contas Conjuntas"
                    value={formatCurrency(dashboard.jointAccountsTotalBalanceCents)}
                    icon={Landmark}
                    description={`${dashboard.jointAccountsCount} conta(s) conjunta(s) ativa(s)`}
                />
                <StatCard
                    title="Orçamentos em Alerta"
                    value={String(alertBudgetsCount)}
                    icon={AlertTriangle}
                    description={`De ${dashboard.budgets.length} orçamento(s) configurado(s)`}
                />
                <StatCard
                    title="Metas da Família"
                    value={String(dashboard.goals.length)}
                    icon={Target}
                    description={`${formatCurrency(
                        dashboard.goals.reduce((acc, g) => acc + g.currentAmountCents, 0)
                    )} acumulado`}
                />
            </div>

            {/* Gráfico de Evolução 6 meses + Categorias */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                            <TrendingUp className="h-4 w-4" />
                            Evolução Mensal da Casa (6 meses)
                        </CardTitle>
                        <CardDescription>
                            Total de despesas compartilhadas aprovadas por mês de competência.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="h-[260px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="label" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(v) => `R$ ${v}`}
                                />
                                <Tooltip
                                    formatter={(value: number) => [
                                        formatCurrency(Math.round(value * 100)),
                                        "Total gasto",
                                    ]}
                                />
                                <Bar
                                    dataKey="totalReais"
                                    fill="currentColor"
                                    className="fill-primary"
                                    radius={[6, 6, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle className="text-base">Gastos por Categoria</CardTitle>
                        <CardDescription>
                            Distribuição das despesas no mês selecionado.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {dashboard.byCategory.length === 0 ? (
                            <p className="text-sm text-muted-foreground py-6 text-center">
                                Sem despesas aprovadas neste mês.
                            </p>
                        ) : (
                            dashboard.byCategory.map((cat) => (
                                <div key={cat.categoryName} className="space-y-1">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-medium truncate">
                                            {cat.categoryName}{" "}
                                            <span className="text-muted-foreground">
                                                ({cat.count})
                                            </span>
                                        </span>
                                        <span className="font-semibold tabular-nums">
                                            {formatCurrency(cat.totalCents)} ({cat.percentage}%)
                                        </span>
                                    </div>
                                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                                        <div
                                            className="h-full rounded-full bg-primary"
                                            style={{
                                                width: `${Math.min(100, Math.max(2, cat.percentage))}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Participação por membro + Orçamentos + Próximas Fixas */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base">
                            Participação no Mês por Membro
                        </CardTitle>
                        <CardDescription>Quanto cada pessoa pagou vs. sua cota.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {dashboard.byMember.length === 0 ? (
                            <p className="text-sm text-muted-foreground">Sem movimentação.</p>
                        ) : (
                            dashboard.byMember.map((m) => (
                                <div
                                    key={m.memberId}
                                    className="rounded-lg border p-3 text-xs space-y-1"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="font-semibold text-sm">
                                            {m.memberName}
                                        </span>
                                        <span
                                            className={cn(
                                                "font-bold tabular-nums",
                                                m.netDeltaCents > 0 && "text-emerald-600",
                                                m.netDeltaCents < 0 && "text-rose-600"
                                            )}
                                        >
                                            {m.netDeltaCents >= 0 ? "+" : "-"}
                                            {formatCurrency(Math.abs(m.netDeltaCents))}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-muted-foreground">
                                        <span>Pago: {formatCurrency(m.paidCents)}</span>
                                        <span>Cota: {formatCurrency(m.shareCents)}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base">Orçamentos do Mês</CardTitle>
                        <CardDescription>Acompanhamento dos tetos familiares.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {dashboard.budgets.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                Nenhum orçamento cadastrado para este mês. Crie na aba Planejamento.
                            </p>
                        ) : (
                            dashboard.budgets.map((b) => {
                                const alert =
                                    BUDGET_ALERT_META[b.alertLevel] ??
                                    BUDGET_ALERT_META.Ok;
                                return (
                                    <div key={b.id} className="space-y-1.5">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-medium">
                                                {b.isGeneralBudget
                                                    ? "Orçamento Geral da Casa"
                                                    : b.categoryName}
                                            </span>
                                            <span
                                                className={cn(
                                                    "rounded-full px-2 py-0.5 text-[10px] font-medium",
                                                    alert.badgeClass
                                                )}
                                            >
                                                {b.usagePercentage}%
                                            </span>
                                        </div>
                                        <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                                            <div
                                                className={cn(
                                                    "h-full rounded-full",
                                                    alert.barClass
                                                )}
                                                style={{
                                                    width: `${Math.min(100, b.usagePercentage)}%`,
                                                }}
                                            />
                                        </div>
                                        <p className="text-[11px] text-muted-foreground tabular-nums">
                                            {formatCurrency(b.spentCents)} de{" "}
                                            {formatCurrency(b.limitCents)}
                                        </p>
                                    </div>
                                );
                            })
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2">
                            <CalendarClock className="h-4 w-4" />
                            Próximas Contas Fixas (30d)
                        </CardTitle>
                        <CardDescription>Recorrências compartilhadas previstas.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2.5">
                        {dashboard.upcomingRecurrings.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                Nenhuma conta fixa agendada para os próximos 30 dias.
                            </p>
                        ) : (
                            dashboard.upcomingRecurrings.map((rec, idx) => (
                                <div
                                    key={`${rec.recurringId}-${idx}`}
                                    className="flex items-center justify-between rounded-lg border p-2.5 text-xs"
                                >
                                    <div>
                                        <p className="font-medium">{rec.description}</p>
                                        <p className="text-muted-foreground">
                                            {formatShortDate(rec.occurrenceDate)} •{" "}
                                            {rec.paidByMemberName}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-semibold tabular-nums">
                                            {formatCurrency(rec.amountCents)}
                                        </p>
                                        {rec.categoryName && (
                                            <Badge variant="outline" className="text-[10px] mt-0.5">
                                                {rec.categoryName}
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
