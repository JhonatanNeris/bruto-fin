"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    Archive,
    ArchiveRestore,
    CheckCircle2,
    CreditCard as CreditCardIcon,
    Pencil,
    Plus,
    Receipt,
    ShoppingBag,
    Trash2,
    Users,
} from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CurrencyInput } from "@/components/ui/currency-input";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    CategoryType,
    CreditCardInvoiceStatus,
    type Account,
    type Category,
    type CreditCard,
    type CreditCardExpense,
    type CreditCardInvoice,
    type SharedGroupSummary,
} from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";
import {
    calculateInstallmentBreakdown,
    formatInstallmentSummary,
    type InstallmentAmountMode,
} from "@/lib/installments";
import { apiRequest } from "@/features/groups/lib/api-client";
import {
    formatMonthYear,
    formatShortDate,
} from "@/features/groups/lib/formatters";
import {
    buildInvoicePeriodOptions,
    calculateSuggestedInvoicePeriod,
    formatInvoicePeriodKey,
    parseInvoicePeriodKey,
    sortInvoicesForDisplay,
} from "@/features/credit-cards/lib/invoice-period";
import {
    SharedExpenseDialog,
    type SourceTransactionSeed,
} from "@/features/groups/components/shared-expense-dialog";

const INVOICE_STATUS_META: Record<
    CreditCardInvoiceStatus,
    { label: string; className: string }
> = {
    [CreditCardInvoiceStatus.Open]: {
        label: "Aberta",
        className: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300",
    },
    [CreditCardInvoiceStatus.Closed]: {
        label: "Fechada",
        className: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
    },
    [CreditCardInvoiceStatus.Paid]: {
        label: "Paga",
        className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
    },
};

interface CreditCardsClientProps {
    initialCards: CreditCard[];
    accounts: Account[];
    categories: Category[];
    groups: SharedGroupSummary[];
}

export function CreditCardsClient({
    initialCards,
    accounts,
    categories,
    groups,
}: CreditCardsClientProps) {
    const router = useRouter();
    const [cards, setCards] = useState<CreditCard[]>(initialCards);
    const [showArchived, setShowArchived] = useState(false);
    const [selectedCardId, setSelectedCardId] = useState<number | null>(
        initialCards[0]?.id ?? null
    );
    const [invoices, setInvoices] = useState<CreditCardInvoice[]>([]);
    const [loadingInvoices, setLoadingInvoices] = useState(false);

    // Modal criar/editar cartão
    const [cardDialogOpen, setCardDialogOpen] = useState(false);
    const [editingCard, setEditingCard] = useState<CreditCard | null>(null);
    const [cardName, setCardName] = useState("");
    const [cardLimitCents, setCardLimitCents] = useState(0);
    const [closingDay, setClosingDay] = useState("20");
    const [dueDay, setDueDay] = useState("28");
    const [savingCard, setSavingCard] = useState(false);

    // Modal nova compra
    const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
    const [expDesc, setExpDesc] = useState("");
    const [expAmountCents, setExpAmountCents] = useState(0);
    const [expAmountMode, setExpAmountMode] =
        useState<InstallmentAmountMode>("total");
    const [expInstallments, setExpInstallments] = useState("1");
    const [expDate, setExpDate] = useState(new Date().toISOString().slice(0, 10));
    const [expFirstInvoiceOverride, setExpFirstInvoiceOverride] = useState<
        string | null
    >(null);
    const [expCategoryId, setExpCategoryId] = useState("none");
    const [savingExpense, setSavingExpense] = useState(false);

    // Modal pagar fatura
    const [payInvoice, setPayInvoice] = useState<CreditCardInvoice | null>(null);
    const [payAccountId, setPayAccountId] = useState<string>(
        accounts[0] ? String(accounts[0].id) : ""
    );
    const [payDate, setPayDate] = useState(new Date().toISOString().slice(0, 10));
    const [paying, setPaying] = useState(false);

    // Modal dividir compra de cartão em grupo
    const [splitSeed, setSplitSeed] = useState<SourceTransactionSeed | null>(null);
    const [splitOpen, setSplitOpen] = useState(false);

    const expenseCategories = categories.filter(
        (c) => c.type === CategoryType.Expense && c.isActive !== false
    );

    const selectedCard = cards.find((c) => c.id === selectedCardId) ?? null;

    const suggestedExpInvoice = selectedCard
        ? calculateSuggestedInvoicePeriod(expDate, selectedCard.closingDay)
        : null;
    const suggestedExpInvoiceKey = suggestedExpInvoice
        ? formatInvoicePeriodKey(suggestedExpInvoice)
        : "";
    const selectedExpInvoiceKey =
        expFirstInvoiceOverride ?? suggestedExpInvoiceKey;
    const selectedExpInvoice =
        parseInvoicePeriodKey(selectedExpInvoiceKey) ?? suggestedExpInvoice;
    const expInvoiceOptions = suggestedExpInvoice
        ? buildInvoicePeriodOptions(suggestedExpInvoice, 2, 6)
        : [];
    const isExpInvoiceManual =
        Boolean(expFirstInvoiceOverride) &&
        expFirstInvoiceOverride !== suggestedExpInvoiceKey;

    const parsedExpInstallments = Math.max(
        1,
        Math.min(48, Math.trunc(Number(expInstallments) || 1))
    );
    const expBreakdown = calculateInstallmentBreakdown(
        expAmountCents,
        parsedExpInstallments,
        expAmountMode
    );

    const loadInvoices = useCallback(async (cardId: number | null) => {
        if (!cardId) {
            setInvoices([]);
            return;
        }
        try {
            setLoadingInvoices(true);
            const list = await apiRequest<CreditCardInvoice[]>(
                `/api/credit-cards/${cardId}/invoices`
            );
            setInvoices(list);
        } catch {
            setInvoices([]);
        } finally {
            setLoadingInvoices(false);
        }
    }, []);

    useEffect(() => {
        loadInvoices(selectedCardId);
    }, [selectedCardId, loadInvoices]);

    const refreshAll = useCallback(
        async (includeArchived = showArchived) => {
            try {
                const list = await apiRequest<CreditCard[]>(
                    `/api/credit-cards?includeArchived=${includeArchived}`
                );
                setCards(list);
                const nextId =
                    selectedCardId && list.some((c) => c.id === selectedCardId)
                        ? selectedCardId
                        : list[0]?.id ?? null;
                setSelectedCardId(nextId);
                await loadInvoices(nextId);
                router.refresh();
            } catch (err) {
                toast.error(
                    err instanceof Error ? err.message : "Erro ao atualizar cartões."
                );
            }
        },
        [showArchived, selectedCardId, loadInvoices, router]
    );

    const openCreateCard = () => {
        setEditingCard(null);
        setCardName("");
        setCardLimitCents(0);
        setClosingDay("20");
        setDueDay("28");
        setCardDialogOpen(true);
    };

    const openEditCard = (card: CreditCard) => {
        setEditingCard(card);
        setCardName(card.name);
        setCardLimitCents(card.limitCents);
        setClosingDay(String(card.closingDay));
        setDueDay(String(card.dueDay));
        setCardDialogOpen(true);
    };

    const handleSaveCard = async (e: React.FormEvent) => {
        e.preventDefault();
        if (cardLimitCents <= 0) {
            toast.error("Informe um limite maior que zero.");
            return;
        }
        const payload = {
            name: cardName.trim(),
            limitCents: cardLimitCents,
            closingDay: Number(closingDay),
            dueDay: Number(dueDay),
        };
        try {
            setSavingCard(true);
            if (editingCard) {
                await apiRequest(`/api/credit-cards/${editingCard.id}`, {
                    method: "PUT",
                    body: JSON.stringify(payload),
                });
                toast.success("Cartão atualizado!");
            } else {
                const created = await apiRequest<CreditCard>("/api/credit-cards", {
                    method: "POST",
                    body: JSON.stringify(payload),
                });
                setSelectedCardId(created.id);
                toast.success("Cartão criado!");
            }
            setCardDialogOpen(false);
            await refreshAll();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao salvar cartão.");
        } finally {
            setSavingCard(false);
        }
    };

    const handleArchiveToggle = async (card: CreditCard) => {
        try {
            const action = card.isActive ? "archive" : "restore";
            await apiRequest(`/api/credit-cards/${card.id}/${action}`, {
                method: "PATCH",
            });
            toast.info(card.isActive ? "Cartão arquivado." : "Cartão restaurado.");
            await refreshAll();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao alterar cartão.");
        }
    };

    const handleDeleteCard = async (card: CreditCard) => {
        try {
            await apiRequest(`/api/credit-cards/${card.id}`, { method: "DELETE" });
            toast.info(`Cartão "${card.name}" excluído.`);
            await refreshAll();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao excluir cartão.");
        }
    };

    const handleAddExpense = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedCard) return;
        if (expBreakdown.totalAmountCents <= 0) {
            toast.error("Informe um valor maior que zero.");
            return;
        }
        try {
            setSavingExpense(true);
            await apiRequest(`/api/credit-cards/${selectedCard.id}/expenses`, {
                method: "POST",
                body: JSON.stringify({
                    description: expDesc.trim(),
                    categoryId: expCategoryId !== "none" ? Number(expCategoryId) : null,
                    totalAmountCents: expBreakdown.totalAmountCents,
                    installments: parsedExpInstallments,
                    purchaseDate: expDate,
                    firstInvoiceMonth: selectedExpInvoice?.month ?? null,
                    firstInvoiceYear: selectedExpInvoice?.year ?? null,
                }),
            });
            toast.success("Compra lançada na fatura!");
            setExpDesc("");
            setExpAmountCents(0);
            setExpAmountMode("total");
            setExpInstallments("1");
            setExpFirstInvoiceOverride(null);
            setExpenseDialogOpen(false);
            await refreshAll();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao lançar compra.");
        } finally {
            setSavingExpense(false);
        }
    };

    const handleDeleteExpense = async (cardId: number, expenseId: number) => {
        try {
            await apiRequest(`/api/credit-cards/${cardId}/expenses/${expenseId}`, {
                method: "DELETE",
            });
            toast.info("Lançamento removido da fatura.");
            await refreshAll();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao remover lançamento.");
        }
    };

    const handlePayInvoice = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!payInvoice || !payAccountId) {
            toast.error("Selecione a conta para pagamento.");
            return;
        }
        try {
            setPaying(true);
            await apiRequest(
                `/api/credit-cards/${payInvoice.creditCardId}/invoices/${payInvoice.month}/${payInvoice.year}/pay`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        accountId: Number(payAccountId),
                        paymentDate: payDate,
                    }),
                }
            );
            toast.success("Fatura paga com sucesso!");
            setPayInvoice(null);
            await refreshAll();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao pagar fatura.");
        } finally {
            setPaying(false);
        }
    };

    const openSplitExpense = (exp: CreditCardExpense) => {
        setSplitSeed({
            id: exp.id,
            description: exp.description,
            amountCents: exp.amountCents,
            date: exp.purchaseDate,
            categoryName: exp.categoryName,
            isInstallment: Boolean(exp.installmentGroupId),
            kind: "creditCardExpense",
        });
        setSplitOpen(true);
    };

    const activeCards = cards.filter((c) => c.isActive);
    const totalLimit = activeCards.reduce((acc, c) => acc + c.limitCents, 0);
    const totalUsed = activeCards.reduce((acc, c) => acc + c.usedLimitCents, 0);
    const totalAvailable = activeCards.reduce(
        (acc, c) => acc + c.availableLimitCents,
        0
    );

    const sortedInvoices = sortInvoicesForDisplay(invoices);
    const firstPaidInvoiceIndex = sortedInvoices.findIndex(
        (inv) => inv.status === CreditCardInvoiceStatus.Paid
    );

    return (
        <div className="flex flex-col gap-6 p-4 md:p-6">
            <PageHeader
                title="Cartões de Crédito & Faturas"
                actions={
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                const next = !showArchived;
                                setShowArchived(next);
                                refreshAll(next);
                            }}
                        >
                            {showArchived ? "Ocultar arquivados" : "Ver arquivados"}
                        </Button>
                        <Button onClick={openCreateCard}>
                            <Plus className="mr-2 h-4 w-4" />
                            Novo Cartão
                        </Button>
                    </div>
                }
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StatCard
                    title="Limite Total"
                    value={formatCurrency(totalLimit)}
                    icon={CreditCardIcon}
                    description={`${activeCards.length} cartão(ões) ativo(s)`}
                />
                <StatCard
                    title="Limite Utilizado"
                    value={formatCurrency(totalUsed)}
                    icon={ShoppingBag}
                    description="Compras em faturas ainda não pagas"
                />
                <StatCard
                    title="Limite Disponível"
                    value={formatCurrency(totalAvailable)}
                    icon={CheckCircle2}
                    description="Disponível para novas compras"
                />
            </div>

            {cards.length === 0 ? (
                <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-12 text-center gap-3">
                        <CreditCardIcon className="h-10 w-10 text-muted-foreground" />
                        <div>
                            <h3 className="text-lg font-semibold">
                                Nenhum cartão de crédito cadastrado
                            </h3>
                            <p className="text-sm text-muted-foreground max-w-md mt-1">
                                Cadastre seus cartões para controlar fechamento, vencimento, parcelamentos, pagamento de faturas e divisão em grupos.
                            </p>
                        </div>
                        <Button onClick={openCreateCard}>
                            <Plus className="mr-2 h-4 w-4" />
                            Cadastrar primeiro cartão
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Coluna esquerda: lista de cartões */}
                    <div className="space-y-3 lg:col-span-4">
                        {cards.map((card) => {
                            const usedPct =
                                card.limitCents > 0
                                    ? Math.min(
                                          100,
                                          Math.round(
                                              (card.usedLimitCents * 100) /
                                                  card.limitCents
                                          )
                                      )
                                    : 0;
                            const isSelected = card.id === selectedCardId;

                            return (
                                <Card
                                    key={card.id}
                                    onClick={() => setSelectedCardId(card.id)}
                                    className={cn(
                                        "cursor-pointer transition-all",
                                        isSelected && "ring-2 ring-primary",
                                        !card.isActive && "opacity-65"
                                    )}
                                >
                                    <CardHeader className="pb-2">
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <CardTitle className="text-base">
                                                    {card.name}
                                                </CardTitle>
                                                <CardDescription className="text-xs">
                                                    Fecha dia {card.closingDay} • Vence dia{" "}
                                                    {card.dueDay}
                                                </CardDescription>
                                            </div>
                                            {!card.isActive && (
                                                <Badge variant="secondary">
                                                    Arquivado
                                                </Badge>
                                            )}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-2.5">
                                        <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                                            <div
                                                className={cn(
                                                    "h-full rounded-full",
                                                    usedPct >= 90
                                                        ? "bg-rose-500"
                                                        : usedPct >= 70
                                                          ? "bg-amber-500"
                                                          : "bg-primary"
                                                )}
                                                style={{ width: `${usedPct}%` }}
                                            />
                                        </div>
                                        <div className="flex justify-between text-xs tabular-nums">
                                            <span>
                                                Usado:{" "}
                                                <strong>
                                                    {formatCurrency(card.usedLimitCents)}
                                                </strong>
                                            </span>
                                            <span className="text-muted-foreground">
                                                Disp.:{" "}
                                                {formatCurrency(
                                                    card.availableLimitCents
                                                )}
                                            </span>
                                        </div>
                                        <div
                                            className="flex justify-end gap-1 pt-2 border-t"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                className="h-7 w-7"
                                                onClick={() => openEditCard(card)}
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                            </Button>
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                className="h-7 w-7"
                                                onClick={() => handleArchiveToggle(card)}
                                            >
                                                {card.isActive ? (
                                                    <Archive className="h-3.5 w-3.5" />
                                                ) : (
                                                    <ArchiveRestore className="h-3.5 w-3.5" />
                                                )}
                                            </Button>
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                className="h-7 w-7 text-destructive"
                                                onClick={() => handleDeleteCard(card)}
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>

                    {/* Coluna direita: faturas e compras do cartão selecionado */}
                    <div className="space-y-4 lg:col-span-8">
                        {selectedCard && (
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <h2 className="text-lg font-semibold flex items-center gap-2">
                                        <Receipt className="h-4 w-4" />
                                        Faturas — {selectedCard.name}
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        Limite {formatCurrency(selectedCard.limitCents)} • Fecha dia{" "}
                                        {selectedCard.closingDay} • Vence dia {selectedCard.dueDay}
                                    </p>
                                </div>
                                {selectedCard.isActive && (
                                    <Button
                                        size="sm"
                                        onClick={() => {
                                            setExpFirstInvoiceOverride(null);
                                            setExpenseDialogOpen(true);
                                        }}
                                    >
                                        <Plus className="mr-1.5 h-4 w-4" />
                                        Nova Compra
                                    </Button>
                                )}
                            </div>
                        )}

                        {loadingInvoices ? (
                            <Card>
                                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                                    Carregando faturas...
                                </CardContent>
                            </Card>
                        ) : sortedInvoices.length === 0 ? (
                            <Card className="border-dashed">
                                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                                    Nenhuma fatura registrada para este cartão. Lance sua primeira compra acima.
                                </CardContent>
                            </Card>
                        ) : (
                            sortedInvoices.map((inv, idx) => {
                                const meta = INVOICE_STATUS_META[inv.status];
                                const showPaidDivider =
                                    idx === firstPaidInvoiceIndex &&
                                    firstPaidInvoiceIndex > 0;
                                return (
                                    <div key={inv.id} className="space-y-3">
                                        {showPaidDivider && (
                                            <div className="flex items-center gap-3 pt-2">
                                                <div className="h-px flex-1 bg-border" />
                                                <span className="text-xs font-medium text-muted-foreground">
                                                    Faturas pagas
                                                </span>
                                                <div className="h-px flex-1 bg-border" />
                                            </div>
                                        )}
                                        <Card>
                                        <CardHeader className="pb-3">
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <CardTitle className="text-base capitalize">
                                                            Fatura{" "}
                                                            {formatMonthYear(
                                                                inv.month,
                                                                inv.year
                                                            )}
                                                        </CardTitle>
                                                        <span
                                                            className={cn(
                                                                "rounded-full px-2 py-0.5 text-xs font-medium",
                                                                meta.className
                                                            )}
                                                        >
                                                            {meta.label}
                                                        </span>
                                                    </div>
                                                    <CardDescription className="text-xs mt-0.5">
                                                        Fechamento:{" "}
                                                        {formatShortDate(inv.closingDate)}{" "}
                                                        • Vencimento:{" "}
                                                        {formatShortDate(inv.dueDate)}
                                                    </CardDescription>
                                                </div>

                                                <div className="flex items-center gap-3">
                                                    <span className="text-lg font-bold tabular-nums">
                                                        {formatCurrency(inv.totalCents)}
                                                    </span>
                                                    {inv.status !==
                                                        CreditCardInvoiceStatus.Paid &&
                                                        inv.totalCents > 0 && (
                                                            <Button
                                                                size="sm"
                                                                onClick={() => {
                                                                    setPayInvoice(inv);
                                                                    setPayDate(
                                                                        new Date()
                                                                            .toISOString()
                                                                            .slice(0, 10)
                                                                    );
                                                                }}
                                                            >
                                                                Pagar Fatura
                                                            </Button>
                                                        )}
                                                </div>
                                            </div>
                                        </CardHeader>

                                        <CardContent className="space-y-2">
                                            {inv.expenses.map((exp) => (
                                                <div
                                                    key={exp.id}
                                                    className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-xs"
                                                >
                                                    <div className="space-y-0.5">
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <span className="font-medium text-sm">
                                                                {exp.description}
                                                            </span>
                                                            {exp.categoryName && (
                                                                <Badge variant="outline">
                                                                    {exp.categoryName}
                                                                </Badge>
                                                            )}
                                                            {exp.totalInstallments && (
                                                                <Badge variant="secondary">
                                                                    {exp.installmentNumber}/
                                                                    {exp.totalInstallments}
                                                                </Badge>
                                                            )}
                                                        </div>
                                                        <p className="text-muted-foreground">
                                                            Compra em{" "}
                                                            {formatShortDate(
                                                                exp.purchaseDate
                                                            )}
                                                        </p>
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        <span className="text-sm font-semibold tabular-nums">
                                                            {formatCurrency(
                                                                exp.amountCents
                                                            )}
                                                        </span>
                                                        {groups.length > 0 && (
                                                            <Button
                                                                size="sm"
                                                                variant="ghost"
                                                                className="h-7 px-2"
                                                                onClick={() =>
                                                                    openSplitExpense(exp)
                                                                }
                                                                title="Dividir compra em um grupo"
                                                            >
                                                                <Users className="h-3.5 w-3.5 mr-1" />
                                                                Dividir
                                                            </Button>
                                                        )}
                                                        {inv.status !==
                                                            CreditCardInvoiceStatus.Paid && (
                                                            <Button
                                                                size="icon"
                                                                variant="ghost"
                                                                className="h-7 w-7 text-destructive"
                                                                onClick={() =>
                                                                    handleDeleteExpense(
                                                                        exp.creditCardId,
                                                                        exp.id
                                                                    )
                                                                }
                                                            >
                                                                <Trash2 className="h-3.5 w-3.5" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </CardContent>
                                        </Card>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            )}

            {/* Modal Criar/Editar Cartão */}
            <Dialog open={cardDialogOpen} onOpenChange={setCardDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {editingCard ? "Editar Cartão" : "Novo Cartão de Crédito"}
                        </DialogTitle>
                        <DialogDescription>
                            Informe o limite e os dias de fechamento e vencimento (1 a 28).
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSaveCard} className="space-y-4">
                        <div className="space-y-2">
                            <Label>Nome do cartão</Label>
                            <Input
                                placeholder="Ex.: Nubank Ultravioleta"
                                value={cardName}
                                onChange={(e) => setCardName(e.target.value)}
                                required
                                maxLength={100}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="card-limit">Limite</Label>
                            <CurrencyInput
                                id="card-limit"
                                valueCents={cardLimitCents}
                                onValueChange={setCardLimitCents}
                                required
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <Label>Dia fechamento</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    max={28}
                                    value={closingDay}
                                    onChange={(e) => setClosingDay(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Dia vencimento</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    max={28}
                                    value={dueDay}
                                    onChange={(e) => setDueDay(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setCardDialogOpen(false)}
                            >
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={savingCard}>
                                {savingCard ? "Salvando..." : "Salvar Cartão"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Nova Compra no Cartão */}
            <Dialog open={expenseDialogOpen} onOpenChange={setExpenseDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            Nova Compra — {selectedCard?.name}
                        </DialogTitle>
                        <DialogDescription>
                            Compras parceladas são distribuídas automaticamente nas faturas dos próximos meses.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleAddExpense} className="space-y-4">
                        <div className="space-y-2">
                            <Label>Descrição</Label>
                            <Input
                                placeholder="Ex.: Passagem aérea, Mercado"
                                value={expDesc}
                                onChange={(e) => setExpDesc(e.target.value)}
                                required
                                maxLength={85}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <Label htmlFor="card-exp-amount">
                                    {parsedExpInstallments > 1 &&
                                    expAmountMode === "installment"
                                        ? "Valor da parcela"
                                        : parsedExpInstallments > 1
                                          ? "Valor total"
                                          : "Valor"}
                                </Label>
                                <CurrencyInput
                                    id="card-exp-amount"
                                    valueCents={expAmountCents}
                                    onValueChange={setExpAmountCents}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="card-exp-installments">
                                    Parcelas (1 a 48)
                                </Label>
                                <Input
                                    id="card-exp-installments"
                                    type="number"
                                    min={1}
                                    max={48}
                                    value={expInstallments}
                                    onChange={(e) => setExpInstallments(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                        {parsedExpInstallments > 1 && (
                            <div className="space-y-2">
                                <div className="grid grid-cols-2 gap-1 rounded-md bg-muted p-1">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant={
                                            expAmountMode === "total"
                                                ? "default"
                                                : "ghost"
                                        }
                                        className="h-7 text-xs"
                                        onClick={() => setExpAmountMode("total")}
                                    >
                                        Valor total
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant={
                                            expAmountMode === "installment"
                                                ? "default"
                                                : "ghost"
                                        }
                                        className="h-7 text-xs"
                                        onClick={() => setExpAmountMode("installment")}
                                    >
                                        Valor da parcela
                                    </Button>
                                </div>
                                {expAmountCents > 0 && (
                                    <p className="rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground tabular-nums">
                                        {formatInstallmentSummary(
                                            expBreakdown,
                                            formatCurrency,
                                            selectedExpInvoice
                                                ? formatMonthYear(
                                                      selectedExpInvoice.month,
                                                      selectedExpInvoice.year
                                                  )
                                                : undefined
                                        )}
                                    </p>
                                )}
                            </div>
                        )}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <Label htmlFor="card-exp-date">Data da compra</Label>
                                <Input
                                    id="card-exp-date"
                                    type="date"
                                    value={expDate}
                                    onChange={(e) => {
                                        setExpDate(e.target.value);
                                        setExpFirstInvoiceOverride(null);
                                    }}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Categoria (opcional)</Label>
                                <Select
                                    value={expCategoryId}
                                    onValueChange={setExpCategoryId}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Sem categoria</SelectItem>
                                        {expenseCategories.map((c) => (
                                            <SelectItem key={c.id} value={String(c.id)}>
                                                {c.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        {selectedCard && expInvoiceOptions.length > 0 && (
                            <div className="space-y-2">
                                <Label htmlFor="card-exp-first-invoice">
                                    {parsedExpInstallments > 1 ? "1ª fatura" : "Fatura"}
                                </Label>
                                <Select
                                    value={selectedExpInvoiceKey}
                                    onValueChange={(value) =>
                                        setExpFirstInvoiceOverride(
                                            value === suggestedExpInvoiceKey ? null : value
                                        )
                                    }
                                >
                                    <SelectTrigger
                                        id="card-exp-first-invoice"
                                        className="capitalize"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {expInvoiceOptions.map((opt) => {
                                            const key = formatInvoicePeriodKey(opt);
                                            const isSuggested =
                                                key === suggestedExpInvoiceKey;
                                            return (
                                                <SelectItem
                                                    key={key}
                                                    value={key}
                                                    className="capitalize"
                                                >
                                                    {formatMonthYear(opt.month, opt.year)}
                                                    {isSuggested ? " (sugerida)" : ""}
                                                </SelectItem>
                                            );
                                        })}
                                    </SelectContent>
                                </Select>
                                <p className="text-[11px] text-muted-foreground">
                                    {isExpInvoiceManual
                                        ? `Ajustada manualmente — a data real da compra (${expDate.split("-").reverse().join("/")}) será mantida.`
                                        : `Sugerida pelo fechamento dia ${selectedCard.closingDay} (compras a partir do dia ${selectedCard.closingDay} entram na fatura seguinte).`}
                                </p>
                            </div>
                        )}
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setExpenseDialogOpen(false)}
                            >
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={savingExpense}>
                                {savingExpense ? "Lançando..." : "Lançar Compra"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Pagar Fatura */}
            <Dialog
                open={Boolean(payInvoice)}
                onOpenChange={(o) => !o && setPayInvoice(null)}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Pagar Fatura</DialogTitle>
                        <DialogDescription>
                            {payInvoice
                                ? `Fatura ${formatMonthYear(payInvoice.month, payInvoice.year)} — ${formatCurrency(payInvoice.totalCents)}`
                                : ""}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handlePayInvoice} className="space-y-4">
                        <div className="space-y-2">
                            <Label>Conta de pagamento</Label>
                            <Select
                                value={payAccountId}
                                onValueChange={setPayAccountId}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione uma conta" />
                                </SelectTrigger>
                                <SelectContent>
                                    {accounts.map((acc) => (
                                        <SelectItem key={acc.id} value={String(acc.id)}>
                                            {acc.name} ({formatCurrency(acc.currentBalanceCents)})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {accounts.length === 0 && (
                                <p className="text-xs text-amber-600">
                                    Cadastre uma conta pessoal em /accounts antes de pagar a fatura.
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label>Data do pagamento</Label>
                            <Input
                                type="date"
                                value={payDate}
                                onChange={(e) => setPayDate(e.target.value)}
                                required
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setPayInvoice(null)}
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                disabled={paying || accounts.length === 0}
                            >
                                {paying ? "Pagando..." : "Confirmar Pagamento"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal dividir compra do cartão em grupo */}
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
