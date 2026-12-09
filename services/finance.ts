import { redirect } from "next/navigation";
import { backendFetch } from "@/services/backend";
import type {
    Account,
    CashFlowForecastReport,
    Category,
    CategoryComparisonReport,
    CategoryReport,
    CreditCard,
    MonthlyEvolutionReport,
    OnboardingStatus,
    PersonalBudget,
    PersonalGoal,
    PersonalRecurringTransaction,
    SafeToSpendReport,
    Tag,
    Transaction,
    TransactionType,
    UserProfile,
} from "@/lib/types";

export type TransactionsResponse = {
    items: Transaction[];
    skip: number;
    take: number;
    total: number;
};

export type MonthlyReportResponse = {
    period: {
        month: number;
        year: number;
    };
    transactionsCount: number;
    monthlyIncome: number;
    monthlyExpense: number;
    monthlyBalance: number;
    totalNetWorth: number;
};

async function safeGet<T>(path: string, fallback: T): Promise<T> {
    let unauthorized = false;
    try {
        const res = await backendFetch(path, { cache: "no-store" });
        if (res.status === 401) {
            unauthorized = true;
        } else if (res.ok) {
            return (await res.json()) as T;
        }
    } catch {
        return fallback;
    }

    if (unauthorized) {
        redirect("/auth?reason=expired");
    }

    return fallback;
}

export async function getCategories(includeArchived = false): Promise<Category[]> {
    return safeGet<Category[]>(`/Category?includeArchived=${includeArchived}`, []);
}

export async function getTags(): Promise<Tag[]> {
    return safeGet<Tag[]>("/Tags", []);
}

export async function getTransactions(take = 50): Promise<TransactionsResponse> {
    return safeGet<TransactionsResponse>(`/Transaction?take=${take}`, {
        items: [],
        skip: 0,
        take,
        total: 0,
    });
}

export async function GetReports(
    month?: number,
    year?: number
): Promise<MonthlyReportResponse> {
    const date = new Date();
    const m = month ?? date.getMonth() + 1;
    const y = year ?? date.getFullYear();

    return safeGet<MonthlyReportResponse>(`/Reports?month=${m}&year=${y}`, {
        period: { month: m, year: y },
        transactionsCount: 0,
        monthlyIncome: 0,
        monthlyExpense: 0,
        monthlyBalance: 0,
        totalNetWorth: 0,
    });
}

export async function getMonthlyEvolution(
    months = 6
): Promise<MonthlyEvolutionReport> {
    return safeGet<MonthlyEvolutionReport>(`/Reports/evolution?months=${months}`, {
        months,
        items: [],
    });
}

export async function getCategoryReport(
    month: number,
    year: number,
    type: TransactionType
): Promise<CategoryReport> {
    return safeGet<CategoryReport>(
        `/Reports/by-category?month=${month}&year=${year}&type=${type}`,
        { period: { month, year }, type: String(type), result: [] }
    );
}

export async function getCategoryComparison(
    month: number,
    year: number,
    type: TransactionType
): Promise<CategoryComparisonReport> {
    const prevDate = new Date(year, month - 2, 1);
    return safeGet<CategoryComparisonReport>(
        `/Reports/comparison?month=${month}&year=${year}&type=${type}`,
        {
            currentPeriod: { month, year },
            previousPeriod: {
                month: prevDate.getMonth() + 1,
                year: prevDate.getFullYear(),
            },
            type: String(type),
            currentTotalCents: 0,
            previousTotalCents: 0,
            differenceCents: 0,
            variationPercentage: null,
            items: [],
        }
    );
}

export async function getCashFlowForecast(
    days = 30,
    includeShared = true
): Promise<CashFlowForecastReport> {
    const today = new Date().toISOString();
    return safeGet<CashFlowForecastReport>(
        `/Reports/cash-flow-forecast?days=${days}&includeShared=${includeShared}`,
        {
            startDate: today,
            endDate: today,
            startingBalanceCents: 0,
            projectedIncomeCents: 0,
            projectedExpenseCents: 0,
            projectedEndingBalanceCents: 0,
            events: [],
        }
    );
}

export async function getCreditCards(includeArchived = false): Promise<CreditCard[]> {
    return safeGet<CreditCard[]>(
        `/CreditCards?includeArchived=${includeArchived}`,
        []
    );
}

export async function getBudgets(
    month?: number,
    year?: number
): Promise<PersonalBudget[]> {
    const now = new Date();
    const m = month ?? now.getMonth() + 1;
    const y = year ?? now.getFullYear();
    return safeGet<PersonalBudget[]>(`/Budgets?month=${m}&year=${y}`, []);
}

export async function getGoals(): Promise<PersonalGoal[]> {
    return safeGet<PersonalGoal[]>("/Goals", []);
}

export async function getRecurrings(
    activeOnly = false
): Promise<PersonalRecurringTransaction[]> {
    return safeGet<PersonalRecurringTransaction[]>(
        `/RecurringTransactions?activeOnly=${activeOnly}`,
        []
    );
}

export async function getCurrentUserProfile(): Promise<UserProfile | null> {
    return safeGet<UserProfile | null>("/User/me", null);
}

export async function getAccounts(includeArchived = false): Promise<Account[]> {
    return safeGet<Account[]>(`/Accounts?includeArchived=${includeArchived}`, []);
}

export async function getSafeToSpend(
    month?: number,
    year?: number
): Promise<SafeToSpendReport> {
    const now = new Date();
    const m = month ?? now.getMonth() + 1;
    const y = year ?? now.getFullYear();

    return safeGet<SafeToSpendReport>(
        `/Reports/safe-to-spend?month=${m}&year=${y}`,
        {
            period: { month: m, year: y },
            currentBalanceCents: 0,
            pendingRecurringIncomeCents: 0,
            pendingRecurringExpenseCents: 0,
            futureScheduledIncomeCents: 0,
            futureScheduledExpenseCents: 0,
            unpaidInvoicesDueThisMonthCents: 0,
            monthlyIncomeCents: 0,
            monthlyExpenseCents: 0,
            transactionsCountThisMonth: 0,
            safeToSpendMonthCents: 0,
            safeToSpendThisWeekCents: 0,
            safeToSpendPerDayCents: 0,
            daysRemainingInMonth: 1,
            totalBudgetLimitCents: 0,
            totalBudgetRemainingCents: 0,
            status: "Healthy",
        }
    );
}

export async function getOnboardingStatus(): Promise<OnboardingStatus> {
    return safeGet<OnboardingStatus>("/Onboarding/status", {
        hasAccounts: true,
        accountsCount: 0,
        hasCategories: true,
        categoriesCount: 0,
        hasTransactions: true,
        transactionsCount: 0,
        hasRecurrings: true,
        recurringsCount: 0,
        needsOnboarding: false,
        progressPercent: 0,
    });
}
