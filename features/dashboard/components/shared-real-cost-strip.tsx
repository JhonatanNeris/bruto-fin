"use client";

import Link from "next/link";
import { ArrowRight, Scale, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { RealCostReport, SharedOverview } from "@/lib/types";
import { cn } from "@/lib/utils";
import { calculateRealCostBreakdown } from "../lib/dashboard-metrics";
import { MoneyValue } from "./money-value";

interface SharedRealCostStripProps {
    sharedOverview: SharedOverview | null;
    realCost: RealCostReport | null;
    privacyMode: boolean;
}

export function SharedRealCostStrip({
    sharedOverview,
    realCost,
    privacyMode,
}: SharedRealCostStripProps) {
    const breakdown = calculateRealCostBreakdown(realCost);
    const pendingCount = sharedOverview?.pendingActionsCount ?? 0;
    const netDueCents = sharedOverview?.netDueBalanceCents ?? 0;
    const receivableDueCents = sharedOverview?.totalReceivableDueCents ?? 0;
    const payableDueCents = sharedOverview?.totalPayableDueCents ?? 0;
    const activeGroupsCount = sharedOverview?.activeGroupsCount ?? 0;

    return (
        <section className="rounded-2xl border bg-card p-5 shadow-2xs">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                {/* Esquerda: Narrativa + Barra empilhada do Custo Real */}
                <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                            <Users className="h-4 w-4" />
                        </span>
                        <h3 className="font-headline text-sm font-bold text-foreground">
                            Contas Compartilhadas &amp; Custo Real
                        </h3>
                        {activeGroupsCount > 0 && (
                            <Badge
                                variant="secondary"
                                className="text-xs font-medium"
                            >
                                {activeGroupsCount}{" "}
                                {activeGroupsCount === 1
                                    ? "grupo ativo"
                                    : "grupos ativos"}
                            </Badge>
                        )}
                        {pendingCount > 0 && (
                            <Badge variant="destructive" className="text-xs">
                                {pendingCount}{" "}
                                {pendingCount === 1
                                    ? "pendência"
                                    : "pendências"}
                            </Badge>
                        )}
                    </div>

                    {breakdown.totalOutflowBaseCents > 0 ? (
                        <div className="space-y-2.5">
                            <p className="text-xs text-muted-foreground">
                                Sua parcela real nas compartilhadas este mês é{" "}
                                <MoneyValue
                                    cents={breakdown.myQuotaCents}
                                    privacyMode={privacyMode}
                                    className="font-semibold text-foreground"
                                />
                                {breakdown.paidForOthersCents > 0 && (
                                    <>
                                        {" "}
                                        — você adiantou{" "}
                                        <MoneyValue
                                            cents={breakdown.paidForOthersCents}
                                            privacyMode={privacyMode}
                                            className="font-semibold text-emerald-600 dark:text-emerald-400"
                                        />{" "}
                                        pelo grupo.
                                    </>
                                )}
                            </p>

                            {/* Barra Empilhada de Composição */}
                            <div className="max-w-2xl space-y-2">
                                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                                    {breakdown.personalPct > 0 && (
                                        <div
                                            style={{
                                                width: `${breakdown.personalPct}%`,
                                            }}
                                            className="bg-zinc-700 transition-all duration-500 dark:bg-zinc-300"
                                            title="Gastos pessoais"
                                        />
                                    )}
                                    {breakdown.myQuotaPct > 0 && (
                                        <div
                                            style={{
                                                width: `${breakdown.myQuotaPct}%`,
                                            }}
                                            className="bg-emerald-500 transition-all duration-500"
                                            title="Sua cota nas compartilhadas"
                                        />
                                    )}
                                    {breakdown.paidForOthersPct > 0 && (
                                        <div
                                            style={{
                                                width: `${breakdown.paidForOthersPct}%`,
                                            }}
                                            className="bg-emerald-500/30 transition-all duration-500"
                                            title="Adiantado para o grupo (a receber)"
                                        />
                                    )}
                                </div>

                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="h-2 w-2 rounded-full bg-zinc-700 dark:bg-zinc-300" />
                                        Pessoal{" "}
                                        <MoneyValue
                                            cents={breakdown.personalCents}
                                            privacyMode={privacyMode}
                                            className="font-medium text-foreground"
                                        />
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                        Sua cota{" "}
                                        <MoneyValue
                                            cents={breakdown.myQuotaCents}
                                            privacyMode={privacyMode}
                                            className="font-medium text-foreground"
                                        />
                                    </span>
                                    {breakdown.paidForOthersCents > 0 && (
                                        <span className="inline-flex items-center gap-1.5">
                                            <span className="h-2 w-2 rounded-full bg-emerald-500/35" />
                                            Pago p/ grupo{" "}
                                            <MoneyValue
                                                cents={
                                                    breakdown.paidForOthersCents
                                                }
                                                privacyMode={privacyMode}
                                                signed
                                                className="font-medium text-emerald-600 dark:text-emerald-400"
                                            />
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Scale className="h-3.5 w-3.5 shrink-0" />
                            Seus saldos acumulados nos grupos de casal e família
                            estão prontos para acerto em 1 clique.
                        </p>
                    )}
                </div>

                {/* Direita: Resumo de Acertos + Ação */}
                <div className="flex flex-wrap items-center gap-3 border-t pt-4 lg:shrink-0 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
                    <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-3">
                        <div className="rounded-xl border bg-muted/35 px-3.5 py-2">
                            <p className="text-xs text-muted-foreground">
                                A receber
                            </p>
                            <MoneyValue
                                cents={receivableDueCents}
                                privacyMode={privacyMode}
                                className="mt-0.5 block text-sm font-bold text-emerald-600 dark:text-emerald-400"
                            />
                        </div>
                        <div className="rounded-xl border bg-muted/35 px-3.5 py-2">
                            <p className="text-xs text-muted-foreground">
                                A pagar
                            </p>
                            <MoneyValue
                                cents={payableDueCents}
                                privacyMode={privacyMode}
                                className={cn(
                                    "mt-0.5 block text-sm font-bold",
                                    payableDueCents > 0
                                        ? "text-rose-600 dark:text-rose-400"
                                        : "text-foreground"
                                )}
                            />
                        </div>
                    </div>

                    <Button
                        asChild
                        size="sm"
                        variant={
                            pendingCount > 0 || netDueCents !== 0
                                ? "default"
                                : "outline"
                        }
                        className="h-9"
                    >
                        <Link href="/groups">
                            {pendingCount > 0
                                ? "Resolver pendências"
                                : "Abrir grupos"}
                            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                        </Link>
                    </Button>
                </div>
            </div>
        </section>
    );
}
