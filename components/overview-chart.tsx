"use client";

import * as React from "react";
import Link from "next/link";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    ChartLegend,
    ChartLegendContent,
} from "@/components/ui/chart";
import type { ChartConfig } from "@/components/ui/chart";
import type { MonthlyEvolutionItem } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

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

interface OverviewChartProps {
    data?: MonthlyEvolutionItem[];
}

export function OverviewChart({ data = [] }: OverviewChartProps) {
    const chartData = data.map((item) => ({
        month: `${SHORT_MONTHS[item.month - 1] ?? item.month}/${String(item.year).slice(-2)}`,
        income: item.incomeCents,
        expense: item.expenseCents,
    }));

    const hasValues = chartData.some(
        (item) => item.income > 0 || item.expense > 0
    );

    return (
        <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-3">
                <div>
                    <CardTitle>Visão Geral (Últimos 6 meses)</CardTitle>
                    <CardDescription>
                        Evolução real de receitas e despesas registradas
                    </CardDescription>
                </div>
                <Button asChild size="sm" variant="ghost" className="shrink-0">
                    <Link href="/reports">
                        Relatórios
                        <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </Link>
                </Button>
            </CardHeader>
            <CardContent>
                {chartData.length === 0 || !hasValues ? (
                    <div className="flex h-[300px] flex-col items-center justify-center gap-3 text-center text-sm text-muted-foreground">
                        <p>
                            Sem movimentações suficientes para exibir a evolução
                            mensal.
                        </p>
                        <Button asChild size="sm" variant="outline">
                            <Link href="/transactions?new=1">
                                Registrar primeira transação
                            </Link>
                        </Button>
                    </div>
                ) : (
                    <ChartContainer
                        config={chartConfig}
                        className="h-[300px] w-full"
                    >
                        <BarChart data={chartData} accessibilityLayer>
                            <CartesianGrid vertical={false} />
                            <XAxis
                                dataKey="month"
                                tickLine={false}
                                tickMargin={10}
                                axisLine={false}
                            />
                            <YAxis
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(value) =>
                                    formatCurrency(Number(value), true)
                                }
                            />
                            <ChartTooltip
                                content={
                                    <ChartTooltipContent
                                        formatter={(value) =>
                                            formatCurrency(Number(value))
                                        }
                                    />
                                }
                            />
                            <ChartLegend content={<ChartLegendContent />} />
                            <Bar
                                dataKey="income"
                                fill="var(--color-income)"
                                radius={[4, 4, 0, 0]}
                            />
                            <Bar
                                dataKey="expense"
                                fill="var(--color-expense)"
                                radius={[4, 4, 0, 0]}
                            />
                        </BarChart>
                    </ChartContainer>
                )}
            </CardContent>
        </Card>
    );
}
