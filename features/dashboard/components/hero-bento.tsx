"use client";

import { useState } from "react";
import Link from "next/link";
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    Flame,
    Landmark,
    Scale,
    Sparkles,
    Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Account, SafeToSpendReport } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
    formatSignedPercent,
    selectTopActiveAccounts,
    type MonthPace,
    type PeriodRelation,
    type SavingsHealth,
} from "../lib/dashboard-metrics";
import { MoneyValue } from "./money-value";

interface HeroBentoProps {
    safeToSpend: SafeToSpendReport;
    netWorthCents: number;
    accounts: Account[];
    savings: SavingsHealth;
    pace: MonthPace;
    periodRelation: PeriodRelation;
    monthBalanceDeltaCents: number | null;
    privacyMode: boolean;
}

const ACCOUNT_DOT_CLASSES = [
    "bg-emerald-500",
    "bg-sky-500",
    "bg-violet-500",
];

export function HeroBento({
    safeToSpend,
    netWorthCents,
    accounts,
    savings,
    pace,
    periodRelation,
    monthBalanceDeltaCents,
    privacyMode,
}: HeroBentoProps) {
    const [formulaOpen, setFormulaOpen] = useState(false);

    const isDeficit = safeToSpend.status === "Deficit";
    const isTight = safeToSpend.status === "Tight";
    const isPast = periodRelation === "past";

    const statusMeta = isPast
        ? {
              label:
                  safeToSpend.safeToSpendMonthCents >= 0
                      ? "Competência encerrada"
                      : "Mês no negativo",
              Icon: CheckCircle2,
              pillClass:
                  "border-border bg-muted/70 text-foreground",
              accentClass: "text-foreground",
              surfaceClass:
                  "border-border bg-gradient-to-br from-muted/35 via-card to-card",
              subtitle:
                  "Resumo histórico desta competência com base nas movimentações registradas.",
          }
        : isDeficit
          ? {
                label: "Atenção ao mês",
                Icon: AlertTriangle,
                pillClass:
                    "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
                accentClass: "text-rose-600 dark:text-rose-400",
                surfaceClass:
                    "border-rose-500/30 bg-gradient-to-br from-rose-500/[0.08] via-card to-card",
                subtitle:
                    "Suas contas previstas e faturas superam o caixa atual. Revise gastos ou saldos.",
            }
          : isTight
            ? {
                  label: "Ritmo apertado",
                  Icon: Flame,
                  pillClass:
                      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
                  accentClass: "text-amber-600 dark:text-amber-400",
                  surfaceClass:
                      "border-amber-500/30 bg-gradient-to-br from-amber-500/[0.08] via-card to-card",
                  subtitle:
                      "Você ainda fecha no azul, mas com margem diária reduzida até o fim do mês.",
              }
            : {
                  label: "No controle",
                  Icon: CheckCircle2,
                  pillClass:
                      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                  accentClass: "text-emerald-600 dark:text-emerald-400",
                  surfaceClass:
                      "border-emerald-500/30 bg-gradient-to-br from-emerald-500/[0.07] via-card to-card",
                  subtitle:
                      "Já descontando contas fixas, parcelas e faturas previstas até o fim do mês.",
              };

    const StatusIcon = statusMeta.Icon;

    const expectedIncome =
        safeToSpend.pendingRecurringIncomeCents +
        safeToSpend.futureScheduledIncomeCents;
    const expectedObligations =
        safeToSpend.pendingRecurringExpenseCents +
        safeToSpend.futureScheduledExpenseCents;

    const { top: topAccounts, activeCount } = selectTopActiveAccounts(accounts, 3);
    const displayNetWorth =
        activeCount > 0 ? netWorthCents : safeToSpend.currentBalanceCents;

    const savingsBadgeClass =
        savings.tone === "positive"
            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
            : savings.tone === "warning"
              ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
              : savings.tone === "negative"
                ? "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                : "border-border bg-muted text-muted-foreground";

    const paceBarColor = pace.isOverPace
        ? "bg-amber-500"
        : isDeficit
          ? "bg-rose-500"
          : "bg-emerald-500";

    return (
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Esquerda (7 cols): Hero Protagonista — Livre para gastar */}
            <div
                className={cn(
                    "relative flex flex-col justify-between gap-5 overflow-hidden rounded-2xl border p-5 shadow-2xs sm:p-6 lg:col-span-7",
                    statusMeta.surfaceClass
                )}
            >
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className={cn(
                                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                                    statusMeta.pillClass
                                )}
                            >
                                <StatusIcon className="h-3.5 w-3.5" />
                                {statusMeta.label}
                            </span>

                            {!isPast && (
                                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                                    Faltam {safeToSpend.daysRemainingInMonth}{" "}
                                    {safeToSpend.daysRemainingInMonth === 1
                                        ? "dia"
                                        : "dias"}{" "}
                                    no mês
                                </span>
                            )}
                        </div>

                        <h2 className="text-sm font-medium text-muted-foreground">
                            {isPast
                                ? "Saldo livre estimado da competência"
                                : "Livre para gastar hoje com tranquilidade"}
                        </h2>
                    </div>

                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        aria-expanded={formulaOpen}
                        onClick={() => setFormulaOpen((prev) => !prev)}
                        className="h-8 gap-1.5 bg-background/80 text-xs"
                    >
                        <span>Como calculamos</span>
                        {formulaOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                        )}
                    </Button>
                </div>

                {/* Número Protagonista + 2 Secundários Limpos */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="min-w-0">
                        <div className="flex items-baseline gap-2">
                            <MoneyValue
                                cents={safeToSpend.safeToSpendPerDayCents}
                                privacyMode={privacyMode}
                                className={cn(
                                    "text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-[2.65rem] lg:leading-none",
                                    statusMeta.accentClass
                                )}
                            />
                            <span className="text-sm font-medium text-muted-foreground">
                                / dia
                            </span>
                        </div>
                        <p className="mt-2 max-w-md text-xs leading-relaxed text-muted-foreground">
                            {statusMeta.subtitle}
                        </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-5 border-t pt-3.5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Próx. 7 dias
                            </p>
                            <MoneyValue
                                cents={safeToSpend.safeToSpendThisWeekCents}
                                privacyMode={privacyMode}
                                className="mt-0.5 block text-base font-bold text-foreground"
                            />
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Restante do mês
                            </p>
                            <MoneyValue
                                cents={safeToSpend.safeToSpendMonthCents}
                                privacyMode={privacyMode}
                                className={cn(
                                    "mt-0.5 block text-base font-bold",
                                    safeToSpend.safeToSpendMonthCents < 0
                                        ? "text-rose-600 dark:text-rose-400"
                                        : "text-emerald-600 dark:text-emerald-400"
                                )}
                            />
                        </div>
                    </div>
                </div>

                {/* Barra de Ritmo do Mês */}
                <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-muted-foreground">
                            Ritmo do mês
                        </span>
                        <span className="font-medium text-foreground tabular-nums">
                            {pace.label}
                        </span>
                    </div>
                    <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                        <div
                            className={cn(
                                "h-full rounded-full transition-all duration-500",
                                paceBarColor
                            )}
                            style={{
                                width: `${Math.min(100, Math.max(0, pace.spentPercent))}%`,
                            }}
                        />
                        {periodRelation === "current" && (
                            <div
                                title={`Dia atual (${pace.elapsedPercent}% do mês)`}
                                className="absolute top-0 bottom-0 w-0.5 bg-foreground/80"
                                style={{
                                    left: `${Math.min(99, Math.max(1, pace.elapsedPercent))}%`,
                                }}
                            />
                        )}
                    </div>
                </div>

                {/* Composição Expansível (zero poluição por padrão) */}
                {formulaOpen && (
                    <div className="space-y-3 rounded-xl border bg-background/85 p-3.5 text-xs backdrop-blur-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-semibold text-foreground">
                                Equação do seu valor livre no mês
                            </p>
                            <Link
                                href="/accounts"
                                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                            >
                                <Scale className="h-3.5 w-3.5" />
                                Conferir saldos
                            </Link>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                            <div className="rounded-lg border bg-card p-2.5">
                                <p className="text-muted-foreground">
                                    Saldo em contas
                                </p>
                                <MoneyValue
                                    cents={safeToSpend.currentBalanceCents}
                                    privacyMode={privacyMode}
                                    className="mt-1 block text-sm font-bold text-foreground"
                                />
                            </div>
                            <div className="rounded-lg border bg-card p-2.5">
                                <p className="text-muted-foreground">
                                    + Entradas prev.
                                </p>
                                <MoneyValue
                                    cents={expectedIncome}
                                    privacyMode={privacyMode}
                                    signed={expectedIncome > 0}
                                    className="mt-1 block text-sm font-bold text-emerald-600 dark:text-emerald-400"
                                />
                            </div>
                            <div className="rounded-lg border bg-card p-2.5">
                                <p className="text-muted-foreground">
                                    − Fixos / parcelas
                                </p>
                                <MoneyValue
                                    cents={expectedObligations}
                                    privacyMode={privacyMode}
                                    className="mt-1 block text-sm font-bold text-foreground"
                                />
                            </div>
                            <div className="rounded-lg border bg-card p-2.5">
                                <p className="text-muted-foreground">
                                    − Faturas abertas
                                </p>
                                <MoneyValue
                                    cents={
                                        safeToSpend.unpaidInvoicesDueThisMonthCents
                                    }
                                    privacyMode={privacyMode}
                                    className="mt-1 block text-sm font-bold text-foreground"
                                />
                            </div>
                        </div>

                        {safeToSpend.totalBudgetLimitCents > 0 && (
                            <p className="text-muted-foreground">
                                Orçamentos restantes no mês:{" "}
                                <MoneyValue
                                    cents={safeToSpend.totalBudgetRemainingCents}
                                    privacyMode={privacyMode}
                                    className="font-semibold text-foreground"
                                />{" "}
                                de{" "}
                                <MoneyValue
                                    cents={safeToSpend.totalBudgetLimitCents}
                                    privacyMode={privacyMode}
                                    className="font-medium text-foreground"
                                />
                                .
                            </p>
                        )}
                    </div>
                )}
            </div>

            {/* Direita (5 cols): Patrimônio em Contas + Taxa de Poupança */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-card p-5 shadow-2xs sm:p-6 lg:col-span-5">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                            <Wallet className="h-3.5 w-3.5" />
                            Patrimônio em Contas
                        </p>
                        <MoneyValue
                            cents={displayNetWorth}
                            privacyMode={privacyMode}
                            className="mt-1.5 block text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
                        />
                        {monthBalanceDeltaCents !== null ? (
                            <p
                                className={cn(
                                    "mt-1 text-xs font-medium",
                                    monthBalanceDeltaCents >= 0
                                        ? "text-emerald-600 dark:text-emerald-400"
                                        : "text-rose-600 dark:text-rose-400"
                                )}
                            >
                                <MoneyValue
                                    cents={monthBalanceDeltaCents}
                                    privacyMode={privacyMode}
                                    signed
                                    className="font-semibold"
                                />{" "}
                                de resultado nesta competência
                            </p>
                        ) : (
                            <p className="mt-1 text-xs text-muted-foreground">
                                Soma consolidada das suas contas ativas
                            </p>
                        )}
                    </div>

                    <Link
                        href="/accounts"
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border bg-muted/40 px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                        {activeCount}{" "}
                        {activeCount === 1 ? "conta" : "contas"}
                        <ArrowRight className="h-3 w-3" />
                    </Link>
                </div>

                {/* Mini resumo das top contas */}
                <div className="space-y-2 border-y py-3">
                    {topAccounts.length === 0 ? (
                        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1.5">
                                <Landmark className="h-3.5 w-3.5" />
                                Nenhuma conta cadastrada ainda.
                            </span>
                            <Link
                                href="/accounts"
                                className="font-medium text-primary hover:underline"
                            >
                                Criar conta
                            </Link>
                        </div>
                    ) : (
                        topAccounts.map((acc, index) => (
                            <div
                                key={acc.id}
                                className="flex items-center justify-between gap-3 text-xs"
                            >
                                <div className="flex min-w-0 items-center gap-2">
                                    <span
                                        className={cn(
                                            "h-2 w-2 shrink-0 rounded-full",
                                            ACCOUNT_DOT_CLASSES[
                                                index % ACCOUNT_DOT_CLASSES.length
                                            ]
                                        )}
                                    />
                                    <span className="truncate font-medium text-foreground">
                                        {acc.name}
                                    </span>
                                    <span className="hidden truncate text-muted-foreground sm:inline">
                                        · {acc.type}
                                    </span>
                                </div>
                                <MoneyValue
                                    cents={acc.currentBalanceCents}
                                    privacyMode={privacyMode}
                                    className={cn(
                                        "shrink-0 font-semibold",
                                        acc.currentBalanceCents < 0
                                            ? "text-rose-600 dark:text-rose-400"
                                            : "text-foreground"
                                    )}
                                />
                            </div>
                        ))
                    )}
                </div>

                {/* Rodapé: Taxa de Poupança do Mês */}
                <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                        <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                            <Sparkles className="h-3.5 w-3.5 text-primary" />
                            Taxa de poupança do mês
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            Referência saudável:{" "}
                            <span className="font-medium text-foreground">
                                20%+
                            </span>
                        </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        {savings.ratePercent !== null && (
                            <span
                                className={cn(
                                    "font-mono text-xl font-extrabold tabular-nums",
                                    savings.tone === "positive"
                                        ? "text-emerald-600 dark:text-emerald-400"
                                        : savings.tone === "negative"
                                          ? "text-rose-600 dark:text-rose-400"
                                          : "text-amber-600 dark:text-amber-400",
                                    privacyMode && "blur-[6px] select-none"
                                )}
                            >
                                {formatSignedPercent(savings.ratePercent).replace(
                                    /^\+/,
                                    ""
                                )}
                            </span>
                        )}
                        <Badge
                            variant="outline"
                            className={cn("font-semibold", savingsBadgeClass)}
                        >
                            {savings.label}
                        </Badge>
                    </div>
                </div>
            </div>
        </section>
    );
}
