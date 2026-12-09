"use client";

import Link from "next/link";
import {
    ArrowLeftRight,
    ArrowRight,
    CalendarClock,
    HandCoins,
    Receipt,
    Target,
    TrendingDown,
    TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    TransactionType,
    type CashFlowForecastReport,
    type PersonalGoal,
    type Transaction,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import {
    formatRelativeDayLabel,
    selectActiveGoals,
    selectUpcomingEvents,
} from "../lib/dashboard-metrics";
import { MoneyValue } from "./money-value";

const FORECAST_SOURCE_LABELS: Record<string, string> = {
    ScheduledTransaction: "Agendado / Parcela",
    Recurring: "Recorrência",
    CreditCardInvoice: "Fatura de cartão",
    SharedExpensePayable: "Grupo (a pagar)",
    SharedExpenseReceivable: "Grupo (a receber)",
};

function getTransactionVisual(
    type: TransactionType,
    categoryName?: string | null
) {
    switch (type) {
        case TransactionType.Income:
            return {
                positive: true,
                icon: TrendingUp,
                iconWrapClass: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
                amountClass: "text-emerald-600 dark:text-emerald-400",
                fallbackLabel: categoryName || "Receita",
            };
        case TransactionType.TransferIn:
            return {
                positive: true,
                icon: ArrowLeftRight,
                iconWrapClass: "bg-sky-500/12 text-sky-600 dark:text-sky-400",
                amountClass: "text-sky-600 dark:text-sky-400",
                fallbackLabel: categoryName || "Transferência recebida",
            };
        case TransactionType.TransferOut:
            return {
                positive: false,
                icon: ArrowLeftRight,
                iconWrapClass: "bg-muted text-muted-foreground",
                amountClass: "text-muted-foreground",
                fallbackLabel: categoryName || "Transferência enviada",
            };
        case TransactionType.SettlementIn:
            return {
                positive: true,
                icon: HandCoins,
                iconWrapClass: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
                amountClass: "text-emerald-600 dark:text-emerald-400",
                fallbackLabel: "Acerto recebido",
            };
        case TransactionType.SettlementOut:
            return {
                positive: false,
                icon: HandCoins,
                iconWrapClass: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
                amountClass: "text-rose-600 dark:text-rose-400",
                fallbackLabel: "Acerto pago",
            };
        case TransactionType.Expense:
        default:
            return {
                positive: false,
                icon: TrendingDown,
                iconWrapClass: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
                amountClass: "text-foreground",
                fallbackLabel: categoryName || "Outros",
            };
    }
}

interface ActionableRadarRowProps {
    forecast: CashFlowForecastReport;
    goals: PersonalGoal[];
    recentTransactions: Transaction[];
    totalTransactionsCount: number;
    privacyMode: boolean;
}

export function ActionableRadarRow({
    forecast,
    goals,
    recentTransactions,
    totalTransactionsCount,
    privacyMode,
}: ActionableRadarRowProps) {
    const upcomingEvents = selectUpcomingEvents(forecast.events ?? [], 4);
    const activeGoals = selectActiveGoals(goals, 3);
    const displayedTransactions = recentTransactions.slice(0, 5);

    return (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {/* 1. Agenda Financeira — Próximos 14 dias */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-card p-5 shadow-2xs">
                <div className="flex items-start justify-between gap-2">
                    <div>
                        <h3 className="flex items-center gap-1.5 font-headline text-sm font-bold text-foreground">
                            <CalendarClock className="h-4 w-4 text-primary" />
                            Próximos 14 dias
                        </h3>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            Faturas, fixos e entradas previstas
                        </p>
                    </div>
                    <Button
                        asChild
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs"
                    >
                        <Link href="/recurrings">
                            Agenda
                            <ArrowRight className="ml-1 h-3 w-3" />
                        </Link>
                    </Button>
                </div>

                {upcomingEvents.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed bg-muted/20 p-5 text-center">
                        <p className="text-xs font-medium text-foreground">
                            Nenhum vencimento nos próximos 14 dias
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Cadastre contas fixas para prever seu saldo antes do
                            vencimento.
                        </p>
                        <Button asChild size="sm" variant="outline" className="h-8 text-xs">
                            <Link href="/recurrings">Cadastrar recorrência</Link>
                        </Button>
                    </div>
                ) : (
                    <div className="flex flex-1 flex-col justify-between gap-3">
                        <div className="space-y-2">
                            {upcomingEvents.map((ev, idx) => {
                                const isIncome = ev.type === "Income";
                                const sourceLabel =
                                    FORECAST_SOURCE_LABELS[ev.source] ??
                                    ev.source;
                                const relDay = formatRelativeDayLabel(ev.date);

                                return (
                                    <div
                                        key={`${ev.date}-${ev.description}-${idx}`}
                                        className="flex items-center justify-between gap-3 rounded-xl border bg-muted/30 px-3 py-2.5 text-xs"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-semibold text-foreground">
                                                {ev.description}
                                            </p>
                                            <p className="truncate text-muted-foreground">
                                                {relDay} · {sourceLabel}
                                            </p>
                                        </div>
                                        <MoneyValue
                                            cents={
                                                isIncome
                                                    ? ev.amountCents
                                                    : -ev.amountCents
                                            }
                                            privacyMode={privacyMode}
                                            signed
                                            className={cn(
                                                "shrink-0 font-bold",
                                                isIncome
                                                    ? "text-emerald-600 dark:text-emerald-400"
                                                    : "text-rose-600 dark:text-rose-400"
                                            )}
                                        />
                                    </div>
                                );
                            })}
                        </div>

                        <div className="flex items-center justify-between border-t pt-3 text-xs">
                            <span className="text-muted-foreground">
                                Saldo projetado em 14d
                            </span>
                            <MoneyValue
                                cents={forecast.projectedEndingBalanceCents}
                                privacyMode={privacyMode}
                                className={cn(
                                    "font-bold",
                                    forecast.projectedEndingBalanceCents < 0
                                        ? "text-rose-600 dark:text-rose-400"
                                        : "text-foreground"
                                )}
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* 2. Suas Metas (Progresso Patrimonial) */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-card p-5 shadow-2xs">
                <div className="flex items-start justify-between gap-2">
                    <div>
                        <h3 className="flex items-center gap-1.5 font-headline text-sm font-bold text-foreground">
                            <Target className="h-4 w-4 text-primary" />
                            Suas metas
                        </h3>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            Sobra do mês virando patrimônio real
                        </p>
                    </div>
                    <Button
                        asChild
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs"
                    >
                        <Link href="/goals">
                            Ver metas
                            <ArrowRight className="ml-1 h-3 w-3" />
                        </Link>
                    </Button>
                </div>

                {activeGoals.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed bg-muted/20 p-5 text-center">
                        <p className="text-xs font-medium text-foreground">
                            Dê um propósito à sua sobra mensal
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Crie metas como Reserva de Emergência ou Viagem para
                            acompanhar seu avanço aqui.
                        </p>
                        <Button asChild size="sm" variant="outline" className="h-8 text-xs">
                            <Link href="/goals">Criar primeira meta</Link>
                        </Button>
                    </div>
                ) : (
                    <div className="flex flex-1 flex-col justify-between gap-3">
                        <div className="space-y-3">
                            {activeGoals.map((goal) => {
                                const pct = Math.min(
                                    100,
                                    Math.max(0, Math.round(goal.progressPercentage))
                                );
                                return (
                                    <Link
                                        key={goal.id}
                                        href="/goals"
                                        className="block space-y-2 rounded-xl border bg-muted/30 p-3 transition-colors hover:bg-muted/55"
                                    >
                                        <div className="flex items-center justify-between gap-2 text-xs">
                                            <span className="truncate font-semibold text-foreground">
                                                {goal.name}
                                            </span>
                                            <span className="shrink-0 font-mono font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                                                {pct}%
                                            </span>
                                        </div>

                                        <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                                            <div
                                                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>

                                        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                                            <span>
                                                <MoneyValue
                                                    cents={
                                                        goal.currentAmountCents
                                                    }
                                                    privacyMode={privacyMode}
                                                    className="font-medium text-foreground"
                                                />{" "}
                                                /{" "}
                                                <MoneyValue
                                                    cents={
                                                        goal.targetAmountCents
                                                    }
                                                    privacyMode={privacyMode}
                                                />
                                            </span>
                                            {goal.remainingAmountCents > 0 && (
                                                <span className="shrink-0">
                                                    Falta{" "}
                                                    <MoneyValue
                                                        cents={
                                                            goal.remainingAmountCents
                                                        }
                                                        privacyMode={
                                                            privacyMode
                                                        }
                                                        compact
                                                    />
                                                </span>
                                            )}
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>

                        <div className="flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
                            <span>
                                {activeGoals.length}{" "}
                                {activeGoals.length === 1
                                    ? "meta ativa"
                                    : "metas ativas"}
                            </span>
                            <Link
                                href="/goals"
                                className="font-medium text-primary hover:underline"
                            >
                                Fazer aporte
                            </Link>
                        </div>
                    </div>
                )}
            </div>

            {/* 3. Últimos Lançamentos (Limpos e Escaneáveis) */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-card p-5 shadow-2xs md:col-span-2 xl:col-span-1">
                <div className="flex items-start justify-between gap-2">
                    <div>
                        <h3 className="flex items-center gap-1.5 font-headline text-sm font-bold text-foreground">
                            <Receipt className="h-4 w-4 text-primary" />
                            Últimos lançamentos
                        </h3>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            {totalTransactionsCount === 0
                                ? "Nenhuma movimentação ainda"
                                : `${totalTransactionsCount} movimentação(ões) no histórico`}
                        </p>
                    </div>
                    <Button
                        asChild
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs"
                    >
                        <Link href="/transactions">
                            Ver todas
                            <ArrowRight className="ml-1 h-3 w-3" />
                        </Link>
                    </Button>
                </div>

                {displayedTransactions.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed bg-muted/20 p-5 text-center">
                        <p className="text-xs font-medium text-foreground">
                            Suas movimentações aparecerão aqui
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Use <kbd className="rounded border px-1 py-0.5 font-mono text-[11px]">Ctrl+K</kbd> para lançar gastos em segundos.
                        </p>
                        <Button asChild size="sm" variant="outline" className="h-8 text-xs">
                            <Link href="/transactions?new=1">Nova transação</Link>
                        </Button>
                    </div>
                ) : (
                    <div className="divide-y">
                        {displayedTransactions.map((tx) => {
                            const visual = getTransactionVisual(
                                tx.type,
                                tx.category?.name
                            );
                            const Icon = visual.icon;
                            const relDay = formatRelativeDayLabel(tx.date);
                            const installmentLabel =
                                tx.installmentNumber && tx.totalInstallments
                                    ? `${tx.installmentNumber}/${tx.totalInstallments}`
                                    : null;

                            return (
                                <Link
                                    key={tx.id}
                                    href="/transactions"
                                    className="flex items-center justify-between gap-3 py-2.5 transition-colors first:pt-0 last:pb-0 hover:opacity-85"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <span
                                            className={cn(
                                                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                                                visual.iconWrapClass
                                            )}
                                        >
                                            <Icon className="h-4 w-4" />
                                        </span>
                                        <div className="min-w-0">
                                            <p className="truncate text-xs font-semibold text-foreground">
                                                {tx.description || "Transação"}
                                            </p>
                                            <p className="truncate text-xs text-muted-foreground">
                                                {relDay} ·{" "}
                                                {visual.fallbackLabel}
                                                {installmentLabel &&
                                                    ` · ${installmentLabel}`}
                                            </p>
                                        </div>
                                    </div>

                                    <MoneyValue
                                        cents={
                                            visual.positive
                                                ? tx.amountCents
                                                : -tx.amountCents
                                        }
                                        privacyMode={privacyMode}
                                        signed
                                        className={cn(
                                            "shrink-0 text-xs font-bold",
                                            visual.amountClass
                                        )}
                                    />
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}
