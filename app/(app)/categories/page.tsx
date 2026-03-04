import PageHeader from "@/components/page-header";
import { TransactionsTable } from "@/features/transactions/components/transactions-table";
import { AddTransactionDialog } from "@/features/transactions/components/add-transaction-dialog";
import { getCategories } from "@/app/api/categories/route";
import { Category } from "@/lib/types";
import { CategoriesTable } from "@/features/categories/components/categories-table";

// type TransactionsResponse = {
//     items: Transaction[];
//     skip: number;
//     take: number;
//     total: number;
// };
export default async function TransactionsPage() {
    const categories: Category[] = await getCategories();

    return (
        <div className="flex flex-col gap-8 p-4 md:p-6">
            <PageHeader
                title="Categorias"
                actions={<AddTransactionDialog categories={categories} />}
            />
            <CategoriesTable data={categories} />
        </div>
    );
}
