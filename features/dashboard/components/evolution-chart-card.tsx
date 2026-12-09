"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BarChart3, Zap } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    type ChartConfig,
} from "@/components/ui/chart";
import type { MonthlyEvolutionItem } from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";
import {
    calculateSavingsHealth,
    SHORT_MONTHS_PT,
} from "../lib/dashboard-metrics";
import { MoneyValue } from "./money-value";

const chartConfig = {
    income: {
        label: "Receitas",
        theme: {
            light: "oklch(62.4% 0.172 149)",
            dark: "oklch(0.696 0.17 162.48)",
        },
    },
    expense: {
        label: "Despesas",
        theme: {
            light: "oklch(0.577 0.245 27.325)",
            dark: "oklch(0.704 0.191 22.216)",
        },
    },
} satisfies ChartConfig;

interface EvolutionChartCardProps {
    data: MonthlyEvolutionItem[];
    selectedMonth: number;
    selectedYear: number;
    monthsWindow: 6 | 12;
    loadingWindow: boolean;
    onChangeWindow: (months: 6 | 12) => void;
    privacyMode: boolean;
}

export function EvolutionChartCard({
    data,
    selectedMonth,
    selectedYear,
    monthsWindow,
    loadingWindow,
    onChangeWindow,
    privacyMode,
}: EvolutionChartCardProps) {
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    const chartData = useMemo(
        () =>
            data.map((item) => ({
                monthKey: `${item.year}-${item.month}`,
                monthNum: item.month,
                yearNum: item.year,
                month: `${SHORT_MONTHS_PT[item.month - 1] ?? item.month}/${String(item.year).slice(-2)}`,
                income: item.incomeCents,
                expense: item.expenseCents,
                balance: item.balanceCents,
            })),
        [data]
    );

    const defaultIndex = useMemo(() => {
        if (chartData.length === 0) return -1;
        const matchIdx = chartData.findIndex(
            (d) => d.monthNum === selectedMonth && d.yearNum === selectedYear
        );
        return matchIdx >= 0 ? matchIdx : chartData.length - 1;
    }, [chartData, selectedMonth, selectedYear]);

    const activeIndex =
        hoveredIndex !== null && hoveredIndex < chartData.length
            ? hoveredIndex
            : defaultIndex;
    const activePoint = activeIndex >= 0 ? chartData[activeIndex] : null;

    const hasValues = chartData.some(
        (item) => item.income > 0 || item.expense > 0
    );

    const activeSavings = activePoint
        ? calculateSavingsHealth(activePoint.income, activePoint.expense)
        : null;

    return (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-card p-5 shadow-2xs sm:p-6">
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h3 className="font-headline text-base font-bold text-foreground">
                        Evolução Financeira
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                        Receitas, despesas e sobra líquida mês a mês
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <div className="inline-flex items-center rounded-lg border bg-muted/40 p-0.5">
                        {([6, 12] as const).map((windowOption) => {
                            const active = monthsWindow === windowOption;
                            return (
                                <button
                                    key={windowOption}
                                    type="button"
                                    disabled={loadingWindow}
                                    onClick={() => onChangeWindow(windowOption)}
                                    className={cn(
                                        "rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer",
                                        active
                                            ? "bg-background text-foreground shadow-2xs"
                                            : "text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    {windowOption}M
                                </button>
                            );
                        })}
                    </div>

                    <Button
                        asChild
                        size="sm"
                        variant="ghost"
                        className="h-8 px-2.5 text-xs"
                    >
                        <Link href="/reports">
                            Relatórios
                            <ArrowRight className="ml-1 h-3.5 w-3.5" />
                        </Link>
                    </Button>
                </div>
            </div>

            {/* Readout vivo do mês em foco */}
            {hasValues && activePoint && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/35 px-3.5 py-2.5 text-xs">
                    <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground">
                            {activePoint.month}
                        </span>
                        {activeSavings?.ratePercent !== null &&
                            activeSavings && (
                                <span
                                    className={cn(
                                        "rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                                        activeSavings.tone === "positive"
                                            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                            : activeSavings.tone === "negative"
                                              ? "bg-rose-500/10 text-rose-700 dark:text-rose-300"
                                              : "bg-amber-500/10 text-amber-700 dark:text-amber-300",
                                        privacyMode && "blur-[5px] select-none"
                                    )}
                                >
                                    {activeSavings.ratePercent.toLocaleString(
                                        "pt-BR",
                                        { maximumFractionDigits: 1 }
                                    )}
                                    % poupado
                                </span>
                            )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                            <span className="h-2 w-2 rounded-xs bg-emerald-500" />
                            <MoneyValue
                                cents={activePoint.income}
                                privacyMode={privacyMode}
                                signed={activePoint.income > 0}
                                className="font-semibold text-emerald-600 dark:text-emerald-400"
                            />
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                            <span className="h-2 w-2 rounded-xs bg-rose-500" />
                            <MoneyValue
                                cents={-activePoint.expense}
                                privacyMode={privacyMode}
                                signed={activePoint.expense > 0}
                                className="font-semibold text-rose-600 dark:text-rose-400"
                            />
                        </span>
                        <span className="rounded-md border bg-card px-2 py-0.5 font-semibold text-foreground">
                            Sobra{" "}
                            <MoneyValue
                                cents={activePoint.balance}
                                privacyMode={privacyMode}
                                signed={activePoint.balance !== 0}
                                className={cn(
                                    activePoint.balance >= 0
                                        ? "text-emerald-600 dark:text-emerald-400"
                                        : "text-rose-600 dark:text-rose-400"
                                )}
                            />
                        </span>
                    </div>
                </div>
            )}

            {/* Chart Area */}
            {chartData.length === 0 || !hasValues ? (
                <div className="flex h-[260px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/20 p-6 text-center">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                        <BarChart3 className="h-5 w-5" />
                    </span>
                    <div className="space-y-1">
                        <p className="text-sm font-semibold text-foreground">
                            Sua evolução mensal aparecerá aqui
                        </p>
                        <p className="max-w-xs text-xs text-muted-foreground">
                            Registre receitas e despesas para acompanhar sua
                            sobra e tendência nos últimos meses.
                        </p>
                    </div>
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                            window.dispatchEvent(
                                new CustomEvent("bruto:open-quick-add")
                            )
                        }
                    >
                        <Zap className="mr-1.5 h-3.5 w-3.5" />
                        Registrar primeira movimentação
                    </Button>
                </div>
            ) : (
                <ChartContainer
                    config={chartConfig}
                    className="h-[260px] w-full"
                >
                    <BarChart
                        data={chartData}
                        accessibilityLayer
                        barGap={4}
                        onMouseMove={(state) => {
                            if (
                                typeof state?.activeTooltipIndex === "number"
                            ) {
                                setHoveredIndex(state.activeTooltipIndex);
                            }
                        }}
                        onMouseLeave={() => setHoveredIndex(null)}
                    >
                        <CartesianGrid
                            vertical={false}
                            strokeDasharray="3 3"
                            className="stroke-border/70"
                        />
                        <XAxis
                            dataKey="month"
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                            className="text-xs"
                        />
                        <YAxis
                            tickLine={false}
                            axisLine={false}
                            width={68}
                            tickFormatter={(value) =>
                                privacyMode
                                    ? "•••"
                                    : formatCurrency(Number(value), true)
                            }
                        />
                        <ChartTooltip
                            cursor={{ fill: "var(--muted)", opacity: 0.45 }}
                            content={
                                <ChartTooltipContent
                                    formatter={(value) =>
                                        privacyMode
                                            ? "R$ •••••"
                                            : formatCurrency(Number(value))
                                    }
                                />
                            }
                        />
                        <Bar
                            dataKey="income"
                            fill="var(--color-income)"
                            radius={[6, 6, 0, 0]}
                            maxBarSize={28}
                        >
                            {chartData.map((entry, idx) => (
                                <Cell
                                    key={`inc-${entry.monthKey}`}
                                    fill="var(--color-income)"
                                    fillOpacity={
                                        idx === activeIndex ? 1 : 0.65
                                    }
                                />
                            ))}
                        </Bar>
                        <Bar
                            dataKey="expense"
                            fill="var(--color-expense)"
                            radius={[6, 6, 0, 0]}
                            maxBarSize={28}
                        >
                            {chartData.map((entry, idx) => (
                                <Cell
                                    key={`exp-${entry.monthKey}`}
                                    fill="var(--color-expense)"
                                    fillOpacity={
                                        idx === activeIndex ? 0.95 : 0.55
                                    }
                                />
                            ))}
                        </Bar>
                    </BarChart>
                </ChartContainer>
            )}
        </div>
    );
}
