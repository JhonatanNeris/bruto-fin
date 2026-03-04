import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Badge } from "./ui/badge";
import { getTransactions } from "@/app/api/transactions/route";
import { Transaction, TransactionType } from "@/lib/types";

type TransactionsResponse = {
    items: Transaction[];
    skip: number;
    take: number;
    total: number;
};

export async function RecentTransactions() {
    const transactions: TransactionsResponse = await getTransactions();
    const recentTransactions = transactions.items.slice(0, 5);

    console.log("Recent Transactions:", recentTransactions);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Transações recentes</CardTitle>
                <CardDescription>
                    Você teve {transactions.total} transações este mês.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {recentTransactions && recentTransactions.map((transaction) => (
                    <div
                        key={transaction.id}
                        className="flex items-center justify-between"
                    >
                        <div className="flex items-center gap-3">
                            <div
                                className={cn(
                                    "p-2 rounded-full",
                                    transaction.type === TransactionType.Income
                                        ? "bg-emerald-100 dark:bg-emerald-900"
                                        : "bg-rose-100 dark:bg-rose-900"
                                )}
                            >
                                {transaction.type === TransactionType.Income
                                    ? (
                                        <TrendingUp className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                                    ) : (
                                        <TrendingDown className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                                    )}
                            </div>
                            <div className="flex flex-col">
                                <p className="font-medium">
                                    {transaction.description || "Transaction"}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {/* TODO */}
                                    {transaction.category?.name || "Outros"}
                                </p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p
                                className={cn(
                                    "font-semibold",
                                    transaction.type === TransactionType.Income
                                        ? "text-emerald-600"
                                        : "text-rose-600"
                                )}
                            >
                                {transaction.type === TransactionType.Income ? '+' : '-'}
                                {formatCurrency(transaction.amountCents)}
                            </p>
                            <Badge variant="outline" className="mt-1">
                                {new Date(transaction.date).toLocaleDateString('pt-BR', {
                                    month: 'short',
                                    day: 'numeric'
                                })}
                            </Badge>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}
