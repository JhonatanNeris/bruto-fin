import {
    GoalStatus,
    type Account,
    type CashFlowForecastItem,
    type CategoryComparisonReport,
    type CreditCard,
    type MonthlyEvolutionItem,
    type PersonalBudget,
    type PersonalGoal,
    type RealCostReport,
    type SafeToSpendReport,
    type SharedOverview,
} from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

export const SHORT_MONTHS_PT = [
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
] as const;

export type PeriodRelation = "past" | "current" | "future";

export function getPeriodRelation(
    month: number,
    year: number,
    now: Date = new Date()
): PeriodRelation {
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    if (year < currentYear || (year === currentYear && month < currentMonth)) {
        return "past";
    }
    if (year > currentYear || (year === currentYear && month > currentMonth)) {
        return "future";
    }
    return "current";
}

export function getGreetingByHour(hour: number): string {
    if (hour < 12) return "Bom dia";
    if (hour < 18) return "Boa tarde";
    return "Boa noite";
}

export function getFirstName(fullName?: string | null): string | null {
    const trimmed = fullName?.trim();
    if (!trimmed) return null;
    const [first] = trimmed.split(/\s+/);
    return first || null;
}

export function formatLongDatePt(date: Date = new Date()): string {
    const formatted = date.toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "numeric",
        month: "long",
    });
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function calculateDeltaPercent(
    currentCents: number,
    previousCents: number
): number | null {
    if (previousCents <= 0) return null;
    const raw = ((currentCents - previousCents) / previousCents) * 100;
    return Math.round(raw * 10) / 10;
}

export function formatSignedPercent(value: number): string {
    const absFormatted = Math.abs(value).toLocaleString("pt-BR", {
        minimumFractionDigits: Math.abs(value) % 1 === 0 ? 0 : 1,
        maximumFractionDigits: 1,
    });
    if (value > 0) return `+${absFormatted}%`;
    if (value < 0) return `−${absFormatted}%`;
    return "0%";
}

export type SavingsHealth = {
    ratePercent: number | null;
    label: string;
    tone: "positive" | "warning" | "negative" | "neutral";
};

export function calculateSavingsHealth(
    incomeCents: number,
    expenseCents: number
): SavingsHealth {
    if (incomeCents <= 0) {
        if (expenseCents > 0) {
            return {
                ratePercent: null,
                label: "Sem receitas no mês",
                tone: "warning",
            };
        }
        return {
            ratePercent: null,
            label: "Sem movimentação",
            tone: "neutral",
        };
    }

    const saved = incomeCents - expenseCents;
    const rate = Math.round((saved / incomeCents) * 1000) / 10;

    if (rate >= 25) {
        return { ratePercent: rate, label: "Excelente", tone: "positive" };
    }
    if (rate >= 10) {
        return { ratePercent: rate, label: "Saudável", tone: "positive" };
    }
    if (rate >= 0) {
        return { ratePercent: rate, label: "Apertado", tone: "warning" };
    }
    return { ratePercent: rate, label: "No vermelho", tone: "negative" };
}

export type DashboardHeadlineInsight = {
    text: string;
    highlight?: string;
    tone: "positive" | "warning" | "negative" | "neutral";
};

export function buildHeadlineInsight(params: {
    incomeCents: number;
    effectiveExpenseCents: number;
    savings: SavingsHealth;
    safeToSpend: SafeToSpendReport;
    periodRelation: PeriodRelation;
    monthLabel: string;
}): DashboardHeadlineInsight {
    const {
        incomeCents,
        effectiveExpenseCents,
        savings,
        safeToSpend,
        periodRelation,
        monthLabel,
    } = params;

    if (incomeCents === 0 && effectiveExpenseCents === 0) {
        return {
            text: `Nenhum lançamento registrado em ${monthLabel.toLowerCase()} ainda.`,
            tone: "neutral",
        };
    }

    if (periodRelation === "past") {
        if (savings.ratePercent !== null && savings.ratePercent >= 0) {
            return {
                text: `Em ${monthLabel.toLowerCase()} você fechou no azul e poupou`,
                highlight: `${savings.ratePercent.toLocaleString("pt-BR", {
                    maximumFractionDigits: 1,
                })}% da renda`,
                tone: "positive",
            };
        }
        return {
            text: `Em ${monthLabel.toLowerCase()} suas despesas superaram as receitas em`,
            highlight: formatCurrency(Math.abs(incomeCents - effectiveExpenseCents)),
            tone: "negative",
        };
    }

    if (safeToSpend.status === "Deficit") {
        return {
            text: "Atenção: contas previstas e faturas superam seu caixa disponível hoje.",
            tone: "negative",
        };
    }

    if (savings.ratePercent !== null && savings.ratePercent >= 20) {
        return {
            text: "Ritmo excelente — você está economizando",
            highlight: `${savings.ratePercent.toLocaleString("pt-BR", {
                maximumFractionDigits: 1,
            })}% da renda`,
            tone: "positive",
        };
    }

    if (savings.ratePercent !== null && savings.ratePercent >= 0) {
        return {
            text: "Você está fechando no azul com",
            highlight: `${savings.ratePercent.toLocaleString("pt-BR", {
                maximumFractionDigits: 1,
            })}% de folga na renda`,
            tone: savings.tone,
        };
    }

    return {
        text: "Suas despesas do mês já superam as entradas registradas até aqui.",
        tone: "warning",
    };
}

export type MonthPace = {
    elapsedPercent: number;
    spentPercent: number;
    label: string;
    basis: "budget" | "income" | "none";
    isOverPace: boolean;
};

export function calculateMonthPace(params: {
    month: number;
    year: number;
    safeToSpend: SafeToSpendReport;
    effectiveExpenseCents: number;
    incomeCents: number;
    now?: Date;
}): MonthPace {
    const {
        month,
        year,
        safeToSpend,
        effectiveExpenseCents,
        incomeCents,
        now = new Date(),
    } = params;

    const relation = getPeriodRelation(month, year, now);
    const totalDaysInMonth = new Date(year, month, 0).getDate();

    const elapsedPercent =
        relation === "past"
            ? 100
            : relation === "future"
              ? 0
              : Math.min(
                    100,
                    Math.max(1, Math.round((now.getDate() / totalDaysInMonth) * 100))
                );

    if (safeToSpend.totalBudgetLimitCents > 0) {
        const budgetSpent = Math.max(
            0,
            safeToSpend.totalBudgetLimitCents - safeToSpend.totalBudgetRemainingCents
        );
        const spentPercent = Math.round(
            (budgetSpent / safeToSpend.totalBudgetLimitCents) * 100
        );
        return {
            elapsedPercent,
            spentPercent,
            label: `${elapsedPercent}% do mês · ${spentPercent}% dos orçamentos usados`,
            basis: "budget",
            isOverPace: spentPercent > elapsedPercent + 10 || spentPercent >= 95,
        };
    }

    if (incomeCents > 0) {
        const spentPercent = Math.round((effectiveExpenseCents / incomeCents) * 100);
        return {
            elapsedPercent,
            spentPercent,
            label: `${elapsedPercent}% do mês · ${spentPercent}% da renda comprometida`,
            basis: "income",
            isOverPace: spentPercent > elapsedPercent + 15 || spentPercent >= 90,
        };
    }

    return {
        elapsedPercent,
        spentPercent: 0,
        label:
            relation === "past"
                ? "Mês encerrado"
                : relation === "future"
                  ? "Competência futura"
                  : `${elapsedPercent}% do mês decorrido`,
        basis: "none",
        isOverPace: false,
    };
}

export function findPreviousMonthFromEvolution(
    evolution: MonthlyEvolutionItem[],
    month: number,
    year: number
): MonthlyEvolutionItem | null {
    const prevDate = new Date(year, month - 2, 1);
    const prevMonth = prevDate.getMonth() + 1;
    const prevYear = prevDate.getFullYear();

    return (
        evolution.find(
            (item) => item.month === prevMonth && item.year === prevYear
        ) ?? null
    );
}

export function shouldShowSharedContext(
    sharedOverview: SharedOverview | null,
    realCost: RealCostReport | null
): boolean {
    if (sharedOverview) {
        if (
            sharedOverview.activeGroupsCount > 0 ||
            sharedOverview.pendingActionsCount > 0 ||
            sharedOverview.totalReceivableDueCents > 0 ||
            sharedOverview.totalPayableDueCents > 0
        ) {
            return true;
        }
    }

    if (realCost) {
        if (
            realCost.myShareOfSharedExpensesCents > 0 ||
            realCost.paidForOthersInPeriodCents > 0
        ) {
            return true;
        }
    }

    return false;
}

export type RealCostBreakdown = {
    personalCents: number;
    myQuotaCents: number;
    paidForOthersCents: number;
    totalOutflowBaseCents: number;
    personalPct: number;
    myQuotaPct: number;
    paidForOthersPct: number;
    distortionDeltaCents: number;
};

export function calculateRealCostBreakdown(
    realCost: RealCostReport | null
): RealCostBreakdown {
    const personalCents = Math.max(0, realCost?.personalNonSharedExpenseCents ?? 0);
    const myQuotaCents = Math.max(0, realCost?.myShareOfSharedExpensesCents ?? 0);
    const paidForOthersCents = Math.max(
        0,
        realCost?.paidForOthersInPeriodCents ?? 0
    );
    const totalOutflowBaseCents =
        personalCents + myQuotaCents + paidForOthersCents;

    if (totalOutflowBaseCents <= 0) {
        return {
            personalCents,
            myQuotaCents,
            paidForOthersCents,
            totalOutflowBaseCents: 0,
            personalPct: 0,
            myQuotaPct: 0,
            paidForOthersPct: 0,
            distortionDeltaCents: 0,
        };
    }

    const personalPct = Math.round((personalCents / totalOutflowBaseCents) * 100);
    const myQuotaPct = Math.round((myQuotaCents / totalOutflowBaseCents) * 100);
    const paidForOthersPct = Math.max(0, 100 - personalPct - myQuotaPct);

    const rawOutflow = realCost?.personalCashFlowExpenseCents ?? 0;
    const realTotal = realCost?.realTotalCostCents ?? 0;

    return {
        personalCents,
        myQuotaCents,
        paidForOthersCents,
        totalOutflowBaseCents,
        personalPct,
        myQuotaPct,
        paidForOthersPct,
        distortionDeltaCents: rawOutflow - realTotal,
    };
}

export type SpendingCategoryRow = {
    key: string;
    categoryId: number | null;
    categoryName: string;
    categoryColor: string | null;
    spentCents: number;
    limitCents: number | null;
    shareOfTotalPct: number;
    budgetUsagePct: number | null;
    alertLevel: "Ok" | "Warning" | "Exceeded" | "None";
    variationPercentage: number | null;
};

export function mergeSpendingAndBudgets(
    comparison: CategoryComparisonReport | null,
    budgets: PersonalBudget[],
    maxItems = 5
): SpendingCategoryRow[] {
    const budgetByCategory = new Map<number, PersonalBudget>();
    for (const budget of budgets) {
        budgetByCategory.set(budget.categoryId, budget);
    }

    const totalSpent = comparison?.currentTotalCents ?? 0;
    const rows: SpendingCategoryRow[] = [];
    const seenCategoryIds = new Set<number>();

    const compItems = (comparison?.items ?? []).filter(
        (item) => item.currentTotalCents > 0
    );

    for (const item of compItems) {
        const budget =
            item.categoryId !== null
                ? budgetByCategory.get(item.categoryId) ?? null
                : null;
        if (item.categoryId !== null) {
            seenCategoryIds.add(item.categoryId);
        }

        const spentCents = budget ? budget.spentCents : item.currentTotalCents;
        const shareOfTotalPct =
            totalSpent > 0 ? Math.round((item.currentTotalCents / totalSpent) * 100) : 0;

        rows.push({
            key: `cat-${item.categoryId ?? "none"}-${item.categoryName}`,
            categoryId: item.categoryId,
            categoryName: item.categoryName,
            categoryColor: budget?.categoryColor ?? null,
            spentCents,
            limitCents: budget?.limitCents ?? null,
            shareOfTotalPct,
            budgetUsagePct: budget ? Math.round(budget.usagePercentage) : null,
            alertLevel: budget
                ? (budget.alertLevel as "Ok" | "Warning" | "Exceeded")
                : "None",
            variationPercentage: item.variationPercentage,
        });
    }

    // Inclui orçamentos configurados mesmo quando ainda têm R$ 0 gastos
    for (const budget of budgets) {
        if (seenCategoryIds.has(budget.categoryId)) continue;
        rows.push({
            key: `budget-${budget.categoryId}`,
            categoryId: budget.categoryId,
            categoryName: budget.categoryName,
            categoryColor: budget.categoryColor,
            spentCents: budget.spentCents,
            limitCents: budget.limitCents,
            shareOfTotalPct:
                totalSpent > 0 ? Math.round((budget.spentCents / totalSpent) * 100) : 0,
            budgetUsagePct: Math.round(budget.usagePercentage),
            alertLevel: budget.alertLevel as "Ok" | "Warning" | "Exceeded",
            variationPercentage: null,
        });
    }

    // Prioriza estourados / em alerta ou maiores gastos
    const severityScore = (level: SpendingCategoryRow["alertLevel"]) => {
        if (level === "Exceeded") return 3;
        if (level === "Warning") return 2;
        if (level === "Ok") return 1;
        return 0;
    };

    rows.sort((a, b) => {
        const sevDiff = severityScore(b.alertLevel) - severityScore(a.alertLevel);
        if (sevDiff !== 0 && (a.alertLevel === "Exceeded" || b.alertLevel === "Exceeded")) {
            return sevDiff;
        }
        return b.spentCents - a.spentCents;
    });

    return rows.slice(0, maxItems);
}

export type CreditCardsSummary = {
    activeCount: number;
    totalLimitCents: number;
    totalUsedCents: number;
    utilizationPercent: number;
};

export function summarizeCreditCards(cards: CreditCard[]): CreditCardsSummary {
    const active = cards.filter((c) => c.isActive);
    const totalLimitCents = active.reduce((acc, c) => acc + Math.max(0, c.limitCents), 0);
    const totalUsedCents = active.reduce(
        (acc, c) => acc + Math.max(0, c.usedLimitCents),
        0
    );
    const utilizationPercent =
        totalLimitCents > 0
            ? Math.min(100, Math.round((totalUsedCents / totalLimitCents) * 100))
            : 0;

    return {
        activeCount: active.length,
        totalLimitCents,
        totalUsedCents,
        utilizationPercent,
    };
}

export function selectTopActiveAccounts(
    accounts: Account[],
    limit = 3
): { top: Account[]; activeCount: number; totalBalanceCents: number } {
    const active = accounts.filter((a) => a.isActive);
    const totalBalanceCents = active.reduce(
        (acc, a) => acc + a.currentBalanceCents,
        0
    );
    const sorted = [...active].sort(
        (a, b) => Math.abs(b.currentBalanceCents) - Math.abs(a.currentBalanceCents)
    );
    return {
        top: sorted.slice(0, limit),
        activeCount: active.length,
        totalBalanceCents,
    };
}

export function selectActiveGoals(
    goals: PersonalGoal[],
    limit = 3
): PersonalGoal[] {
    return goals
        .filter((g) => g.status === GoalStatus.InProgress)
        .sort((a, b) => b.progressPercentage - a.progressPercentage)
        .slice(0, limit);
}

export function formatRelativeDayLabel(
    dateIso: string | Date,
    now: Date = new Date()
): string {
    const target = typeof dateIso === "string" ? new Date(dateIso) : dateIso;
    if (Number.isNaN(target.getTime())) return "—";

    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfTarget = new Date(
        target.getFullYear(),
        target.getMonth(),
        target.getDate()
    );
    const diffDays = Math.round(
        (startOfTarget.getTime() - startOfToday.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays === 0) return "Hoje";
    if (diffDays === 1) return "Amanhã";
    if (diffDays === -1) return "Ontem";
    if (diffDays > 1 && diffDays <= 7) return `Em ${diffDays} dias`;

    return target.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short",
    });
}

export function selectUpcomingEvents(
    events: CashFlowForecastItem[],
    limit = 4
): CashFlowForecastItem[] {
    return events.slice(0, limit);
}
