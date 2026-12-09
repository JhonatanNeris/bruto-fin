export type MonthlyEvolutionItem = {
    month: number;
    year: number;
    incomeCents: number;
    expenseCents: number;
    balanceCents: number;
};

export type MonthlyEvolutionReport = {
    months: number;
    items: MonthlyEvolutionItem[];
};

export type CategoryReportItem = {
    categoryId: number | null;
    categoryName: string;
    totalCents: number;
    count: number;
};

export type CategoryReport = {
    period: { month: number; year: number };
    type: string;
    result: CategoryReportItem[];
};

export type CategoryComparisonItem = {
    categoryId: number | null;
    categoryName: string;
    currentTotalCents: number;
    previousTotalCents: number;
    differenceCents: number;
    variationPercentage: number | null;
};

export type CategoryComparisonReport = {
    currentPeriod: { month: number; year: number };
    previousPeriod: { month: number; year: number };
    type: string;
    currentTotalCents: number;
    previousTotalCents: number;
    differenceCents: number;
    variationPercentage: number | null;
    items: CategoryComparisonItem[];
};

export type CashFlowForecastItem = {
    date: string;
    source: string;
    description: string;
    type: string;
    amountCents: number;
    projectedBalanceAfterCents: number;
};

export type CashFlowForecastReport = {
    startDate: string;
    endDate: string;
    startingBalanceCents: number;
    projectedIncomeCents: number;
    projectedExpenseCents: number;
    projectedEndingBalanceCents: number;
    events: CashFlowForecastItem[];
};

export type RealCostReport = {
    period: { month: number; year: number };
    monthlyIncomeCents: number;
    personalCashFlowExpenseCents: number;
    personalNonSharedExpenseCents: number;
    myShareOfSharedExpensesCents: number;
    paidForOthersInPeriodCents: number;
    realTotalCostCents: number;
    realMonthlyBalanceCents: number;
    settlementsReceivedCents: number;
    settlementsPaidCents: number;
};

export type SharedOverview = {
    activeGroupsCount: number;
    totalReceivableDueCents: number;
    totalPayableDueCents: number;
    netDueBalanceCents: number;
    netFutureBalanceCents: number;
    pendingActionsCount: number;
};

export type SafeToSpendStatus = "Healthy" | "Tight" | "Deficit";

export type SafeToSpendReport = {
    period: { month: number; year: number };
    currentBalanceCents: number;
    pendingRecurringIncomeCents: number;
    pendingRecurringExpenseCents: number;
    futureScheduledIncomeCents: number;
    futureScheduledExpenseCents: number;
    unpaidInvoicesDueThisMonthCents: number;
    monthlyIncomeCents: number;
    monthlyExpenseCents: number;
    transactionsCountThisMonth: number;
    safeToSpendMonthCents: number;
    safeToSpendThisWeekCents: number;
    safeToSpendPerDayCents: number;
    daysRemainingInMonth: number;
    totalBudgetLimitCents: number;
    totalBudgetRemainingCents: number;
    status: SafeToSpendStatus | string;
};
