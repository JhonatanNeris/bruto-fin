import type { GoalStatus, RecurrenceFrequency } from "./common";
import type { TransactionType } from "./finance";

// === Finanças Compartilhadas (SharedGroups) ===

export enum GroupType {
    Couple = 0,
    Family = 1,
    House = 2,
    Trip = 3,
    Custom = 4,
}

export enum GroupRole {
    Member = 0,
    Admin = 1,
    Owner = 2,
}

export enum GroupMemberStatus {
    Active = 0,
    Left = 1,
    Removed = 2,
}

export enum GroupApprovalPolicy {
    None = 0,
    RequiredForAll = 1,
    RequiredAboveThreshold = 2,
}

export enum InvitationStatus {
    Pending = 0,
    Accepted = 1,
    Declined = 2,
    Revoked = 3,
    Expired = 4,
}

export enum SplitType {
    Equal = 0,
    Percentage = 1,
    ExactAmount = 2,
    Shares = 3,
}

export enum InstallmentBillingMode {
    MonthlyByInstallment = 0,
    UpfrontFullAmount = 1,
}

export enum SharedExpenseStatus {
    PendingApproval = 0,
    Approved = 1,
    Disputed = 2,
    Cancelled = 3,
}

export enum SplitConfirmationStatus {
    Pending = 0,
    Accepted = 1,
    AutoAccepted = 2,
    Disputed = 3,
}

export enum SettlementStatus {
    PendingConfirmation = 0,
    Confirmed = 1,
    Rejected = 2,
    Cancelled = 3,
}

export type GroupMember = {
    id: number;
    groupId: number;
    userId: string | null;
    displayName: string;
    email: string | null;
    role: GroupRole;
    status: GroupMemberStatus;
    isOffline: boolean;
    defaultSplitWeight: number | null;
    joinedAtUtc: string;
    leftAtUtc: string | null;
};

export type SharedGroupDetail = {
    id: number;
    name: string;
    description: string | null;
    type: GroupType;
    approvalPolicy: GroupApprovalPolicy;
    approvalThresholdCents: number | null;
    defaultCurrency: string;
    isArchived: boolean;
    createdAtUtc: string;
    currentMemberId: number;
    currentUserRole: GroupRole;
    members: GroupMember[];
};

export type SharedGroupSummary = {
    id: number;
    name: string;
    description: string | null;
    type: GroupType;
    approvalPolicy: GroupApprovalPolicy;
    defaultCurrency: string;
    isArchived: boolean;
    activeMembersCount: number;
    currentMemberId: number;
    currentUserRole: GroupRole;
    myDueBalanceCents: number;
    myFutureBalanceCents: number;
    pendingActionsCount: number;
    createdAtUtc: string;
};

export type GroupInvitation = {
    id: number;
    groupId: number;
    invitedEmail: string | null;
    targetMemberId: number | null;
    targetMemberName: string | null;
    invitedByName: string;
    status: InvitationStatus;
    isExpired: boolean;
    expiresAtUtc: string;
    createdAtUtc: string;
    respondedAtUtc: string | null;
};

export type CreatedInvitationResult = {
    invitation: GroupInvitation;
    token: string;
};

export type InvitationPreview = {
    groupId: number;
    groupName: string;
    groupType: GroupType;
    invitedByName: string;
    invitedEmail: string | null;
    targetMemberName: string | null;
    status: InvitationStatus;
    isExpired: boolean;
    expiresAtUtc: string;
};

export type SharedExpenseSplit = {
    id: number;
    memberId: number;
    memberName: string;
    memberIsOffline: boolean;
    amountCents: number;
    percentageBasisPoints: number | null;
    shares: number | null;
    confirmationStatus: SplitConfirmationStatus;
    disputeReason: string | null;
    respondedAtUtc: string | null;
};

export type SharedExpense = {
    id: number;
    groupId: number;
    paidByMemberId: number;
    paidByMemberName: string;
    createdByUserId: string;
    description: string;
    categoryId: number | null;
    categoryName: string | null;
    totalAmountCents: number;
    purchaseDate: string;
    billingDate: string;
    splitType: SplitType;
    status: SharedExpenseStatus;
    installmentBillingMode: InstallmentBillingMode;
    installmentGroupId: string | null;
    installmentNumber: number | null;
    totalInstallments: number | null;
    sourceTransactionId: number | null;
    sourceCreditCardExpenseId: number | null;
    notes: string | null;
    payerConfirmationStatus: SplitConfirmationStatus;
    payerDisputeReason: string | null;
    createdAtUtc: string;
    updatedAtUtc: string | null;
    splits: SharedExpenseSplit[];
};

export type MemberBalance = {
    memberId: number;
    memberName: string;
    isOffline: boolean;
    status: GroupMemberStatus;
    totalPaidCents: number;
    totalOwedCents: number;
    settlementsPaidCents: number;
    settlementsReceivedCents: number;
    netBalanceCents: number;
};

export type SuggestedTransfer = {
    fromMemberId: number;
    fromMemberName: string;
    toMemberId: number;
    toMemberName: string;
    amountCents: number;
};

export type UpcomingInstallmentPeriod = {
    year: number;
    month: number;
    totalExpensesCents: number;
    myNetDeltaCents: number;
    expensesCount: number;
};

export type GroupBalances = {
    groupId: number;
    asOfDate: string;
    dueBalances: MemberBalance[];
    suggestedDueTransfers: SuggestedTransfer[];
    totalProjectedBalances: MemberBalance[];
    suggestedTotalTransfers: SuggestedTransfer[];
    upcomingPeriods: UpcomingInstallmentPeriod[];
};

export type SharedSettlement = {
    id: number;
    groupId: number;
    fromMemberId: number;
    fromMemberName: string;
    toMemberId: number;
    toMemberName: string;
    createdByUserId: string;
    amountCents: number;
    settlementDate: string;
    notes: string | null;
    status: SettlementStatus;
    rejectionReason: string | null;
    payerTransactionId: number | null;
    receiverTransactionId: number | null;
    createdAtUtc: string;
    confirmedAtUtc: string | null;
};

export type PendingInvitationItem = {
    invitationId: number;
    groupId: number;
    groupName: string;
    groupType: GroupType;
    invitedByName: string;
    targetMemberName: string | null;
    expiresAtUtc: string;
    createdAtUtc: string;
};

export type PendingExpenseItem = {
    expenseId: number;
    groupId: number;
    groupName: string;
    description: string;
    totalAmountCents: number;
    myShareAmountCents: number;
    paidByMemberName: string;
    billingDate: string;
    status: SharedExpenseStatus;
    installmentGroupId: string | null;
    installmentNumber: number | null;
    totalInstallments: number | null;
    disputeReason: string | null;
};

export type PendingSettlementItem = {
    settlementId: number;
    groupId: number;
    groupName: string;
    fromMemberId: number;
    fromMemberName: string;
    toMemberId: number;
    toMemberName: string;
    amountCents: number;
    settlementDate: string;
    notes: string | null;
};

export type PendingActions = {
    totalCount: number;
    invitations: PendingInvitationItem[];
    expenses: PendingExpenseItem[];
    settlements: PendingSettlementItem[];
};

// === Fase 2: Workspace Casal / Família ===

export type SharedAccount = {
    id: number;
    groupId: number;
    name: string;
    type: string;
    initialBalanceCents: number;
    currentBalanceCents: number;
    isActive: boolean;
};

export type SharedAccountTransaction = {
    id: number;
    accountId: number;
    description: string;
    type: TransactionType;
    amountCents: number;
    date: string;
    createdByUserId: string;
    createdByName: string;
};

export type SharedGroupBudget = {
    id: number;
    groupId: number;
    categoryName: string | null;
    isGeneralBudget: boolean;
    month: number;
    year: number;
    limitCents: number;
    spentCents: number;
    remainingCents: number;
    usagePercentage: number;
    alertLevel: "Ok" | "Warning" | "Exceeded" | string;
};

export type SharedGoalMemberSummary = {
    memberId: number | null;
    memberName: string;
    netContributedCents: number;
};

export type SharedGoalContribution = {
    id: number;
    memberId: number | null;
    memberName: string;
    amountCents: number;
    date: string;
    note: string | null;
};

export type SharedGoal = {
    id: number;
    groupId: number;
    name: string;
    targetAmountCents: number;
    currentAmountCents: number;
    remainingCents: number;
    progressPercentage: number;
    targetDate: string | null;
    linkedAccountId: number | null;
    status: GoalStatus;
    createdAtUtc: string;
    byMember: SharedGoalMemberSummary[];
    recentContributions: SharedGoalContribution[];
};

export type SharedRecurringSplit = {
    memberId: number;
    memberName: string;
    exactAmountCents: number | null;
    percentageBasisPoints: number | null;
    shares: number | null;
};

export type SharedRecurringExpense = {
    id: number;
    groupId: number;
    paidByMemberId: number;
    paidByMemberName: string;
    description: string;
    categoryName: string | null;
    amountCents: number;
    splitType: SplitType;
    frequency: RecurrenceFrequency;
    startDate: string;
    endDate: string | null;
    nextOccurrenceDate: string;
    isActive: boolean;
    notes: string | null;
    splits: SharedRecurringSplit[];
};

export type GroupCategorySpending = {
    categoryName: string;
    totalCents: number;
    percentage: number;
    count: number;
};

export type GroupMemberSpending = {
    memberId: number;
    memberName: string;
    paidCents: number;
    shareCents: number;
    netDeltaCents: number;
};

export type GroupMonthlyEvolutionItem = {
    year: number;
    month: number;
    totalExpensesCents: number;
    expensesCount: number;
};

export type UpcomingRecurringItem = {
    recurringId: number;
    description: string;
    categoryName: string | null;
    amountCents: number;
    occurrenceDate: string;
    paidByMemberName: string;
};

export type GroupDashboard = {
    groupId: number;
    month: number;
    year: number;
    totalMonthExpensesCents: number;
    monthExpensesCount: number;
    jointAccountsCount: number;
    jointAccountsTotalBalanceCents: number;
    byCategory: GroupCategorySpending[];
    byMember: GroupMemberSpending[];
    monthlyEvolution: GroupMonthlyEvolutionItem[];
    budgets: SharedGroupBudget[];
    goals: SharedGoal[];
    upcomingRecurrings: UpcomingRecurringItem[];
};
