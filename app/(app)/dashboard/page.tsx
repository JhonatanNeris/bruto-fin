import { DashboardClient } from "@/features/dashboard/components/dashboard-client";
import { TransactionType } from "@/lib/types";
import {
    GetReports,
    getAccounts,
    getBudgets,
    getCashFlowForecast,
    getCategoryComparison,
    getCreditCards,
    getCurrentUserProfile,
    getGoals,
    getMonthlyEvolution,
    getOnboardingStatus,
    getSafeToSpend,
    getTransactions,
} from "@/services/finance";
import {
    fetchRealCostReportServer,
    fetchSharedOverviewServer,
} from "@/services/shared-groups";

export default async function DashboardPage() {
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const [
        report,
        safeToSpend,
        evolution,
        comparison,
        budgets,
        forecast,
        sharedOverview,
        realCost,
        accounts,
        creditCards,
        goals,
        transactions,
        onboardingStatus,
        userProfile,
    ] = await Promise.all([
        GetReports(currentMonth, currentYear),
        getSafeToSpend(currentMonth, currentYear),
        getMonthlyEvolution(6),
        getCategoryComparison(currentMonth, currentYear, TransactionType.Expense),
        getBudgets(currentMonth, currentYear),
        getCashFlowForecast(14, true),
        fetchSharedOverviewServer(),
        fetchRealCostReportServer(currentMonth, currentYear),
        getAccounts(false),
        getCreditCards(false),
        getGoals(),
        getTransactions(6),
        getOnboardingStatus(),
        getCurrentUserProfile(),
    ]);

    return (
        <DashboardClient
            initialMonth={currentMonth}
            initialYear={currentYear}
            initialReport={report}
            initialSafeToSpend={safeToSpend}
            initialEvolution={evolution}
            initialComparison={comparison}
            initialBudgets={budgets}
            initialForecast={forecast}
            initialSharedOverview={sharedOverview}
            initialRealCost={realCost}
            initialAccounts={accounts}
            initialCreditCards={creditCards}
            initialGoals={goals}
            initialTransactions={transactions}
            initialOnboardingStatus={onboardingStatus}
            userProfile={userProfile}
        />
    );
}
