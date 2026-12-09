"use client";

import { useCallback, useState } from "react";
import {
    BarChart3,
    CalendarRange,
    ChevronLeft,
    ChevronRight,
    Download,
    GitCompare,
    Scale,
    TrendingDown,
    TrendingUp,
    Wallet,
} from "lucide-react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { toast } from "sonner";
import PageHeader from "@/components/page-header";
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
    TransactionType,
    type CashFlowForecastReport,
    type CategoryComparisonReport,
    type CategoryReport,
    type MonthlyEvolutionReport,
    type RealCostReport,
} from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";
import { apiRequest } from "@/features/groups/lib/api-client";
import {
    formatMonthYear,
    formatShortDate,
} from "@/features/groups/lib/formatters";

type ReportTab = "overview" | "comparison" | "forecast" | "real-cost";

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

const FORECAST_SOURCE_LABELS: Record<string, string> = {
    ScheduledTransaction: "Transação agendada",
    Recurring: "Recorrência",
    CreditCardInvoice: "Fatura de cartão",
    SharedExpensePayable: "Grupo (a pagar)",
    SharedExpenseReceivable: "Grupo (a receber)",
};

interface ReportsClientProps {
    initialMonth: number;
    initialYear: number;
    initialEvolution: MonthlyEvolutionReport;
    initialCategoryExpense: CategoryReport;
    initialCategoryIncome: CategoryReport;
    initialComparison: CategoryComparisonReport;
    initialForecast: CashFlowForecastReport;
    initialRealCost: RealCostReport | null;
}

export function ReportsClient({
    initialMonth,
    initialYear,
    initialEvolution,
    initialCategoryExpense,
    initialCategoryIncome,
    initialComparison,
    initialForecast,
    initialRealCost,
}: ReportsClientProps) {
    const [tab, setTab] = useState<ReportTab>("overview");
    const [month, setMonth] = useState(initialMonth);
    const [year, setYear] = useState(initialYear);
    const [loading, setLoading] = useState(false);

    const [evolution, setEvolution] = useState(initialEvolution);
    const [evolutionMonths, setEvolutionMonths] = useState("6");
    const [categoryExpense, setCategoryExpense] = useState(initialCategoryExpense);
    const [categoryIncome, setCategoryIncome] = useState(initialCategoryIncome);
    const [comparison, setComparison] = useState(initialComparison);
    const [comparisonType, setComparisonType] = useState<TransactionType>(
        TransactionType.Expense
    );
    const [forecast, setForecast] = useState(initialForecast);
    const [forecastDays, setForecastDays] = useState("30");
    const [includeSharedForecast, setIncludeSharedForecast] = useState(true);
    const [realCost, setRealCost] = useState<RealCostReport | null>(
        initialRealCost
    );

    const loadPeriod = useCallback(
        async (m: number, y: number, cmpType = comparisonType) => {
            try {
                setLoading(true);
                const [expCat, incCat, cmp, rc] = await Promise.all([
                    apiRequest<CategoryReport>(
                        `/api/reports/by-category?month=${m}&year=${y}&type=${TransactionType.Expense}`
                    ),
                    apiRequest<CategoryReport>(
                        `/api/reports/by-category?month=${m}&year=${y}&type=${TransactionType.Income}`
                    ),
                    apiRequest<CategoryComparisonReport>(
                        `/api/reports/comparison?month=${m}&year=${y}&type=${cmpType}`
                    ),
                    apiRequest<RealCostReport>(
                        `/api/reports/real-cost?month=${m}&year=${y}`
                    ),
                ]);
                setMonth(m);
                setYear(y);
                setCategoryExpense(expCat);
                setCategoryIncome(incCat);
                setComparison(cmp);
                setRealCost(rc);
            } catch (err) {
                toast.error(
                    err instanceof Error
                        ? err.message
                        : "Erro ao atualizar relatórios."
                );
            } finally {
                setLoading(false);
            }
        },
        [comparisonType]
    );

    const shiftMonth = (delta: number) => {
        const d = new Date(year, month - 1 + delta, 1);
        loadPeriod(d.getMonth() + 1, d.getFullYear());
    };

    const loadEvolution = async (monthsStr: string) => {
        setEvolutionMonths(monthsStr);
        try {
            const data = await apiRequest<MonthlyEvolutionReport>(
                `/api/reports/evolution?months=${monthsStr}`
            );
            setEvolution(data);
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Erro ao carregar evolução."
            );
        }
    };

    const loadForecast = async (daysStr: string, includeShared: boolean) => {
        setForecastDays(daysStr);
        setIncludeSharedForecast(includeShared);
        try {
            const data = await apiRequest<CashFlowForecastReport>(
                `/api/reports/cash-flow-forecast?days=${daysStr}&includeShared=${includeShared}`
            );
            setForecast(data);
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Erro ao carregar previsão."
            );
        }
    };

    const handleExportReport = () => {
        window.location.href = `/api/reports/export?month=${month}&year=${year}`;
    };

    const evolutionChartData = evolution.items.map((item) => ({
        label: `${SHORT_MONTHS[item.month - 1]}/${String(item.year).slice(-2)}`,
        receitas: Number((item.incomeCents / 100).toFixed(2)),
        despesas: Number((item.expenseCents / 100).toFixed(2)),
    }));

    const totalExpCat = categoryExpense.result.reduce(
        (acc, c) => acc + c.totalCents,
        0
    );
    const totalIncCat = categoryIncome.result.reduce(
        (acc, c) => acc + c.totalCents,
        0
    );

    return (
        <div className="flex flex-col gap-6 p-4 md:p-6">
            <PageHeader
                title="Relatórios & Análises"
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex items-center gap-1.5">
                            <Button
                                size="icon"
                                variant="outline"
                                aria-label="Mês anterior"
                                disabled={loading}
                                onClick={() => shiftMonth(-1)}
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <span className="min-w-[136px] text-center text-sm font-medium">
                                {formatMonthYear(month, year)}
                            </span>
                            <Button
                                size="icon"
                                variant="outline"
                                aria-label="Próximo mês"
                                disabled={loading}
                                onClick={() => shiftMonth(1)}
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                        <Button variant="outline" onClick={handleExportReport}>
                            <Download className="mr-2 h-4 w-4" />
                            Exportar CSV
                        </Button>
                    </div>
                }
            />

            {/* Navegação por abas */}
            <div className="flex flex-wrap gap-2 border-b pb-3">
                {(
                    [
                        { id: "overview", label: "Evolução & Categorias", icon: BarChart3 },
                        { id: "comparison", label: "Comparativo Mensal", icon: GitCompare },
                        { id: "forecast", label: "Previsão de Caixa", icon: CalendarRange },
                        { id: "real-cost", label: "Custo Real (c/ Grupos)", icon: Scale },
                    ] as const
                ).map((t) => (
                    <Button
                        key={t.id}
                        size="sm"
                        variant={tab === t.id ? "default" : "ghost"}
                        onClick={() => setTab(t.id)}
                        className="gap-1.5"
                    >
                        <t.icon className="h-4 w-4" />
                        {t.label}
                    </Button>
                ))}
            </div>

            {/* ABA 1: EVOLUÇÃO & CATEGORIAS */}
            {tab === "overview" && (
                <div className="space-y-6">
                    <Card>
                        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
                            <div>
                                <CardTitle className="text-base">
                                    Evolução Mensal (Receitas vs. Despesas)
                                </CardTitle>
                                <CardDescription>
                                    Histórico consolidado dos últimos {evolutionMonths} meses.
                                </CardDescription>
                            </div>
                            <Select
                                value={evolutionMonths}
                                onValueChange={loadEvolution}
                            >
                                <SelectTrigger className="w-36">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="3">3 meses</SelectItem>
                                    <SelectItem value="6">6 meses</SelectItem>
                                    <SelectItem value="12">12 meses</SelectItem>
                                </SelectContent>
                            </Select>
                        </CardHeader>
                        <CardContent className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={evolutionChartData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="label" fontSize={12} tickLine={false} axisLine={false} />
                                    <YAxis
                                        fontSize={12}
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(v) => `R$ ${v}`}
                                    />
                                    <Tooltip
                                        formatter={(value: number) =>
                                            formatCurrency(Math.round(value * 100))
                                        }
                                    />
                                    <Legend />
                                    <Bar
                                        dataKey="receitas"
                                        name="Receitas"
                                        fill="#10b981"
                                        radius={[4, 4, 0, 0]}
                                    />
                                    <Bar
                                        dataKey="despesas"
                                        name="Despesas"
                                        fill="#f43f5e"
                                        radius={[4, 4, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base flex items-center gap-2">
                                    <TrendingDown className="h-4 w-4 text-rose-600" />
                                    Despesas por Categoria
                                </CardTitle>
                                <CardDescription>
                                    Total: {formatCurrency(totalExpCat)}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {categoryExpense.result.length === 0 ? (
                                    <p className="text-sm text-muted-foreground py-6 text-center">
                                        Sem despesas neste mês.
                                    </p>
                                ) : (
                                    categoryExpense.result.map((c, idx) => {
                                        const pct =
                                            totalExpCat > 0
                                                ? Math.round((c.totalCents * 100) / totalExpCat)
                                                : 0;
                                        return (
                                            <div key={idx} className="space-y-1">
                                                <div className="flex justify-between text-xs">
                                                    <span className="font-medium">
                                                        {c.categoryName} ({c.count})
                                                    </span>
                                                    <span className="font-semibold tabular-nums">
                                                        {formatCurrency(c.totalCents)} ({pct}%)
                                                    </span>
                                                </div>
                                                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full bg-rose-500"
                                                        style={{ width: `${Math.max(2, pct)}%` }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base flex items-center gap-2">
                                    <TrendingUp className="h-4 w-4 text-emerald-600" />
                                    Receitas por Categoria
                                </CardTitle>
                                <CardDescription>
                                    Total: {formatCurrency(totalIncCat)}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {categoryIncome.result.length === 0 ? (
                                    <p className="text-sm text-muted-foreground py-6 text-center">
                                        Sem receitas neste mês.
                                    </p>
                                ) : (
                                    categoryIncome.result.map((c, idx) => {
                                        const pct =
                                            totalIncCat > 0
                                                ? Math.round((c.totalCents * 100) / totalIncCat)
                                                : 0;
                                        return (
                                            <div key={idx} className="space-y-1">
                                                <div className="flex justify-between text-xs">
                                                    <span className="font-medium">
                                                        {c.categoryName} ({c.count})
                                                    </span>
                                                    <span className="font-semibold tabular-nums">
                                                        {formatCurrency(c.totalCents)} ({pct}%)
                                                    </span>
                                                </div>
                                                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full bg-emerald-500"
                                                        style={{ width: `${Math.max(2, pct)}%` }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            )}

            {/* ABA 2: COMPARATIVO MENSAL */}
            {tab === "comparison" && (
                <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-muted-foreground">
                            Comparando{" "}
                            <strong className="text-foreground">
                                {formatMonthYear(
                                    comparison.currentPeriod.month,
                                    comparison.currentPeriod.year
                                )}
                            </strong>{" "}
                            com{" "}
                            <strong className="text-foreground">
                                {formatMonthYear(
                                    comparison.previousPeriod.month,
                                    comparison.previousPeriod.year
                                )}
                            </strong>
                        </p>
                        <Select
                            value={String(comparisonType)}
                            onValueChange={(v) => {
                                const next = Number(v) as TransactionType;
                                setComparisonType(next);
                                loadPeriod(month, year, next);
                            }}
                        >
                            <SelectTrigger className="w-40">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={String(TransactionType.Expense)}>
                                    Despesas
                                </SelectItem>
                                <SelectItem value={String(TransactionType.Income)}>
                                    Receitas
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <StatCard
                            title="Mês Atual"
                            value={formatCurrency(comparison.currentTotalCents)}
                            icon={Wallet}
                            description={`Total em ${formatMonthYear(comparison.currentPeriod.month, comparison.currentPeriod.year)}`}
                        />
                        <StatCard
                            title="Mês Anterior"
                            value={formatCurrency(comparison.previousTotalCents)}
                            icon={GitCompare}
                            description={`Total em ${formatMonthYear(comparison.previousPeriod.month, comparison.previousPeriod.year)}`}
                        />
                        <StatCard
                            title="Variação"
                            value={`${comparison.differenceCents >= 0 ? "+" : "-"}${formatCurrency(Math.abs(comparison.differenceCents))}`}
                            icon={
                                comparison.differenceCents >= 0
                                    ? TrendingUp
                                    : TrendingDown
                            }
                            description={
                                comparison.variationPercentage !== null
                                    ? `${comparison.variationPercentage >= 0 ? "+" : ""}${comparison.variationPercentage}% vs. mês anterior`
                                    : "Sem base no mês anterior"
                            }
                        />
                    </div>

                    <Card>
                        <CardContent className="p-4 space-y-2">
                            {comparison.items.length === 0 ? (
                                <p className="text-sm text-muted-foreground py-6 text-center">
                                    Sem dados para comparar neste período.
                                </p>
                            ) : (
                                comparison.items.map((item, idx) => (
                                    <div
                                        key={idx}
                                        className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2.5 text-xs"
                                    >
                                        <span className="font-semibold text-sm">
                                            {item.categoryName}
                                        </span>
                                        <div className="flex flex-wrap items-center gap-4 tabular-nums">
                                            <span className="text-muted-foreground">
                                                Anterior:{" "}
                                                {formatCurrency(item.previousTotalCents)}
                                            </span>
                                            <span>
                                                Atual:{" "}
                                                <strong>
                                                    {formatCurrency(item.currentTotalCents)}
                                                </strong>
                                            </span>
                                            <Badge
                                                variant={
                                                    item.differenceCents > 0
                                                        ? "destructive"
                                                        : "secondary"
                                                }
                                            >
                                                {item.differenceCents >= 0 ? "+" : "-"}
                                                {formatCurrency(
                                                    Math.abs(item.differenceCents)
                                                )}
                                                {item.variationPercentage !== null
                                                    ? ` (${item.variationPercentage > 0 ? "+" : ""}${item.variationPercentage}%)`
                                                    : ""}
                                            </Badge>
                                        </div>
                                    </div>
                                ))
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* ABA 3: PREVISÃO DE FLUXO DE CAIXA */}
            {tab === "forecast" && (
                <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <Select
                                value={forecastDays}
                                onValueChange={(v) =>
                                    loadForecast(v, includeSharedForecast)
                                }
                            >
                                <SelectTrigger className="w-40">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="30">Próximos 30 dias</SelectItem>
                                    <SelectItem value="60">Próximos 60 dias</SelectItem>
                                    <SelectItem value="90">Próximos 90 dias</SelectItem>
                                    <SelectItem value="180">Próximos 180 dias</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                            <span className="text-muted-foreground">
                                Incluir parcelas compartilhadas
                            </span>
                            <Switch
                                checked={includeSharedForecast}
                                onCheckedChange={(v) => loadForecast(forecastDays, v)}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard
                            title="Saldo Atual"
                            value={formatCurrency(forecast.startingBalanceCents)}
                            icon={Wallet}
                            description="Saldo consolidado de partida"
                        />
                        <StatCard
                            title="Entradas Previstas"
                            value={formatCurrency(forecast.projectedIncomeCents)}
                            icon={TrendingUp}
                            description={`Nos próximos ${forecastDays} dias`}
                        />
                        <StatCard
                            title="Saídas Previstas"
                            value={formatCurrency(forecast.projectedExpenseCents)}
                            icon={TrendingDown}
                            description={`Nos próximos ${forecastDays} dias`}
                        />
                        <StatCard
                            title="Saldo Projetado Final"
                            value={formatCurrency(forecast.projectedEndingBalanceCents)}
                            icon={CalendarRange}
                            description={`Em ${formatShortDate(forecast.endDate)}`}
                        />
                    </div>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base">
                                Eventos Previstos ({forecast.events.length})
                            </CardTitle>
                            <CardDescription>
                                Combina parcelas agendadas, recorrências, faturas de cartão em aberto e parcelas de grupos.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            {forecast.events.length === 0 ? (
                                <p className="text-sm text-muted-foreground py-6 text-center">
                                    Nenhum evento futuro previsto nesta janela.
                                </p>
                            ) : (
                                forecast.events.map((ev, idx) => {
                                    const isIncome = ev.type === "Income";
                                    return (
                                        <div
                                            key={idx}
                                            className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-xs"
                                        >
                                            <div className="space-y-0.5">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="font-medium text-sm">
                                                        {ev.description}
                                                    </span>
                                                    <Badge variant="outline">
                                                        {FORECAST_SOURCE_LABELS[ev.source] ??
                                                            ev.source}
                                                    </Badge>
                                                </div>
                                                <p className="text-muted-foreground">
                                                    {formatShortDate(ev.date)}
                                                </p>
                                            </div>
                                            <div className="text-right tabular-nums">
                                                <p
                                                    className={cn(
                                                        "text-sm font-semibold",
                                                        isIncome
                                                            ? "text-emerald-600"
                                                            : "text-rose-600"
                                                    )}
                                                >
                                                    {isIncome ? "+" : "-"}
                                                    {formatCurrency(ev.amountCents)}
                                                </p>
                                                <p className="text-muted-foreground">
                                                    Saldo após:{" "}
                                                    {formatCurrency(
                                                        ev.projectedBalanceAfterCents
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* ABA 4: CUSTO REAL */}
            {tab === "real-cost" && realCost && (
                <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard
                            title="Receita do Mês"
                            value={formatCurrency(realCost.monthlyIncomeCents)}
                            icon={TrendingUp}
                            description="Acertos recebidos não inflam sua renda"
                        />
                        <StatCard
                            title="Despesa Pessoal (Não Dividida)"
                            value={formatCurrency(realCost.personalNonSharedExpenseCents)}
                            icon={TrendingDown}
                            description={`Fluxo bancário bruto: ${formatCurrency(realCost.personalCashFlowExpenseCents)}`}
                        />
                        <StatCard
                            title="Sua Cota em Grupos"
                            value={formatCurrency(realCost.myShareOfSharedExpensesCents)}
                            icon={Scale}
                            description={`Pago p/ outros: ${formatCurrency(realCost.paidForOthersInPeriodCents)}`}
                        />
                        <StatCard
                            title="Custo Real Total"
                            value={formatCurrency(realCost.realTotalCostCents)}
                            icon={Wallet}
                            description={`Saldo real: ${formatCurrency(realCost.realMonthlyBalanceCents)}`}
                        />
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                Movimentação de Acertos no Período
                            </CardTitle>
                            <CardDescription>
                                Reembolsos recebidos e pagos de dívidas compartilhadas (movimentam conta sem distorcer receita/despesa).
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                            <div className="rounded-lg border p-3">
                                <p className="text-xs text-muted-foreground">
                                    Acertos recebidos no mês
                                </p>
                                <p className="text-lg font-bold text-emerald-600 tabular-nums mt-1">
                                    +{formatCurrency(realCost.settlementsReceivedCents)}
                                </p>
                            </div>
                            <div className="rounded-lg border p-3">
                                <p className="text-xs text-muted-foreground">
                                    Acertos pagos no mês
                                </p>
                                <p className="text-lg font-bold text-rose-600 tabular-nums mt-1">
                                    -{formatCurrency(realCost.settlementsPaidCents)}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}
