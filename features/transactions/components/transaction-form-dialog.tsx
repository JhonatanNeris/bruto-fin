"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CurrencyInput } from "@/components/ui/currency-input";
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
    TransactionType,
    type Account,
    type Category,
    type Tag,
    type Transaction,
} from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";
import {
    calculateInstallmentBreakdown,
    formatInstallmentSummary,
    type InstallmentAmountMode,
} from "@/lib/installments";
import { apiRequest } from "@/features/groups/lib/api-client";

export type LaunchMode = "single" | "installment" | "transfer";

interface TransactionFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editingTx: Transaction | null;
    initialMode: LaunchMode;
    accounts: Account[];
    categories: Category[];
    tags: Tag[];
    onSaved: () => Promise<void>;
}

export function TransactionFormDialog({
    open,
    onOpenChange,
    editingTx,
    initialMode,
    accounts,
    categories,
    tags,
    onSaved,
}: TransactionFormDialogProps) {
    const [launchMode, setLaunchMode] = useState<LaunchMode>(initialMode);
    const [txType, setTxType] = useState<TransactionType>(TransactionType.Expense);
    const [description, setDescription] = useState("");
    const [amountCents, setAmountCents] = useState(0);
    const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
    const [accountId, setAccountId] = useState(accounts[0] ? String(accounts[0].id) : "");
    const [toAccountId, setToAccountId] = useState(
        accounts[1] ? String(accounts[1].id) : accounts[0] ? String(accounts[0].id) : ""
    );
    const [categoryId, setCategoryId] = useState("none");
    const [installmentsCount, setInstallmentsCount] = useState("2");
    const [installmentAmountMode, setInstallmentAmountMode] =
        useState<InstallmentAmountMode>("total");
    const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);
    const [manualCategory, setManualCategory] = useState(false);
    const [suggestedByHistory, setSuggestedByHistory] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) return;

        if (editingTx) {
            setLaunchMode("single");
            setTxType(editingTx.type);
            setDescription(editingTx.description);
            setAmountCents(editingTx.amountCents);
            setDate(new Date(editingTx.date).toISOString().slice(0, 10));
            setAccountId(String(editingTx.accountId));
            setCategoryId(editingTx.category ? String(editingTx.category.id) : "none");
            setSelectedTagIds((editingTx.tags ?? []).map((t) => t.id));
            setManualCategory(true);
            setSuggestedByHistory(false);
        } else {
            setLaunchMode(initialMode);
            setTxType(TransactionType.Expense);
            setDescription("");
            setAmountCents(0);
            setDate(new Date().toISOString().slice(0, 10));
            setAccountId(accounts[0] ? String(accounts[0].id) : "");
            setToAccountId(
                accounts[1]
                    ? String(accounts[1].id)
                    : accounts[0]
                      ? String(accounts[0].id)
                      : ""
            );
            setCategoryId("none");
            setInstallmentsCount("2");
            setInstallmentAmountMode("total");
            setSelectedTagIds([]);
            setManualCategory(false);
            setSuggestedByHistory(false);
        }
    }, [open, editingTx, initialMode, accounts]);

    useEffect(() => {
        if (!open || editingTx || launchMode === "transfer" || manualCategory) {
            return;
        }

        const trimmed = description.trim();
        if (trimmed.length < 3) {
            setSuggestedByHistory(false);
            return;
        }

        const controller = new AbortController();
        const timer = window.setTimeout(async () => {
            try {
                const res = await fetch(
                    `/api/transactions/suggest-category?description=${encodeURIComponent(trimmed)}&type=${txType}`,
                    { signal: controller.signal }
                );
                if (!res.ok) return;
                const data = (await res.json()) as {
                    categoryId?: number | null;
                    confidence?: string;
                };
                if (data.categoryId && data.confidence !== "none") {
                    setCategoryId(String(data.categoryId));
                    setSuggestedByHistory(true);
                } else {
                    setSuggestedByHistory(false);
                }
            } catch {
                // Ignora erro/abort
            }
        }, 300);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [open, editingTx, launchMode, manualCategory, description, txType]);

    const matchingCategories = categories.filter(
        (c) =>
            c.isActive !== false &&
            ((txType === TransactionType.Expense && c.type === CategoryType.Expense) ||
                (txType === TransactionType.Income && c.type === CategoryType.Income))
    );

    const parsedInstallments = Math.max(
        2,
        Math.min(120, Math.trunc(Number(installmentsCount) || 2))
    );
    const installmentBreakdown = calculateInstallmentBreakdown(
        amountCents,
        parsedInstallments,
        installmentAmountMode
    );

    const toggleTag = (id: number) => {
        setSelectedTagIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (amountCents <= 0) {
            toast.error("Informe um valor maior que zero.");
            return;
        }
        if (!accountId) {
            toast.error("Selecione uma conta. Crie uma em /accounts se necessário.");
            return;
        }

        try {
            setSaving(true);

            if (editingTx) {
                await apiRequest(`/api/transactions/${editingTx.id}`, {
                    method: "PUT",
                    body: JSON.stringify({
                        description: description.trim(),
                        accountId: Number(accountId),
                        categoryId: categoryId !== "none" ? Number(categoryId) : null,
                        amountCents,
                        date,
                        tagIds: selectedTagIds,
                    }),
                });
                toast.success("Transação atualizada!");
            } else if (launchMode === "transfer") {
                if (!toAccountId || toAccountId === accountId) {
                    toast.error("Escolha contas de origem e destino diferentes.");
                    return;
                }
                await apiRequest("/api/transactions/transfer", {
                    method: "POST",
                    body: JSON.stringify({
                        description: description.trim() || "Transferência",
                        fromAccountId: Number(accountId),
                        toAccountId: Number(toAccountId),
                        amountCents,
                        date,
                    }),
                });
                toast.success("Transferência registrada!");
            } else if (launchMode === "installment") {
                await apiRequest("/api/transactions/installments", {
                    method: "POST",
                    body: JSON.stringify({
                        description: description.trim(),
                        accountId: Number(accountId),
                        type: txType,
                        categoryId: categoryId !== "none" ? Number(categoryId) : null,
                        totalAmountCents: installmentBreakdown.totalAmountCents,
                        totalInstallments: parsedInstallments,
                        firstDueDate: date,
                        tagIds: selectedTagIds,
                    }),
                });
                toast.success("Parcelamento criado!");
            } else {
                const created = await apiRequest<Transaction>("/api/transactions", {
                    method: "POST",
                    body: JSON.stringify({
                        description: description.trim(),
                        accountId: Number(accountId),
                        type: txType,
                        categoryId: categoryId !== "none" ? Number(categoryId) : null,
                        amountCents,
                        date,
                        tagIds: selectedTagIds,
                    }),
                });
                if (created.feedback?.message) {
                    if (
                        created.feedback.level === "danger" ||
                        created.feedback.level === "warning"
                    ) {
                        toast.warning(
                            `Transação registrada! ${created.feedback.message}`
                        );
                    } else {
                        toast.success(
                            `Transação registrada! ${created.feedback.message}`
                        );
                    }
                } else {
                    toast.success("Transação registrada!");
                }
            }

            onOpenChange(false);
            await onSaved();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao salvar.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        {editingTx ? "Editar Transação" : "Novo Lançamento"}
                    </DialogTitle>
                    <DialogDescription>
                        Registre uma transação única, parcelada ou transferência entre contas.
                    </DialogDescription>
                </DialogHeader>

                {!editingTx && (
                    <div className="grid grid-cols-3 gap-2">
                        <Button
                            type="button"
                            size="sm"
                            variant={launchMode === "single" ? "default" : "outline"}
                            onClick={() => setLaunchMode("single")}
                        >
                            À vista
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant={launchMode === "installment" ? "default" : "outline"}
                            onClick={() => setLaunchMode("installment")}
                        >
                            Parcelada
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant={launchMode === "transfer" ? "default" : "outline"}
                            onClick={() => setLaunchMode("transfer")}
                        >
                            Transferência
                        </Button>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Descrição</Label>
                        <Input
                            placeholder={
                                launchMode === "transfer"
                                    ? "Ex.: Transferência para poupança"
                                    : "Ex.: Supermercado, Salário"
                            }
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            required={launchMode !== "transfer"}
                            maxLength={launchMode === "installment" ? 85 : 100}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        {launchMode !== "transfer" && !editingTx && (
                            <div className="space-y-2">
                                <Label>Tipo</Label>
                                <Select
                                    value={String(txType)}
                                    onValueChange={(v) => {
                                        setTxType(Number(v) as TransactionType);
                                        setCategoryId("none");
                                        setManualCategory(false);
                                        setSuggestedByHistory(false);
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value={String(TransactionType.Expense)}>
                                            Despesa
                                        </SelectItem>
                                        <SelectItem value={String(TransactionType.Income)}>
                                            Receita
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="tx-amount">
                                {launchMode === "installment"
                                    ? installmentAmountMode === "installment"
                                        ? "Valor da parcela"
                                        : "Valor total"
                                    : "Valor"}
                            </Label>
                            <CurrencyInput
                                id="tx-amount"
                                valueCents={amountCents}
                                onValueChange={setAmountCents}
                                required
                            />
                        </div>

                        {launchMode === "installment" && (
                            <div className="space-y-2">
                                <Label>Parcelas (2 a 120)</Label>
                                <Input
                                    type="number"
                                    min={2}
                                    max={120}
                                    value={installmentsCount}
                                    onChange={(e) => setInstallmentsCount(e.target.value)}
                                    required
                                />
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label>
                                {launchMode === "installment" ? "1º vencimento" : "Data"}
                            </Label>
                            <Input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {launchMode === "installment" && (
                        <div className="space-y-2">
                            <div className="grid grid-cols-2 gap-1 rounded-md bg-muted p-1">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={
                                        installmentAmountMode === "total"
                                            ? "default"
                                            : "ghost"
                                    }
                                    className="h-7 text-xs"
                                    onClick={() => setInstallmentAmountMode("total")}
                                >
                                    Valor total
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={
                                        installmentAmountMode === "installment"
                                            ? "default"
                                            : "ghost"
                                    }
                                    className="h-7 text-xs"
                                    onClick={() =>
                                        setInstallmentAmountMode("installment")
                                    }
                                >
                                    Valor da parcela
                                </Button>
                            </div>
                            {amountCents > 0 && (
                                <p className="rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground tabular-nums">
                                    {formatInstallmentSummary(
                                        installmentBreakdown,
                                        formatCurrency
                                    )}
                                </p>
                            )}
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                            <Label>
                                {launchMode === "transfer" ? "Conta origem" : "Conta"}
                            </Label>
                            <Select value={accountId} onValueChange={setAccountId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                    {accounts.map((a) => (
                                        <SelectItem key={a.id} value={String(a.id)}>
                                            {a.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {launchMode === "transfer" ? (
                            <div className="space-y-2">
                                <Label>Conta destino</Label>
                                <Select value={toAccountId} onValueChange={setToAccountId}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {accounts.map((a) => (
                                            <SelectItem key={a.id} value={String(a.id)}>
                                                {a.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <Label className="flex items-center justify-between gap-2">
                                    <span>Categoria (opcional)</span>
                                    {suggestedByHistory && (
                                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                                            <Sparkles className="h-3 w-3" />
                                            Sugerida pelo histórico
                                        </span>
                                    )}
                                </Label>
                                <Select
                                    value={categoryId}
                                    onValueChange={(v) => {
                                        setCategoryId(v);
                                        setManualCategory(true);
                                        setSuggestedByHistory(false);
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Sem categoria</SelectItem>
                                        {matchingCategories.map((c) => (
                                            <SelectItem key={c.id} value={String(c.id)}>
                                                {c.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>

                    {launchMode !== "transfer" && tags.length > 0 && (
                        <div className="space-y-2">
                            <Label>Tags (opcional)</Label>
                            <div className="flex flex-wrap gap-1.5">
                                {tags.map((tag) => {
                                    const active = selectedTagIds.includes(tag.id);
                                    return (
                                        <button
                                            key={tag.id}
                                            type="button"
                                            onClick={() => toggleTag(tag.id)}
                                            className={cn(
                                                "rounded-full border px-2.5 py-1 text-xs transition-opacity cursor-pointer",
                                                active
                                                    ? "opacity-100 ring-2 ring-primary"
                                                    : "opacity-55 hover:opacity-85"
                                            )}
                                            style={{
                                                backgroundColor: tag.color || "#6B7280",
                                                color: "white",
                                            }}
                                        >
                                            #{tag.name}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={saving || accounts.length === 0}>
                            {saving ? "Salvando..." : "Salvar"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
