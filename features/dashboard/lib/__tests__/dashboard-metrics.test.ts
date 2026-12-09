import { describe, expect, it } from "vitest";
import { GoalStatus } from "@/lib/types";
import {
    buildHeadlineInsight,
    calculateDeltaPercent,
    calculateMonthPace,
    calculateRealCostBreakdown,
    calculateSavingsHealth,
    formatRelativeDayLabel,
    formatSignedPercent,
    getGreetingByHour,
    getPeriodRelation,
    mergeSpendingAndBudgets,
    selectActiveGoals,
    shouldShowSharedContext,
    summarizeCreditCards,
} from "../dashboard-metrics";

describe("dashboard-metrics", () => {
    it("computes period relation accurately", () => {
        const now = new Date(2026, 11, 9); // 09 Dez 2026
        expect(getPeriodRelation(12, 2026, now)).toBe("current");
        expect(getPeriodRelation(11, 2026, now)).toBe("past");
        expect(getPeriodRelation(1, 2027, now)).toBe("future");
    });

    it("returns Portuguese greeting by hour", () => {
        expect(getGreetingByHour(9)).toBe("Bom dia");
        expect(getGreetingByHour(14)).toBe("Boa tarde");
        expect(getGreetingByHour(20)).toBe("Boa noite");
    });

    it("calculates percentage deltas and safely handles zero previous values", () => {
        expect(calculateDeltaPercent(110000, 100000)).toBe(10);
        expect(calculateDeltaPercent(85000, 100000)).toBe(-15);
        expect(calculateDeltaPercent(50000, 0)).toBeNull();
        expect(formatSignedPercent(12.4)).toBe("+12,4%");
        expect(formatSignedPercent(-8)).toBe("−8%");
        expect(formatSignedPercent(0)).toBe("0%");
    });

    it("evaluates savings health tiers", () => {
        expect(calculateSavingsHealth(100000, 65000)).toEqual({
            ratePercent: 35,
            label: "Excelente",
            tone: "positive",
        });
        expect(calculateSavingsHealth(100000, 85000).label).toBe("Saudável");
        expect(calculateSavingsHealth(100000, 95000).label).toBe("Apertado");
        expect(calculateSavingsHealth(100000, 120000).tone).toBe("negative");
        expect(calculateSavingsHealth(0, 0).tone).toBe("neutral");
    });

    it("hides shared context when user has no active groups or shared costs", () => {
        expect(
            shouldShowSharedContext(
                {
                    activeGroupsCount: 0,
                    totalReceivableDueCents: 0,
                    totalPayableDueCents: 0,
                    netDueBalanceCents: 0,
                    netFutureBalanceCents: 0,
                    pendingActionsCount: 0,
                },
                {
                    period: { month: 12, year: 2026 },
                    monthlyIncomeCents: 500000,
                    personalCashFlowExpenseCents: 200000,
                    personalNonSharedExpenseCents: 200000,
                    myShareOfSharedExpensesCents: 0,
                    paidForOthersInPeriodCents: 0,
                    realTotalCostCents: 200000,
                    realMonthlyBalanceCents: 300000,
                    settlementsReceivedCents: 0,
                    settlementsPaidCents: 0,
                }
            )
        ).toBe(false);

        expect(
            shouldShowSharedContext(
                {
                    activeGroupsCount: 1,
                    totalReceivableDueCents: 150000,
                    totalPayableDueCents: 0,
                    netDueBalanceCents: 150000,
                    netFutureBalanceCents: 0,
                    pendingActionsCount: 0,
                },
                null
            )
        ).toBe(true);
    });

    it("calculates stacked real cost breakdown summing to 100%", () => {
        const res = calculateRealCostBreakdown({
            period: { month: 12, year: 2026 },
            monthlyIncomeCents: 940000,
            personalCashFlowExpenseCents: 518000,
            personalNonSharedExpenseCents: 190000,
            myShareOfSharedExpensesCents: 174000,
            paidForOthersInPeriodCents: 154000,
            realTotalCostCents: 364000,
            realMonthlyBalanceCents: 576000,
            settlementsReceivedCents: 0,
            settlementsPaidCents: 0,
        });

        expect(res.personalPct + res.myQuotaPct + res.paidForOthersPct).toBe(100);
        expect(res.distortionDeltaCents).toBe(154000);
    });

    it("merges spending categories with budgets and prioritizes exceeded budgets", () => {
        const rows = mergeSpendingAndBudgets(
            {
                currentPeriod: { month: 12, year: 2026 },
                previousPeriod: { month: 11, year: 2026 },
                type: "Expense",
                currentTotalCents: 200000,
                previousTotalCents: 180000,
                differenceCents: 20000,
                variationPercentage: 11.1,
                items: [
                    {
                        categoryId: 1,
                        categoryName: "Moradia",
                        currentTotalCents: 120000,
                        previousTotalCents: 120000,
                        differenceCents: 0,
                        variationPercentage: 0,
                    },
                    {
                        categoryId: 2,
                        categoryName: "Delivery",
                        currentTotalCents: 80000,
                        previousTotalCents: 60000,
                        differenceCents: 20000,
                        variationPercentage: 33.3,
                    },
                ],
            },
            [
                {
                    id: 10,
                    categoryId: 2,
                    categoryName: "Delivery",
                    categoryColor: "#ef4444",
                    month: 12,
                    year: 2026,
                    limitCents: 60000,
                    spentCents: 80000,
                    remainingCents: -20000,
                    usagePercentage: 133.3,
                    alertLevel: "Exceeded",
                },
            ]
        );

        expect(rows[0].categoryName).toBe("Delivery");
        expect(rows[0].alertLevel).toBe("Exceeded");
        expect(rows[1].categoryName).toBe("Moradia");
        expect(rows[1].limitCents).toBeNull();
    });

    it("summarizes credit cards utilization safely", () => {
        const summary = summarizeCreditCards([
            {
                id: 1,
                name: "Black",
                limitCents: 1000000,
                usedLimitCents: 350000,
                availableLimitCents: 650000,
                closingDay: 3,
                dueDay: 10,
                isActive: true,
            },
            {
                id: 2,
                name: "Arquivado",
                limitCents: 500000,
                usedLimitCents: 500000,
                availableLimitCents: 0,
                closingDay: 5,
                dueDay: 12,
                isActive: false,
            },
        ]);

        expect(summary.activeCount).toBe(1);
        expect(summary.utilizationPercent).toBe(35);
    });

    it("calculates month pace and headline insight", () => {
        const now = new Date(2026, 11, 15);
        const safeToSpend = {
            period: { month: 12, year: 2026 },
            currentBalanceCents: 500000,
            pendingRecurringIncomeCents: 0,
            pendingRecurringExpenseCents: 0,
            futureScheduledIncomeCents: 0,
            futureScheduledExpenseCents: 0,
            unpaidInvoicesDueThisMonthCents: 0,
            monthlyIncomeCents: 800000,
            monthlyExpenseCents: 300000,
            transactionsCountThisMonth: 5,
            safeToSpendMonthCents: 500000,
            safeToSpendThisWeekCents: 200000,
            safeToSpendPerDayCents: 29411,
            daysRemainingInMonth: 17,
            totalBudgetLimitCents: 400000,
            totalBudgetRemainingCents: 100000,
            status: "Healthy",
        };

        const pace = calculateMonthPace({
            month: 12,
            year: 2026,
            safeToSpend,
            effectiveExpenseCents: 300000,
            incomeCents: 800000,
            now,
        });
        expect(pace.basis).toBe("budget");
        expect(pace.spentPercent).toBe(75);
        expect(pace.isOverPace).toBe(true);

        const insight = buildHeadlineInsight({
            incomeCents: 800000,
            effectiveExpenseCents: 300000,
            savings: calculateSavingsHealth(800000, 300000),
            safeToSpend,
            periodRelation: "current",
            monthLabel: "Dezembro 2026",
        });
        expect(insight.tone).toBe("positive");
        expect(insight.highlight).toContain("62,5%");
    });

    it("formats relative days and filters active goals", () => {
        const now = new Date(2026, 11, 9);
        expect(formatRelativeDayLabel(new Date(2026, 11, 9), now)).toBe("Hoje");
        expect(formatRelativeDayLabel(new Date(2026, 11, 10), now)).toBe("Amanhã");
        expect(formatRelativeDayLabel(new Date(2026, 11, 12), now)).toBe("Em 3 dias");
        expect(formatRelativeDayLabel(new Date(2026, 11, 8), now)).toBe("Ontem");

        const goals = selectActiveGoals([
            {
                id: 1,
                name: "A",
                targetAmountCents: 1000,
                currentAmountCents: 800,
                remainingAmountCents: 200,
                progressPercentage: 80,
                targetDate: null,
                linkedAccountId: null,
                status: GoalStatus.InProgress,
                createdAtUtc: "2026-01-01",
                contributions: [],
            },
            {
                id: 2,
                name: "B",
                targetAmountCents: 1000,
                currentAmountCents: 1000,
                remainingAmountCents: 0,
                progressPercentage: 100,
                targetDate: null,
                linkedAccountId: null,
                status: GoalStatus.Completed,
                createdAtUtc: "2026-01-01",
                contributions: [],
            },
        ]);
        expect(goals).toHaveLength(1);
        expect(goals[0].name).toBe("A");
    });
});
