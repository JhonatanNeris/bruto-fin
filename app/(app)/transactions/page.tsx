import { TransactionsClient } from "@/features/transactions/components/transactions-client";
import { getCategories, getTags, getTransactions } from "@/services/finance";
import {
    fetchAccountsServer,
    fetchGroupsServer,
} from "@/services/shared-groups";

interface TransactionsPageProps {
    searchParams: Promise<{ new?: string }>;
}

export default async function TransactionsPage({
    searchParams,
}: TransactionsPageProps) {
    const [params, transactions, accounts, categories, tags, groups] =
        await Promise.all([
            searchParams,
            getTransactions(100),
            fetchAccountsServer(),
            getCategories(false),
            getTags(),
            fetchGroupsServer(false),
        ]);

    return (
        <TransactionsClient
            initialItems={transactions.items ?? []}
            initialTotal={transactions.total ?? 0}
            accounts={accounts}
            categories={categories}
            tags={tags}
            groups={groups}
            autoOpenNew={params.new === "1"}
        />
    );
}
