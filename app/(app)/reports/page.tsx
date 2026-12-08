import { ReportsClient } from "@/features/reports/components/reports-client";
import { TransactionType } from "@/lib/types";
import {
    getCashFlowForecast,
    getCategoryComparison,
    getCategoryReport,
    getMonthlyEvolution,
} from "@/services/finance";
import { fetchRealCostReportServer } from "@/services/shared-groups";

export default async function ReportsPage() {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const [evolution, expCat, incCat, comparison, forecast, realCost] =
        await Promise.all([
            getMonthlyEvolution(6),
            getCategoryReport(month, year, TransactionType.Expense),
            getCategoryReport(month, year, TransactionType.Income),
            getCategoryComparison(month, year, TransactionType.Expense),
            getCashFlowForecast(30, true),
            fetchRealCostReportServer(month, year),
        ]);

    return (
        <ReportsClient
            initialMonth={month}
            initialYear={year}
            initialEvolution={evolution}
            initialCategoryExpense={expCat}
            initialCategoryIncome={incCat}
            initialComparison={comparison}
            initialForecast={forecast}
            initialRealCost={realCost}
        />
    );
}
