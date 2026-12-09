import Link from "next/link";
import {
    ArrowLeftRight,
    ArrowRight,
    HandCoins,
    TrendingDown,
    TrendingUp,
} from "lucide-react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, formatCurrency } from "@/lib/utils";
import { getTransactions } from "@/services/finance";
import { TransactionType } from "@/lib/types";

function getTransactionMeta(type: TransactionType, categoryName?: string | null) {
    switch (type) {
        case TransactionType.Income:
            return {
                positive: true,
                icon: TrendingUp,
                iconWrapClass: "bg-emerald-100 dark:bg-emerald-950/80",
                iconClass: "text-emerald-600 dark:text-emerald-400",
                amountClass: "text-emerald-600 dark:text-emerald-400",
                subtitle: categoryName || "Receita",
            };
        case TransactionType.TransferIn:
            return {
                positive: true,
                icon: ArrowLeftRight,
                iconWrapClass: "bg-blue-100 dark:bg-blue-950/80",
                iconClass: "text-blue-600 dark:text-blue-400",
                amountClass: "text-blue-600 dark:text-blue-400",
                subtitle: categoryName || "Transferência recebida",
            };
        case TransactionType.TransferOut:
            return {
                positive: false,
                icon: ArrowLeftRight,
                iconWrapClass: "bg-slate-100 dark:bg-slate-900",
                iconClass: "text-slate-600 dark:text-slate-300",
                amountClass: "text-slate-700 dark:text-slate-300",
                subtitle: categoryName || "Transferência enviada",
            };
        case TransactionType.SettlementIn:
            return {
                positive: true,
                icon: HandCoins,
                iconWrapClass: "bg-sky-100 dark:bg-sky-950/80",
                iconClass: "text-sky-600 dark:text-sky-400",
                amountClass: "text-emerald-600 dark:text-emerald-400",
                subtitle: "Acerto recebido",
            };
        case TransactionType.SettlementOut:
            return {
                positive: false,
                icon: HandCoins,
                iconWrapClass: "bg-sky-100 dark:bg-sky-950/80",
                iconClass: "text-sky-600 dark:text-sky-400",
                amountClass: "text-rose-600 dark:text-rose-400",
                subtitle: "Acerto pago",
            };
        case TransactionType.Expense:
        default:
            return {
                positive: false,
                icon: TrendingDown,
                iconWrapClass: "bg-rose-100 dark:bg-rose-950/80",
                iconClass: "text-rose-600 dark:text-rose-400",
                amountClass: "text-rose-600 dark:text-rose-400",
                subtitle: categoryName || "Outros",
            };
    }
}

export async function RecentTransactions() {
    const transactions = await getTransactions(5);
    const recentTransactions = (transactions.items ?? []).slice(0, 5);

    return (
        <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-3">
                <div>
                    <CardTitle>Transações recentes</CardTitle>
                    <CardDescription>
                        {transactions.total === 0
                            ? "Nenhuma transação registrada ainda."
                            : `${transactions.total} transação(ões) no histórico.`}
                    </CardDescription>
                </div>
                <Button asChild size="sm" variant="ghost" className="shrink-0">
                    <Link href="/transactions">
                        Ver todas
                        <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </Link>
                </Button>
            </CardHeader>
            <CardContent className="space-y-4">
                {recentTransactions.length === 0 ? (
                    <div className="flex h-[240px] flex-col items-center justify-center gap-3 text-center text-sm text-muted-foreground">
                        <p>Suas movimentações mais recentes aparecerão aqui.</p>
                        <Button asChild size="sm" variant="outline">
                            <Link href="/transactions?new=1">Nova transação</Link>
                        </Button>
                    </div>
                ) : (
                    recentTransactions.map((transaction) => {
                        const meta = getTransactionMeta(
                            transaction.type,
                            transaction.category?.name
                        );
                        const Icon = meta.icon;

                        return (
                            <div
                                key={transaction.id}
                                className="flex items-center justify-between gap-3"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <div
                                        className={cn(
                                            "shrink-0 rounded-full p-2",
                                            meta.iconWrapClass
                                        )}
                                    >
                                        <Icon
                                            className={cn(
                                                "h-4 w-4",
                                                meta.iconClass
                                            )}
                                        />
                                    </div>
                                    <div className="flex min-w-0 flex-col">
                                        <p className="truncate font-medium">
                                            {transaction.description ||
                                                "Transação"}
                                        </p>
                                        <p className="truncate text-xs text-muted-foreground">
                                            {meta.subtitle}
                                        </p>
                                    </div>
                                </div>
                                <div className="shrink-0 text-right">
                                    <p
                                        className={cn(
                                            "font-semibold tabular-nums",
                                            meta.amountClass
                                        )}
                                    >
                                        {meta.positive ? "+" : "-"}
                                        {formatCurrency(transaction.amountCents)}
                                    </p>
                                    <Badge variant="outline" className="mt-1">
                                        {new Date(
                                            transaction.date
                                        ).toLocaleDateString("pt-BR", {
                                            month: "short",
                                            day: "numeric",
                                        })}
                                    </Badge>
                                </div>
                            </div>
                        );
                    })
                )}
            </CardContent>
        </Card>
    );
}
