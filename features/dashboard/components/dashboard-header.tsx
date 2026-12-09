"use client";

import { useSyncExternalStore } from "react";
import {
    Calendar,
    ChevronLeft,
    ChevronRight,
    Eye,
    EyeOff,
    Loader2,
    RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatMonthYear } from "@/features/groups/lib/formatters";
import {
    formatLongDatePt,
    getFirstName,
    getGreetingByHour,
    type DashboardHeadlineInsight,
    type PeriodRelation,
} from "../lib/dashboard-metrics";

const emptySubscribe = () => () => {};

interface DashboardHeaderProps {
    userName?: string | null;
    month: number;
    year: number;
    periodRelation: PeriodRelation;
    insight: DashboardHeadlineInsight;
    privacyMode: boolean;
    loadingPeriod: boolean;
    onShiftMonth: (delta: number) => void;
    onResetCurrentMonth: () => void;
    onTogglePrivacy: () => void;
}

export function DashboardHeader({
    userName,
    month,
    year,
    periodRelation,
    insight,
    privacyMode,
    loadingPeriod,
    onShiftMonth,
    onResetCurrentMonth,
    onTogglePrivacy,
}: DashboardHeaderProps) {
    const isClient = useSyncExternalStore(
        emptySubscribe,
        () => true,
        () => false
    );

    const now = isClient ? new Date() : null;
    const greeting = now ? getGreetingByHour(now.getHours()) : "Olá";
    const dateText = now ? formatLongDatePt(now) : "";

    const firstName = getFirstName(userName);

    const highlightClass =
        insight.tone === "positive"
            ? "font-semibold text-emerald-600 dark:text-emerald-400"
            : insight.tone === "negative"
              ? "font-semibold text-rose-600 dark:text-rose-400"
              : insight.tone === "warning"
                ? "font-semibold text-amber-600 dark:text-amber-400"
                : "font-semibold text-foreground";

    return (
        <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-1">
                {dateText ? (
                    <p className="text-xs font-medium text-muted-foreground">
                        {dateText}
                    </p>
                ) : (
                    <p className="text-xs font-medium text-muted-foreground">
                        Resumo financeiro
                    </p>
                )}

                <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    {firstName ? `${greeting}, ${firstName}` : `${greeting}!`}
                </h1>

                <p className="text-sm text-muted-foreground">
                    {insight.text}
                    {insight.highlight && (
                        <>
                            {" "}
                            <span
                                className={cn(
                                    highlightClass,
                                    privacyMode && "blur-[5px] select-none"
                                )}
                            >
                                {insight.highlight}
                            </span>
                            .
                        </>
                    )}
                </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                {periodRelation !== "current" && (
                    <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={loadingPeriod}
                        onClick={onResetCurrentMonth}
                        className="h-9 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                    >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Mês atual
                    </Button>
                )}

                {/* Seletor de Competência */}
                <div className="inline-flex h-9 items-center rounded-lg border bg-card px-1 shadow-2xs">
                    <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label="Mês anterior"
                        disabled={loadingPeriod}
                        onClick={() => onShiftMonth(-1)}
                        className="h-7 w-7"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>

                    <span className="inline-flex min-w-[132px] items-center justify-center gap-1.5 px-2 text-xs font-semibold text-foreground">
                        {loadingPeriod ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
                        ) : (
                            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                        )}
                        {formatMonthYear(month, year)}
                    </span>

                    <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label="Próximo mês"
                        disabled={loadingPeriod}
                        onClick={() => onShiftMonth(1)}
                        className="h-7 w-7"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>

                {/* Modo Privacidade */}
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    aria-pressed={privacyMode}
                    onClick={onTogglePrivacy}
                    className="h-9 gap-1.5 bg-card text-xs shadow-2xs"
                >
                    {privacyMode ? (
                        <>
                            <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                            <span>Mostrar valores</span>
                        </>
                    ) : (
                        <>
                            <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />
                            <span className="hidden sm:inline">Ocultar valores</span>
                            <span className="sm:hidden">Ocultar</span>
                        </>
                    )}
                </Button>
            </div>
        </header>
    );
}
