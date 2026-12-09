"use client";

import Link from "next/link";
import {
    ArrowDownRight,
    ArrowUpRight,
    CreditCard,
    Scale,
    TrendingDown,
    TrendingUp,
} from "lucide-react";
import type { CreditCard as CreditCardModel, RealCostReport } from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";
import {
    calculateDeltaPercent,
    formatSignedPercent,
    summarizeCreditCards,
} from "../lib/dashboard-metrics";
import { MoneyValue } from "./money-value";

interface MonthlyKpiStripProps {
    incomeCents: number;
    rawExpenseCents: number;
    previousIncomeCents: number | null;
    previousExpenseCents: number | null;
    realCost: RealCostReport | null;
    hasSharedContext: boolean;
    showRawExpenses: boolean;
    onToggleExpenseMode: () => void;
    creditCards: CreditCardModel[];
    unpaidInvoicesDueCents: number;
    privacyMode: boolean;
}

export function MonthlyKpiStrip({
    incomeCents,
    rawExpenseCents,
    previousIncomeCents,
    previousExpenseCents,
    realCost,
    hasSharedContext,
    showRawExpenses,
    onToggleExpenseMode,
    creditCards,
    unpaidInvoicesDueCents,
    privacyMode,
}: MonthlyKpiStripProps) {
    const useRealCost =
        hasSharedContext && !showRawExpenses && realCost !== null;
    const displayedExpenseCents = useRealCost
        ? realCost.realTotalCostCents
        : rawExpenseCents;
    const displayedBalanceCents = incomeCents - displayedExpenseCents;

    const incomeDelta =
        previousIncomeCents !== null
            ? calculateDeltaPercent(incomeCents, previousIncomeCents)
            : null;
    const expenseDelta =
        previousExpenseCents !== null
            ? calculateDeltaPercent(displayedExpenseCents, previousExpenseCents)
            : null;

    const distortionDelta =
        realCost !== null
            ? realCost.personalCashFlowExpenseCents - realCost.realTotalCostCents
            : 0;

    const cardSummary = summarizeCreditCards(creditCards);
    const cardDisplayCents =
        unpaidInvoicesDueCents > 0
            ? unpaidInvoicesDueCents
            : cardSummary.totalUsedCents;

    const cardBarColor =
        cardSummary.utilizationPercent >= 85
            ? "bg-rose-500"
            : cardSummary.utilizationPercent >= 65
              ? "bg-amber-500"
              : "bg-emerald-500";

    return (
        <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {/* 1. Entradas do mês */}
            <Link
                href="/transactions"
                className="group flex flex-col justify-between gap-2.5 rounded-xl border bg-card p-4 shadow-2xs transition-all hover:border-emerald-500/40 hover:shadow-sm"
            >
                <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                            <TrendingUp className="h-3.5 w-3.5" />
                        </span>
                        Entradas do mês
                    </span>
                    {incomeDelta !== null && (
                        <span
                            className={cn(
                                "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                                incomeDelta >= 0
                                    ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                    : "bg-rose-500/10 text-rose-700 dark:text-rose-300"
                            )}
                        >
                            {incomeDelta >= 0 ? (
                                <ArrowUpRight className="h-3 w-3" />
                            ) : (
                                <ArrowDownRight className="h-3 w-3" />
                            )}
                            {formatSignedPercent(incomeDelta)}
                        </span>
                    )}
                </div>

                <div>
                    <MoneyValue
                        cents={incomeCents}
                        privacyMode={privacyMode}
                        className="block text-2xl font-bold tracking-tight text-foreground"
                    />
                    <p className="mt-1 text-xs text-muted-foreground">
                        {previousIncomeCents !== null && previousIncomeCents > 0 ? (
                            <>
                                Mês anterior:{" "}
                                <MoneyValue
                                    cents={previousIncomeCents}
                                    privacyMode={privacyMode}
                                    className="font-medium text-foreground/80"
                                />
                            </>
                        ) : (
                            "Receitas registradas na competência"
                        )}
                    </p>
                </div>
            </Link>

            {/* 2. Seu Custo Real / Despesas do mês */}
            <div
                className={cn(
                    "flex flex-col justify-between gap-2.5 rounded-xl border p-4 shadow-2xs transition-all",
                    useRealCost
                        ? "border-emerald-500/40 bg-emerald-500/[0.04] ring-1 ring-emerald-500/15"
                        : "bg-card"
                )}
            >
                <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <span
                            className={cn(
                                "flex h-6 w-6 items-center justify-center rounded-md",
                                useRealCost
                                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                                    : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                            )}
                        >
                            {useRealCost ? (
                                <Scale className="h-3.5 w-3.5" />
                            ) : (
                                <TrendingDown className="h-3.5 w-3.5" />
                            )}
                        </span>
                        <span
                            className={cn(
                                useRealCost && "font-semibold text-foreground"
                            )}
                        >
                            {useRealCost
                                ? "Seu Custo Real"
                                : hasSharedContext
                                  ? "Saída Bruta"
                                  : "Despesas do mês"}
                        </span>
                    </span>

                    {hasSharedContext && realCost !== null ? (
                        <button
                            type="button"
                            onClick={onToggleExpenseMode}
                            className="rounded-md border bg-background/90 px-2 py-0.5 text-xs font-medium text-primary transition-colors hover:bg-muted cursor-pointer"
                        >
                            {useRealCost ? "Ver bruto" : "Ver Custo Real"}
                        </button>
                    ) : (
                        expenseDelta !== null && (
                            <span
                                className={cn(
                                    "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                                    expenseDelta <= 0
                                        ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                        : "bg-rose-500/10 text-rose-700 dark:text-rose-300"
                                )}
                            >
                                {formatSignedPercent(expenseDelta)}
                            </span>
                        )
                    )}
                </div>

                <div>
                    <MoneyValue
                        cents={displayedExpenseCents}
                        privacyMode={privacyMode}
                        className="block text-2xl font-bold tracking-tight text-foreground"
                    />
                    <p className="mt-1 text-xs text-muted-foreground">
                        {useRealCost ? (
                            distortionDelta > 0 ? (
                                <span className="font-medium text-emerald-700 dark:text-emerald-400">
                                    <MoneyValue
                                        cents={distortionDelta}
                                        privacyMode={privacyMode}
                                    />{" "}
                                    a menos que a saída bruta
                                </span>
                            ) : distortionDelta < 0 ? (
                                <span>
                                    Inclui{" "}
                                    <MoneyValue
                                        cents={Math.abs(distortionDelta)}
                                        privacyMode={privacyMode}
                                        className="font-medium text-foreground"
                                    />{" "}
                                    pagos por outros no grupo
                                </span>
                            ) : (
                                "Sua cota real somada aos gastos pessoais"
                            )
                        ) : hasSharedContext ? (
                            "Inclui valores adiantados para o grupo"
                        ) : previousExpenseCents !== null &&
                          previousExpenseCents > 0 ? (
                            <>
                                Mês anterior:{" "}
                                <MoneyValue
                                    cents={previousExpenseCents}
                                    privacyMode={privacyMode}
                                    className="font-medium text-foreground/80"
                                />
                            </>
                        ) : (
                            "Despesas registradas na competência"
                        )}
                    </p>
                </div>
            </div>

            {/* 3. Sobra do mês (Resultado da Competência) */}
            <Link
                href="/reports"
                className="group flex flex-col justify-between gap-2.5 rounded-xl border bg-card p-4 shadow-2xs transition-all hover:border-emerald-500/40 hover:shadow-sm"
            >
                <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                        Sobra do mês
                    </span>
                    <span
                        className={cn(
                            "rounded-full px-2 py-0.5 text-xs font-semibold",
                            displayedBalanceCents > 0
                                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                : displayedBalanceCents < 0
                                  ? "bg-rose-500/10 text-rose-700 dark:text-rose-300"
                                  : "bg-muted text-muted-foreground"
                        )}
                    >
                        {displayedBalanceCents > 0
                            ? "No azul"
                            : displayedBalanceCents < 0
                              ? "Déficit"
                              : "Equilibrado"}
                    </span>
                </div>

                <div>
                    <MoneyValue
                        cents={displayedBalanceCents}
                        privacyMode={privacyMode}
                        signed={displayedBalanceCents !== 0}
                        className={cn(
                            "block text-2xl font-bold tracking-tight",
                            displayedBalanceCents > 0
                                ? "text-emerald-600 dark:text-emerald-400"
                                : displayedBalanceCents < 0
                                  ? "text-rose-600 dark:text-rose-400"
                                  : "text-foreground"
                        )}
                    />
                    <p className="mt-1 text-xs text-muted-foreground">
                        {useRealCost
                            ? "Entradas menos seu Custo Real"
                            : "Entradas menos despesas do mês"}
                    </p>
                </div>
            </Link>

            {/* 4. Cartões & Faturas */}
            <Link
                href="/credit-cards"
                className="group flex flex-col justify-between gap-2.5 rounded-xl border bg-card p-4 shadow-2xs transition-all hover:border-emerald-500/40 hover:shadow-sm"
            >
                <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400">
                            <CreditCard className="h-3.5 w-3.5" />
                        </span>
                        {unpaidInvoicesDueCents > 0
                            ? "Faturas do mês"
                            : "Cartões de crédito"}
                    </span>
                    {cardSummary.activeCount > 0 && (
                        <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
                            {cardSummary.utilizationPercent}% limite
                        </span>
                    )}
                </div>

                {cardSummary.activeCount === 0 ? (
                    <div>
                        <p className="text-sm font-semibold text-foreground">
                            Nenhum cartão ativo
                        </p>
                        <p className="mt-1 text-xs text-primary group-hover:underline">
                            Cadastrar cartão e faturas →
                        </p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        <MoneyValue
                            cents={cardDisplayCents}
                            privacyMode={privacyMode}
                            className="block text-2xl font-bold tracking-tight text-foreground"
                        />
                        <div className="space-y-1">
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                                <div
                                    className={cn(
                                        "h-full rounded-full transition-all duration-500",
                                        cardBarColor
                                    )}
                                    style={{
                                        width: `${cardSummary.utilizationPercent}%`,
                                    }}
                                />
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {cardSummary.activeCount}{" "}
                                {cardSummary.activeCount === 1
                                    ? "cartão"
                                    : "cartões"}{" "}
                                · limite{" "}
                                <span
                                    className={cn(
                                        "font-mono tabular-nums",
                                        privacyMode && "blur-[5px] select-none"
                                    )}
                                >
                                    {formatCurrency(
                                        cardSummary.totalLimitCents,
                                        true
                                    )}
                                </span>
                            </p>
                        </div>
                    </div>
                )}
            </Link>
        </section>
    );
}
