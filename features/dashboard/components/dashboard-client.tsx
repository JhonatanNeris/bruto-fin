"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { OnboardingWizard } from "@/features/onboarding/components/onboarding-wizard";
import { apiRequest } from "@/features/groups/lib/api-client";
import { formatMonthYear } from "@/features/groups/lib/formatters";
import {
    TransactionType,
    type Account,
    type CashFlowForecastReport,
    type CategoryComparisonReport,
    type CreditCard,
    type MonthlyEvolutionReport,
    type OnboardingStatus,
    type PersonalBudget,
    type PersonalGoal,
    type RealCostReport,
    type SafeToSpendReport,
    type SharedOverview,
    type UserProfile,
} from "@/lib/types";
import type {
    MonthlyReportResponse,
    TransactionsResponse,
} from "@/services/finance";
import {
    buildHeadlineInsight,
    calculateMonthPace,
    calculateSavingsHealth,
    findPreviousMonthFromEvolution,
    getPeriodRelation,
    shouldShowSharedContext,
} from "../lib/dashboard-metrics";
import { ActionableRadarRow } from "./actionable-radar-row";
import { DashboardHeader } from "./dashboard-header";
import { EvolutionChartCard } from "./evolution-chart-card";
import { HeroBento } from "./hero-bento";
import { MonthlyKpiStrip } from "./monthly-kpi-strip";
import { SharedRealCostStrip } from "./shared-real-cost-strip";
import { SpendingCategoriesCard } from "./spending-categories-card";

const PRIVACY_STORAGE_KEY = "bruto:privacy-mode";

export interface DashboardClientProps {
    initialMonth: number;
    initialYear: number;
    initialReport: MonthlyReportResponse;
    initialSafeToSpend: SafeToSpendReport;
    initialEvolution: MonthlyEvolutionReport;
    initialComparison: CategoryComparisonReport;
    initialBudgets: PersonalBudget[];
    initialForecast: CashFlowForecastReport;
    initialSharedOverview: SharedOverview | null;
    initialRealCost: RealCostReport | null;
    initialAccounts: Account[];
    initialCreditCards: CreditCard[];
    initialGoals: PersonalGoal[];
    initialTransactions: TransactionsResponse;
    initialOnboardingStatus: OnboardingStatus;
    userProfile: UserProfile | null;
}

export function DashboardClient({
    initialMonth,
    initialYear,
    initialReport,
    initialSafeToSpend,
    initialEvolution,
    initialComparison,
    initialBudgets,
    initialForecast,
    initialSharedOverview,
    initialRealCost,
    initialAccounts,
    initialCreditCards,
    initialGoals,
    initialTransactions,
    initialOnboardingStatus,
    userProfile,
}: DashboardClientProps) {
    const [month, setMonth] = useState(initialMonth);
    const [year, setYear] = useState(initialYear);
    const [loadingPeriod, setLoadingPeriod] = useState(false);

    const [report, setReport] = useState(initialReport);
    const [safeToSpend, setSafeToSpend] = useState(initialSafeToSpend);
    const [evolution, setEvolution] = useState(initialEvolution);
    const [monthsWindow, setMonthsWindow] = useState<6 | 12>(6);
    const [loadingWindow, setLoadingWindow] = useState(false);
    const [comparison, setComparison] = useState(initialComparison);
    const [budgets, setBudgets] = useState(initialBudgets);
    const [realCost, setRealCost] = useState(initialRealCost);

    const [privacyMode, setPrivacyMode] = useState(false);
    const [showRawExpenses, setShowRawExpenses] = useState(false);

    // Mantém mês/ano sincronizados para listeners externos
    const periodRef = useRef({ month, year });
    useEffect(() => {
        periodRef.current = { month, year };
    }, [month, year]);

    // Restaura preferência do Modo Privacidade sem causar mismatch no SSR
    useEffect(() => {
        if (typeof window === "undefined") return;
        const stored = window.localStorage.getItem(PRIVACY_STORAGE_KEY);
        if (stored === "1") {
            setPrivacyMode(true);
        }
    }, []);

    // Sincroniza quando o Server Component re-renderiza (ex.: após router.refresh())
    useEffect(() => {
        if (month === initialMonth && year === initialYear) {
            setReport(initialReport);
            setSafeToSpend(initialSafeToSpend);
            setComparison(initialComparison);
            setBudgets(initialBudgets);
            setRealCost(initialRealCost);
        }
        if (monthsWindow === 6) {
            setEvolution(initialEvolution);
        }
    }, [
        initialMonth,
        initialYear,
        initialReport,
        initialSafeToSpend,
        initialEvolution,
        initialComparison,
        initialBudgets,
        initialRealCost,
        month,
        year,
        monthsWindow,
    ]);

    const togglePrivacy = () => {
        setPrivacyMode((prev) => {
            const next = !prev;
            if (typeof window !== "undefined") {
                window.localStorage.setItem(
                    PRIVACY_STORAGE_KEY,
                    next ? "1" : "0"
                );
            }
            return next;
        });
    };

    const loadPeriod = useCallback(async (targetMonth: number, targetYear: number) => {
        try {
            setLoadingPeriod(true);
            const [nextReport, nextSafe, nextComparison, nextBudgets, nextRealCost] =
                await Promise.all([
                    apiRequest<MonthlyReportResponse>(
                        `/api/reports?month=${targetMonth}&year=${targetYear}`
                    ),
                    apiRequest<SafeToSpendReport>(
                        `/api/reports/safe-to-spend?month=${targetMonth}&year=${targetYear}`
                    ),
                    apiRequest<CategoryComparisonReport>(
                        `/api/reports/comparison?month=${targetMonth}&year=${targetYear}&type=${TransactionType.Expense}`
                    ),
                    apiRequest<PersonalBudget[]>(
                        `/api/budgets?month=${targetMonth}&year=${targetYear}`
                    ),
                    apiRequest<RealCostReport>(
                        `/api/reports/real-cost?month=${targetMonth}&year=${targetYear}`
                    ).catch(() => null),
                ]);

            setMonth(targetMonth);
            setYear(targetYear);
            setReport(nextReport);
            setSafeToSpend(nextSafe);
            setComparison(nextComparison);
            setBudgets(nextBudgets);
            setRealCost(nextRealCost);
        } catch (err) {
            toast.error(
                err instanceof Error
                    ? err.message
                    : "Não foi possível carregar os dados desta competência."
            );
        } finally {
            setLoadingPeriod(false);
        }
    }, []);

    // Se o usuário lançar algo no QuickAdd enquanto olha outro mês, atualiza também
    useEffect(() => {
        const handleUpdated = () => {
            const current = periodRef.current;
            if (
                current.month !== initialMonth ||
                current.year !== initialYear
            ) {
                void loadPeriod(current.month, current.year);
            }
        };
        window.addEventListener("bruto:finance-updated", handleUpdated);
        return () =>
            window.removeEventListener("bruto:finance-updated", handleUpdated);
    }, [initialMonth, initialYear, loadPeriod]);

    const handleShiftMonth = (delta: number) => {
        const nextDate = new Date(year, month - 1 + delta, 1);
        void loadPeriod(nextDate.getMonth() + 1, nextDate.getFullYear());
    };

    const handleResetCurrentMonth = () => {
        void loadPeriod(initialMonth, initialYear);
    };

    const handleChangeWindow = async (nextWindow: 6 | 12) => {
        if (nextWindow === monthsWindow) return;
        setMonthsWindow(nextWindow);
        try {
            setLoadingWindow(true);
            const nextEvolution = await apiRequest<MonthlyEvolutionReport>(
                `/api/reports/evolution?months=${nextWindow}`
            );
            setEvolution(nextEvolution);
        } catch (err) {
            toast.error(
                err instanceof Error
                    ? err.message
                    : "Erro ao atualizar evolução mensal."
            );
        } finally {
            setLoadingWindow(false);
        }
    };

    // Cálculos derivados coerentes em toda a tela
    const incomeCents = report?.monthlyIncome ?? 0;
    const rawExpenseCents = report?.monthlyExpense ?? 0;
    const hasSharedContext = shouldShowSharedContext(
        initialSharedOverview,
        realCost
    );
    const useRealCost =
        hasSharedContext && !showRawExpenses && realCost !== null;
    const effectiveExpenseCents = useRealCost
        ? realCost.realTotalCostCents
        : rawExpenseCents;

    const periodRelation = getPeriodRelation(month, year);
    const monthLabel = formatMonthYear(month, year);
    const savings = calculateSavingsHealth(incomeCents, effectiveExpenseCents);
    const insight = buildHeadlineInsight({
        incomeCents,
        effectiveExpenseCents,
        savings,
        safeToSpend,
        periodRelation,
        monthLabel,
    });
    const pace = calculateMonthPace({
        month,
        year,
        safeToSpend,
        effectiveExpenseCents,
        incomeCents,
    });

    const previousMonthEvolution = findPreviousMonthFromEvolution(
        evolution.items ?? [],
        month,
        year
    );

    const monthBalanceDeltaCents =
        incomeCents > 0 || effectiveExpenseCents > 0
            ? incomeCents - effectiveExpenseCents
            : null;

    return (
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-4 md:p-6 lg:gap-7">
            {/* Camada 0: Saudação Editorial + Seletor de Mês + Modo Privacidade */}
            <DashboardHeader
                userName={userProfile?.name}
                month={month}
                year={year}
                periodRelation={periodRelation}
                insight={insight}
                privacyMode={privacyMode}
                loadingPeriod={loadingPeriod}
                onShiftMonth={handleShiftMonth}
                onResetCurrentMonth={handleResetCurrentMonth}
                onTogglePrivacy={togglePrivacy}
            />

            {/* Onboarding guiado (aparece somente para novos usuários) */}
            <OnboardingWizard
                status={initialOnboardingStatus}
                userId={userProfile?.id}
                userName={userProfile?.name}
            />

            {/* Camada 1: Hero Bento (1 Número Protagonista + Patrimônio em Contas) */}
            {!initialOnboardingStatus.needsOnboarding && (
                <HeroBento
                    safeToSpend={safeToSpend}
                    netWorthCents={report?.totalNetWorth ?? 0}
                    accounts={initialAccounts}
                    savings={savings}
                    pace={pace}
                    periodRelation={periodRelation}
                    monthBalanceDeltaCents={monthBalanceDeltaCents}
                    privacyMode={privacyMode}
                />
            )}

            {/* Camada 2: 4 KPIs Semânticos do Mês */}
            <MonthlyKpiStrip
                incomeCents={incomeCents}
                rawExpenseCents={rawExpenseCents}
                previousIncomeCents={previousMonthEvolution?.incomeCents ?? null}
                previousExpenseCents={
                    previousMonthEvolution?.expenseCents ?? null
                }
                realCost={realCost}
                hasSharedContext={hasSharedContext}
                showRawExpenses={showRawExpenses}
                onToggleExpenseMode={() => setShowRawExpenses((prev) => !prev)}
                creditCards={initialCreditCards}
                unpaidInvoicesDueCents={
                    safeToSpend.unpaidInvoicesDueThisMonthCents
                }
                privacyMode={privacyMode}
            />

            {/* Faixa Adaptativa: Contas Compartilhadas & Custo Real (só aparece se houver grupos/despesas divididas) */}
            {hasSharedContext && (
                <SharedRealCostStrip
                    sharedOverview={initialSharedOverview}
                    realCost={realCost}
                    privacyMode={privacyMode}
                />
            )}

            {/* Camada 3: Evolução Financeira Interativa + Onde foi seu dinheiro & Orçamentos */}
            <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="lg:col-span-7">
                    <EvolutionChartCard
                        data={evolution.items ?? []}
                        selectedMonth={month}
                        selectedYear={year}
                        monthsWindow={monthsWindow}
                        loadingWindow={loadingWindow}
                        onChangeWindow={handleChangeWindow}
                        privacyMode={privacyMode}
                    />
                </div>
                <div className="lg:col-span-5">
                    <SpendingCategoriesCard
                        comparison={comparison}
                        budgets={budgets}
                        privacyMode={privacyMode}
                    />
                </div>
            </section>

            {/* Camada 4: Radar Acionável (Próximos 14 dias + Suas Metas + Últimos Lançamentos) */}
            <ActionableRadarRow
                forecast={initialForecast}
                goals={initialGoals}
                recentTransactions={initialTransactions.items ?? []}
                totalTransactionsCount={initialTransactions.total ?? 0}
                privacyMode={privacyMode}
            />
        </div>
    );
}
