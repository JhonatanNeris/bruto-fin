"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowLeftRight,
    Download,
    FileUp,
    HandCoins,
    Layers,
    MoreHorizontal,
    Paperclip,
    Pencil,
    Plus,
    Trash2,
    TrendingDown,
    TrendingUp,
    Users,
} from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    TransactionType,
    type Account,
    type Category,
    type SharedGroupSummary,
    type Tag,
    type Transaction,
} from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";
import { apiRequest } from "@/features/groups/lib/api-client";
import {
    SharedExpenseDialog,
    type SourceTransactionSeed,
} from "@/features/groups/components/shared-expense-dialog";
import {
    INITIAL_TRANSACTION_FILTERS,
    TransactionFiltersBar,
    type TransactionFilters,
} from "./transaction-filters-bar";
import {
    TransactionFormDialog,
    type LaunchMode,
} from "./transaction-form-dialog";
import { TransactionImportDialog } from "./transaction-import-dialog";
import { TransactionAttachmentsDialog } from "./transaction-attachments-dialog";

interface TransactionsClientProps {
    initialItems: Transaction[];
    initialTotal: number;
    accounts: Account[];
    categories: Category[];
    tags: Tag[];
    groups: SharedGroupSummary[];
    autoOpenNew?: boolean;
}

function buildFilterQuery(filters: TransactionFilters): string {
    const params = new URLSearchParams();
    params.set("take", "100");
    if (filters.search.trim()) params.set("search", filters.search.trim());
    if (filters.accountId !== "all") params.set("accountId", filters.accountId);
    if (filters.categoryId !== "all") params.set("categoryId", filters.categoryId);
    if (filters.tagId !== "all") params.set("tagId", filters.tagId);
    if (filters.type !== "all") params.set("type", filters.type);
    if (filters.from) params.set("from", filters.from);
    if (filters.to) params.set("to", filters.to);
    return params.toString();
}

const isPositive = (type: TransactionType) =>
    type === TransactionType.Income ||
    type === TransactionType.TransferIn ||
    type === TransactionType.SettlementIn;

const isTransfer = (type: TransactionType) =>
    type === TransactionType.TransferIn || type === TransactionType.TransferOut;

const isSettlement = (type: TransactionType) =>
    type === TransactionType.SettlementIn ||
    type === TransactionType.SettlementOut;

export function TransactionsClient({
    initialItems,
    initialTotal,
    accounts,
    categories,
    tags,
    groups,
    autoOpenNew = false,
}: TransactionsClientProps) {
    const router = useRouter();
    const [items, setItems] = useState<Transaction[]>(initialItems);
    const [total, setTotal] = useState(initialTotal);
    const [loadingList, setLoadingList] = useState(false);

    const [filters, setFilters] = useState<TransactionFilters>(
        INITIAL_TRANSACTION_FILTERS
    );

    // Form dialog state
    const [txDialogOpen, setTxDialogOpen] = useState(false);
    const [editingTx, setEditingTx] = useState<Transaction | null>(null);
    const [initialMode, setInitialMode] = useState<LaunchMode>("single");

    // Auxiliary dialogs
    const [importOpen, setImportOpen] = useState(false);
    const [attachmentTx, setAttachmentTx] = useState<Transaction | null>(null);
    const [splitSeed, setSplitSeed] = useState<SourceTransactionSeed | null>(null);
    const [splitOpen, setSplitOpen] = useState(false);

    const fetchWithFilters = useCallback(
        async (activeFilters: TransactionFilters) => {
            try {
                setLoadingList(true);
                const qs = buildFilterQuery(activeFilters);
                const res = await apiRequest<{
                    items: Transaction[];
                    total: number;
                }>(`/api/transactions?${qs}`);
                setItems(res.items ?? []);
                setTotal(res.total ?? 0);
                router.refresh();
            } catch (err) {
                toast.error(
                    err instanceof Error
                        ? err.message
                        : "Erro ao carregar transações."
                );
            } finally {
                setLoadingList(false);
            }
        },
        [router]
    );

    const refresh = useCallback(
        () => fetchWithFilters(filters),
        [fetchWithFilters, filters]
    );

    const handleResetFilters = () => {
        setFilters(INITIAL_TRANSACTION_FILTERS);
        void fetchWithFilters(INITIAL_TRANSACTION_FILTERS);
    };

    const openCreate = useCallback((mode: LaunchMode = "single") => {
        setEditingTx(null);
        setInitialMode(mode);
        setTxDialogOpen(true);
    }, []);

    const openEdit = (tx: Transaction) => {
        setEditingTx(tx);
        setInitialMode("single");
        setTxDialogOpen(true);
    };

    useEffect(() => {
        if (autoOpenNew) {
            openCreate("single");
            router.replace("/transactions");
        }
    }, [autoOpenNew, openCreate, router]);

    useEffect(() => {
        const handleUpdated = () => {
            void refresh();
        };
        window.addEventListener("bruto:finance-updated", handleUpdated);
        return () => {
            window.removeEventListener("bruto:finance-updated", handleUpdated);
        };
    }, [refresh]);

    const handleDelete = async (id: number) => {
        try {
            await apiRequest(`/api/transactions/${id}`, { method: "DELETE" });
            toast.info("Transação excluída.");
            await refresh();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao excluir.");
        }
    };

    const handleDeleteInstallmentGroup = async (groupId: string) => {
        try {
            await apiRequest(`/api/transactions/installments/${groupId}`, {
                method: "DELETE",
            });
            toast.info("Grupo de parcelamento excluído.");
            await refresh();
        } catch (err) {
            toast.error(
                err instanceof Error
                    ? err.message
                    : "Erro ao excluir parcelamento."
            );
        }
    };

    const handleExport = (format: "csv" | "xlsx") => {
        const qs = buildFilterQuery(filters);
        window.location.href = `/api/transactions/export?format=${format}&${qs}`;
    };

    return (
        <div className="flex flex-col gap-6 p-4 md:p-6">
            <PageHeader
                title={`Transações (${total})`}
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="sm">
                                    <Download className="mr-1.5 h-4 w-4" />
                                    Exportar
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                    onClick={() => handleExport("csv")}
                                >
                                    Exportar CSV
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onClick={() => handleExport("xlsx")}
                                >
                                    Exportar Excel (.xlsx)
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setImportOpen(true)}
                        >
                            <FileUp className="mr-1.5 h-4 w-4" />
                            Importar CSV/OFX
                        </Button>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openCreate("transfer")}
                        >
                            <ArrowLeftRight className="mr-1.5 h-4 w-4" />
                            Transferir
                        </Button>

                        <Button onClick={() => openCreate("single")}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            Nova Transação
                        </Button>
                    </div>
                }
            />

            <TransactionFiltersBar
                filters={filters}
                onChange={setFilters}
                onApply={() => void refresh()}
                onReset={handleResetFilters}
                loading={loadingList}
                accounts={accounts}
                categories={categories}
                tags={tags}
            />

            {/* Tabela */}
            <div className="w-full overflow-x-auto rounded-lg border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[50px] text-center">
                                Tipo
                            </TableHead>
                            <TableHead>Descrição</TableHead>
                            <TableHead>Conta</TableHead>
                            <TableHead>Categoria &amp; Tags</TableHead>
                            <TableHead>Data</TableHead>
                            <TableHead className="text-right">Valor</TableHead>
                            <TableHead className="w-[50px]" />
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {items.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={7}
                                    className="py-10 text-center text-muted-foreground"
                                >
                                    Nenhuma transação encontrada.
                                </TableCell>
                            </TableRow>
                        ) : (
                            items.map((tx) => {
                                const positive = isPositive(tx.type);
                                const transfer = isTransfer(tx.type);
                                const settlement = isSettlement(tx.type);
                                const acc = accounts.find(
                                    (a) => a.id === tx.accountId
                                );

                                return (
                                    <TableRow key={tx.id}>
                                        <TableCell className="flex justify-center">
                                            <div
                                                className={cn(
                                                    "rounded-full p-2",
                                                    settlement
                                                        ? "bg-sky-100 dark:bg-sky-900"
                                                        : transfer
                                                          ? "bg-indigo-100 dark:bg-indigo-900"
                                                          : positive
                                                            ? "bg-emerald-100 dark:bg-emerald-900"
                                                            : "bg-rose-100 dark:bg-rose-900"
                                                )}
                                            >
                                                {settlement ? (
                                                    <HandCoins className="h-4 w-4 text-sky-600 dark:text-sky-300" />
                                                ) : transfer ? (
                                                    <ArrowLeftRight className="h-4 w-4 text-indigo-600 dark:text-indigo-300" />
                                                ) : positive ? (
                                                    <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                                ) : (
                                                    <TrendingDown className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span>{tx.description}</span>
                                                {tx.totalInstallments && (
                                                    <Badge
                                                        variant="secondary"
                                                        className="text-[10px]"
                                                    >
                                                        {tx.installmentNumber}/
                                                        {tx.totalInstallments}
                                                    </Badge>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground">
                                            {acc?.name ?? `#${tx.accountId}`}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                {settlement ? (
                                                    <Badge variant="secondary">
                                                        {tx.type ===
                                                        TransactionType.SettlementIn
                                                            ? "Acerto recebido"
                                                            : "Acerto pago"}
                                                    </Badge>
                                                ) : transfer ? (
                                                    <Badge variant="secondary">
                                                        Transferência
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline">
                                                        {tx.category?.name ||
                                                            "Sem categoria"}
                                                    </Badge>
                                                )}
                                                {(tx.tags ?? []).map((tag) => (
                                                    <Badge
                                                        key={tag.id}
                                                        className="text-[10px]"
                                                        style={{
                                                            backgroundColor:
                                                                tag.color ||
                                                                "#6B7280",
                                                            color: "white",
                                                        }}
                                                    >
                                                        #{tag.name}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-xs">
                                            {new Date(
                                                tx.date
                                            ).toLocaleDateString("pt-BR")}
                                        </TableCell>
                                        <TableCell
                                            className={cn(
                                                "text-right font-semibold tabular-nums",
                                                positive
                                                    ? "text-emerald-600 dark:text-emerald-400"
                                                    : "text-rose-600 dark:text-rose-400"
                                            )}
                                        >
                                            {positive ? "+" : "-"}
                                            {formatCurrency(tx.amountCents)}
                                        </TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        className="h-8 w-8 p-0"
                                                    >
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    {tx.type ===
                                                        TransactionType.Expense &&
                                                        groups.length > 0 && (
                                                            <DropdownMenuItem
                                                                onClick={() => {
                                                                    setSplitSeed({
                                                                        id: tx.id,
                                                                        description:
                                                                            tx.description,
                                                                        amountCents:
                                                                            tx.amountCents,
                                                                        date:
                                                                            typeof tx.date ===
                                                                            "string"
                                                                                ? tx.date
                                                                                : tx.date.toISOString(),
                                                                        categoryName:
                                                                            tx
                                                                                .category
                                                                                ?.name ??
                                                                            null,
                                                                        isInstallment:
                                                                            Boolean(
                                                                                tx.installmentGroupId
                                                                            ),
                                                                    });
                                                                    setSplitOpen(
                                                                        true
                                                                    );
                                                                }}
                                                            >
                                                                <Users className="mr-2 h-4 w-4" />
                                                                Dividir em grupo
                                                            </DropdownMenuItem>
                                                        )}
                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            setAttachmentTx(tx)
                                                        }
                                                    >
                                                        <Paperclip className="mr-2 h-4 w-4" />
                                                        Comprovantes / Anexos
                                                    </DropdownMenuItem>
                                                    {!transfer && !settlement && (
                                                        <DropdownMenuItem
                                                            onClick={() =>
                                                                openEdit(tx)
                                                            }
                                                        >
                                                            <Pencil className="mr-2 h-4 w-4" />
                                                            Editar
                                                        </DropdownMenuItem>
                                                    )}
                                                    {tx.installmentGroupId && (
                                                        <DropdownMenuItem
                                                            className="text-destructive"
                                                            onClick={() =>
                                                                handleDeleteInstallmentGroup(
                                                                    tx.installmentGroupId!
                                                                )
                                                            }
                                                        >
                                                            <Layers className="mr-2 h-4 w-4" />
                                                            Excluir todas parcelas
                                                        </DropdownMenuItem>
                                                    )}
                                                    {!settlement && (
                                                        <DropdownMenuItem
                                                            className="text-destructive"
                                                            onClick={() =>
                                                                handleDelete(
                                                                    tx.id
                                                                )
                                                            }
                                                        >
                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                            Excluir
                                                        </DropdownMenuItem>
                                                    )}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>

            <TransactionFormDialog
                open={txDialogOpen}
                onOpenChange={setTxDialogOpen}
                editingTx={editingTx}
                initialMode={initialMode}
                accounts={accounts}
                categories={categories}
                tags={tags}
                onSaved={refresh}
            />

            <TransactionImportDialog
                open={importOpen}
                onOpenChange={setImportOpen}
                accounts={accounts}
                onImported={refresh}
            />

            <TransactionAttachmentsDialog
                transaction={attachmentTx}
                onClose={() => setAttachmentTx(null)}
            />

            {groups.length > 0 && (
                <SharedExpenseDialog
                    availableGroups={groups}
                    sourceTransaction={splitSeed}
                    open={splitOpen}
                    onOpenChange={setSplitOpen}
                    trigger={null}
                />
            )}
        </div>
    );
}
