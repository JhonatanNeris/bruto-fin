import { BudgetsClient } from "@/features/budgets/components/budgets-client";
import { getBudgets, getCategories } from "@/services/finance";

export default async function BudgetsPage() {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const [budgets, categories] = await Promise.all([
        getBudgets(month, year),
        getCategories(false),
    ]);

    return (
        <BudgetsClient
            initialBudgets={budgets}
            initialMonth={month}
            initialYear={year}
            categories={categories}
        />
    );
}
