import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, TrendingDown, TrendingUp } from "lucide-react";
import { TransactionType, type Transaction } from "@/lib/types";
import { formatCurrency, cn } from "@/lib/utils";

interface TransactionsTableProps {
    data: Transaction[];
}

export function TransactionsTable({ data }: TransactionsTableProps) {
    return (
        <div className="w-full overflow-hidden rounded-lg border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[50px] text-center">Tipo</TableHead>
                        <TableHead>Descrição</TableHead>
                        <TableHead>Categoria</TableHead>
                        <TableHead>Data</TableHead>
                        <TableHead className="text-right">Valor</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.map((transaction) => (
                        <TableRow key={transaction.id}>
                            <TableCell className="flex justify-center">
                                <div
                                    className={cn(
                                        "p-2 rounded-full",
                                        transaction.type === TransactionType.Income
                                            ? "bg-emerald-100 dark:bg-emerald-900"
                                            : "bg-rose-100 dark:bg-rose-900"
                                    )}
                                >
                                    {transaction.type === TransactionType.Income ? (
                                        <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                    ) : (
                                        <TrendingDown className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                                    )}
                                </div>
                            </TableCell>
                            <TableCell className="font-medium">
                                {transaction.description}
                            </TableCell>
                            <TableCell>
                                {/* Todo: ajustar para exibir nome da categoria */}
                                <Badge variant="outline">{transaction.category?.name || "Outros"}</Badge>
                            </TableCell>
                            <TableCell>
                                {new Date(transaction.date).toLocaleDateString('pt-BR', {
                                    day: '2-digit',
                                    month: '2-digit',
                                    year: '2-digit'
                                })}
                            </TableCell>
                            <TableCell
                                className={cn(
                                    "text-right font-semibold",
                                    transaction.type === TransactionType.Income
                                        ? "text-emerald-600"
                                        : "text-rose-600"
                                )}
                            >
                                {transaction.type === TransactionType.Income ? '+' : '-'}
                                {formatCurrency(transaction.amountCents)}
                            </TableCell>
                            <TableCell>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                            <span className="sr-only">Open menu</span>
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem>Edit</DropdownMenuItem>
                                        <DropdownMenuItem>Duplicate</DropdownMenuItem>
                                        <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
