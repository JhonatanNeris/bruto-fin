"use client";

import Link from "next/link";
import { ArrowRight, PieChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CategoryComparisonReport, PersonalBudget } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
    formatSignedPercent,
    mergeSpendingAndBudgets,
} from "../lib/dashboard-metrics";
import { MoneyValue } from "./money-value";

const FALLBACK_COLORS = [
    "#10b981",
    "#0ea5e9",
    "#f59e0b",
    "#8b5cf6",
    "#f43f5e",
];

interface SpendingCategoriesCardProps {
    comparison: CategoryComparisonReport | null;
    budgets: PersonalBudget[];
    privacyMode: boolean;
}

export function SpendingCategoriesCard({
    comparison,
    budgets,
    privacyMode,
}: SpendingCategoriesCardProps) {
    const rows = mergeSpendingAndBudgets(comparison, budgets, 5);
    const hasBudgets = budgets.length > 0;
    const exceededCount = budgets.filter(
        (b) => b.alertLevel === "Exceeded"
    ).length;
    const warningCount = budgets.filter(
        (b) => b.alertLevel === "Warning"
    ).length;

    return (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-card p-5 shadow-2xs sm:p-6">
            <div className="flex items-start justify-between gap-2">
                <div>
                    <h3 className="font-headline text-base font-bold text-foreground">
                        Onde foi seu dinheiro
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                        {hasBudgets
                            ? "Principais categorias frente aos seus limites"
                            : "Top despesas do mês e comparação com o anterior"}
                    </p>
                </div>

                <Button
                    asChild
                    size="sm"
                    variant="ghost"
                    className="h-8 shrink-0 px-2.5 text-xs"
                >
                    <Link href="/budgets">
                        Orçamentos
                        <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </Link>
                </Button>
            </div>

            {rows.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/20 p-6 text-center">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                        <PieChart className="h-5 w-5" />
                    </span>
                    <div className="space-y-1">
                        <p className="text-sm font-semibold text-foreground">
                            Sem despesas nesta competência
                        </p>
                        <p className="max-w-xs text-xs text-muted-foreground">
                            Assim que você lançar despesas ou criar orçamentos,
                            verá aqui onde seu dinheiro se concentra.
                        </p>
                    </div>
                    <Button asChild size="sm" variant="outline">
                        <Link href="/budgets">Configurar orçamentos</Link>
                    </Button>
                </div>
            ) : (
                <div className="flex flex-1 flex-col justify-between gap-4">
                    <div className="space-y-3.5">
                        {rows.map((row, idx) => {
                            const hasLimit =
                                row.limitCents !== null && row.limitCents > 0;
                            const barPct = hasLimit
                                ? Math.min(100, row.budgetUsagePct ?? 0)
                                : Math.min(100, row.shareOfTotalPct);

                            const barClass =
                                row.alertLevel === "Exceeded"
                                    ? "bg-rose-500"
                                    : row.alertLevel === "Warning"
                                      ? "bg-amber-500"
                                      : row.alertLevel === "Ok"
                                        ? "bg-emerald-500"
                                        : "bg-primary/80";

                            const dotColor =
                                row.categoryColor ||
                                FALLBACK_COLORS[idx % FALLBACK_COLORS.length];

                            return (
                                <div key={row.key} className="space-y-1.5">
                                    <div className="flex items-center justify-between gap-2 text-xs">
                                        <div className="flex min-w-0 items-center gap-2">
                                            <span
                                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                                style={{
                                                    backgroundColor: dotColor,
                                                }}
                                            />
                                            <span className="truncate font-semibold text-foreground">
                                                {row.categoryName}
                                            </span>
                                            {row.variationPercentage !== null &&
                                                row.variationPercentage !==
                                                    0 && (
                                                    <span
                                                        className={cn(
                                                            "shrink-0 font-mono text-[11px] font-medium tabular-nums",
                                                            row.variationPercentage >
                                                                0
                                                                ? "text-rose-600 dark:text-rose-400"
                                                                : "text-emerald-600 dark:text-emerald-400"
                                                        )}
                                                    >
                                                        {formatSignedPercent(
                                                            row.variationPercentage
                                                        )}
                                                    </span>
                                                )}
                                        </div>

                                        <div className="flex shrink-0 items-baseline gap-1 text-right">
                                            <MoneyValue
                                                cents={row.spentCents}
                                                privacyMode={privacyMode}
                                                className="font-bold text-foreground"
                                            />
                                            {hasLimit && row.limitCents && (
                                                <span className="text-muted-foreground">
                                                    /{" "}
                                                    <MoneyValue
                                                        cents={row.limitCents}
                                                        privacyMode={
                                                            privacyMode
                                                        }
                                                    />
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2.5">
                                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                                            <div
                                                className={cn(
                                                    "h-full rounded-full transition-all duration-500",
                                                    barClass
                                                )}
                                                style={{ width: `${barPct}%` }}
                                            />
                                        </div>
                                        <span
                                            className={cn(
                                                "w-11 text-right font-mono text-xs tabular-nums",
                                                row.alertLevel === "Exceeded"
                                                    ? "font-bold text-rose-600 dark:text-rose-400"
                                                    : row.alertLevel ===
                                                        "Warning"
                                                      ? "font-semibold text-amber-600 dark:text-amber-400"
                                                      : "text-muted-foreground"
                                            )}
                                        >
                                            {hasLimit
                                                ? `${row.budgetUsagePct ?? 0}%`
                                                : `${row.shareOfTotalPct}%`}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Rodapé contextual */}
                    <div className="flex items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                        {hasBudgets ? (
                            exceededCount > 0 ? (
                                <span className="font-medium text-rose-600 dark:text-rose-400">
                                    {exceededCount}{" "}
                                    {exceededCount === 1
                                        ? "orçamento estourado"
                                        : "orçamentos estourados"}{" "}
                                    neste mês
                                </span>
                            ) : warningCount > 0 ? (
                                <span className="font-medium text-amber-600 dark:text-amber-400">
                                    {warningCount}{" "}
                                    {warningCount === 1
                                        ? "categoria perto do limite"
                                        : "categorias perto do limite"}
                                </span>
                            ) : (
                                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                                    Todos os orçamentos dentro da meta
                                </span>
                            )
                        ) : (
                            <span>
                                Crie limites por categoria para receber alertas.
                            </span>
                        )}
                        <Link
                            href="/budgets"
                            className="shrink-0 font-medium text-primary hover:underline"
                        >
                            {hasBudgets ? "Ajustar" : "Criar limite"}
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
}
