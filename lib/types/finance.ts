import type { GoalStatus, RecurrenceFrequency } from "./common";

export enum TransactionType {
    Expense = 0, // Saída / Gasto
    Income = 1, // Entrada / Receita
    TransferOut = 2, // Saída de transferência
    TransferIn = 3, // Entrada de transferência
    SettlementIn = 4, // Recebimento de acerto compartilhado
    SettlementOut = 5, // Pagamento de acerto compartilhado
}

export enum CategoryType {
    Expense = 0, // Saída / Gasto
    Income = 1, // Entrada / Receita
}

export enum CreditCardInvoiceStatus {
    Open = 0,
    Closed = 1,
    Paid = 2,
}

export type Category = {
    id: number;
    name: string;
    type: CategoryType;
    color: string;
    isActive?: boolean;
};

export type Tag = {
    id: number;
    name: string;
    color: string;
};

export type Account = {
    id: number;
    name: string;
    type: string;
    initialBalanceCents: number;
    currentBalanceCents: number;
    isActive: boolean;
};

export type TransactionFeedback = {
    message: string;
    level: "info" | "warning" | "danger" | string;
    budgetLimitCents: number | null;
    budgetSpentCents: number | null;
    budgetRemainingCents: number | null;
    budgetUsagePercentage: number | null;
    categoryName: string | null;
};

export type CategorySuggestion = {
    categoryId: number | null;
    categoryName: string | null;
    categoryColor: string | null;
    confidence: "high" | "medium" | "low" | "none" | string;
    reason: string | null;
};

export type ReconcileAccountResult = {
    accountId: number;
    previousBalanceCents: number;
    newBalanceCents: number;
    differenceCents: number;
    adjusted: boolean;
    adjustmentTransaction: Transaction | null;
};

export type OnboardingStatus = {
    hasAccounts: boolean;
    accountsCount: number;
    hasCategories: boolean;
    categoriesCount: number;
    hasTransactions: boolean;
    transactionsCount: number;
    hasRecurrings: boolean;
    recurringsCount: number;
    needsOnboarding: boolean;
    progressPercent: number;
};

export type OnboardingSetupResult = {
    accountId: number | null;
    categoriesCreatedCount: number;
    recurringsCreatedCount: number;
    transactionsCreatedCount: number;
};

export type Transaction = {
    id: number;
    description: string;
    accountId: number;
    type: TransactionType;
    category: Category | null;
    amountCents: number;
    date: Date | string;
    transferGroupId: string | null;
    installmentGroupId?: string | null;
    installmentNumber?: number | null;
    totalInstallments?: number | null;
    sharedSettlementId?: number | null;
    tags?: Tag[];
    feedback?: TransactionFeedback | null;
};

export type TransactionAttachment = {
    id: number;
    transactionId: number;
    fileName: string;
    contentType: string;
    sizeBytes: number;
    uploadedAtUtc: string;
};

export type ImportResult = {
    importedCount: number;
    skippedDuplicatesCount: number;
    autoCategorizedCount?: number;
    errors: string[];
};

export type CreditCard = {
    id: number;
    name: string;
    limitCents: number;
    usedLimitCents: number;
    availableLimitCents: number;
    closingDay: number;
    dueDay: number;
    isActive: boolean;
};

export type CreditCardExpense = {
    id: number;
    creditCardId: number;
    invoiceId: number;
    categoryId: number | null;
    categoryName: string | null;
    description: string;
    amountCents: number;
    purchaseDate: string;
    installmentGroupId: string | null;
    installmentNumber: number | null;
    totalInstallments: number | null;
};

export type CreditCardInvoice = {
    id: number;
    creditCardId: number;
    month: number;
    year: number;
    closingDate: string;
    dueDate: string;
    status: CreditCardInvoiceStatus;
    totalCents: number;
    paidAtUtc: string | null;
    paidFromAccountId: number | null;
    paymentTransactionId: number | null;
    expenses: CreditCardExpense[];
};

export type PersonalBudget = {
    id: number;
    categoryId: number;
    categoryName: string;
    categoryColor: string;
    month: number;
    year: number;
    limitCents: number;
    spentCents: number;
    remainingCents: number;
    usagePercentage: number;
    alertLevel: "Ok" | "Warning" | "Exceeded" | string;
};

export type PersonalGoalContribution = {
    id: number;
    amountCents: number;
    date: string;
    note: string | null;
};

export type PersonalGoal = {
    id: number;
    name: string;
    targetAmountCents: number;
    currentAmountCents: number;
    remainingAmountCents: number;
    progressPercentage: number;
    targetDate: string | null;
    linkedAccountId: number | null;
    status: GoalStatus;
    createdAtUtc: string;
    contributions: PersonalGoalContribution[];
};

export type PersonalRecurringTransaction = {
    id: number;
    description: string;
    accountId: number;
    categoryId: number | null;
    type: TransactionType;
    amountCents: number;
    frequency: RecurrenceFrequency;
    startDate: string;
    endDate: string | null;
    nextOccurrenceDate: string;
    isActive: boolean;
};
