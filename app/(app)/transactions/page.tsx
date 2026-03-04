import PageHeader from "@/components/page-header";
import { TransactionsTable } from "@/features/transactions/components/transactions-table";
import { AddTransactionDialog } from "@/features/transactions/components/add-transaction-dialog";
import { getTransactions } from "@/app/api/transactions/route";
import { Category, Transaction } from "@/lib/types";
import { getCategories } from "@/app/api/categories/route";

type TransactionsResponse = {
    items: Transaction[];
    skip: number;
    take: number;
    total: number;
};
export default async function TransactionsPage() {
    const transactions: TransactionsResponse = await getTransactions();
    const categories: Category[] = await getCategories();

    return (
        <div className="flex flex-col gap-8 p-4 md:p-6">
            <PageHeader
                title="Transações"
                actions={<AddTransactionDialog categories={categories} />}
            />
            <TransactionsTable data={transactions.items} />
        </div>
    );
}
