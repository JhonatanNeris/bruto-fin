"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Plus, Scale } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CurrencyInput } from "@/components/ui/currency-input";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    GroupMemberStatus,
    InstallmentBillingMode,
    SplitType,
    type GroupMember,
    type SharedGroupDetail,
    type SharedGroupSummary,
} from "@/lib/types";
import { formatCurrency, cn } from "@/lib/utils";
import {
    calculateInstallmentBreakdown,
    formatInstallmentSummary,
    type InstallmentAmountMode,
} from "@/lib/installments";
import { apiRequest } from "@/features/groups/lib/api-client";
import { SPLIT_TYPE_LABELS } from "@/features/groups/lib/formatters";
import {
    calculateSplitPreview,
    type ClientSplitRow,
} from "@/features/groups/lib/split-math";

export interface SourceTransactionSeed {
    id: number;
    description: string;
    amountCents: number;
    date: string;
    categoryName?: string | null;
    isInstallment?: boolean;
    kind?: "transaction" | "creditCardExpense";
}

interface SharedExpenseDialogProps {
    groupId?: number;
    members?: GroupMember[];
    currentMemberId?: number;
    availableGroups?: SharedGroupSummary[];
    sourceTransaction?: SourceTransactionSeed | null;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    trigger?: React.ReactNode;
    onCreated?: () => void;
}

function buildInitialRows(activeMembers: GroupMember[]): ClientSplitRow[] {
    const n = activeMembers.length || 1;
    const defaultPct = (100 / n).toFixed(2);
    return activeMembers.map((m, i) => ({
        memberId: m.id,
        included: true,
        exactCents: 0,
        exactReais: "",
        percentage:
            i === 0
                ? (100 - Number(defaultPct) * (n - 1)).toFixed(2)
                : defaultPct,
        shares: m.defaultSplitWeight ? String(m.defaultSplitWeight) : "1",
    }));
}

export function SharedExpenseDialog({
    groupId: fixedGroupId,
    members: fixedMembers,
    currentMemberId: fixedCurrentMemberId,
    availableGroups,
    sourceTransaction = null,
    open: controlledOpen,
    onOpenChange: setControlledOpen,
    trigger,
    onCreated,
}: SharedExpenseDialogProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isOpen = controlledOpen ?? internalOpen;
    const setOpen = setControlledOpen ?? setInternalOpen;

    const [selectedGroupId, setSelectedGroupId] = useState<number | null>(
        fixedGroupId ?? availableGroups?.[0]?.id ?? null
    );
    const [loadedGroup, setLoadedGroup] = useState<SharedGroupDetail | null>(null);
    const [loadingGroup, setLoadingGroup] = useState(false);

    const activeMembers = useMemo(() => {
        const list = fixedMembers ?? loadedGroup?.members ?? [];
        return list.filter((m) => m.status === GroupMemberStatus.Active);
    }, [fixedMembers, loadedGroup]);

    const effectiveCurrentMemberId =
        fixedCurrentMemberId ?? loadedGroup?.currentMemberId ?? activeMembers[0]?.id;

    const [paidByMemberId, setPaidByMemberId] = useState<number>(
        effectiveCurrentMemberId ?? 0
    );
    const [description, setDescription] = useState("");
    const [amountCents, setAmountCents] = useState(0);
    const [amountMode, setAmountMode] = useState<InstallmentAmountMode>("total");
    const [purchaseDate, setPurchaseDate] = useState(
        new Date().toISOString().slice(0, 10)
    );
    const [categoryName, setCategoryName] = useState("");
    const [notes, setNotes] = useState("");
    const [installments, setInstallments] = useState("1");
    const [billingMode, setBillingMode] = useState<InstallmentBillingMode>(
        InstallmentBillingMode.MonthlyByInstallment
    );
    const [splitType, setSplitType] = useState<SplitType>(SplitType.Equal);
    const [rows, setRows] = useState<ClientSplitRow[]>([]);
    const [saving, setSaving] = useState(false);

    // Quando usado fora de /groups/[id] (ex.: a partir de Transações), carrega os membros do grupo selecionado
    useEffect(() => {
        if (!isOpen || fixedMembers || !selectedGroupId) return;
        let cancelled = false;
        setLoadingGroup(true);
        apiRequest<SharedGroupDetail>(`/api/groups/${selectedGroupId}`)
            .then((g) => {
                if (!cancelled) setLoadedGroup(g);
            })
            .catch(() => {
                if (!cancelled) setLoadedGroup(null);
            })
            .finally(() => {
                if (!cancelled) setLoadingGroup(false);
            });
        return () => {
            cancelled = true;
        };
    }, [isOpen, fixedMembers, selectedGroupId]);

    // Inicializa formulário quando abre ou quando a transação de origem muda
    useEffect(() => {
        if (!isOpen) return;
        if (sourceTransaction) {
            setDescription(sourceTransaction.description);
            setAmountCents(sourceTransaction.amountCents);
            setAmountMode("total");
            setPurchaseDate(
                new Date(sourceTransaction.date).toISOString().slice(0, 10)
            );
            setCategoryName(sourceTransaction.categoryName ?? "");
            setInstallments("1");
        } else {
            setPurchaseDate((prev) => prev || new Date().toISOString().slice(0, 10));
        }
    }, [isOpen, sourceTransaction]);

    useEffect(() => {
        if (!isOpen || activeMembers.length === 0) return;
        setPaidByMemberId((prev) =>
            activeMembers.some((m) => m.id === prev)
                ? prev
                : effectiveCurrentMemberId ?? activeMembers[0].id
        );
        setRows(buildInitialRows(activeMembers));
    }, [isOpen, activeMembers, effectiveCurrentMemberId]);

    const parsedInstallments = Math.max(
        1,
        Math.min(48, Math.trunc(Number(installments) || 1))
    );
    const installmentBreakdown = calculateInstallmentBreakdown(
        amountCents,
        sourceTransaction ? 1 : parsedInstallments,
        amountMode
    );
    const totalCents = sourceTransaction
        ? sourceTransaction.amountCents
        : installmentBreakdown.totalAmountCents;
    const preview = useMemo(
        () => calculateSplitPreview(totalCents, splitType, rows, paidByMemberId),
        [totalCents, splitType, rows, paidByMemberId]
    );

    const hasDefaultWeights = activeMembers.some(
        (m) => m.defaultSplitWeight && m.defaultSplitWeight > 0
    );

    const applyGroupDefaultWeights = () => {
        setSplitType(SplitType.Shares);
        setRows((prev) =>
            prev.map((row) => {
                const member = activeMembers.find((m) => m.id === row.memberId);
                return {
                    ...row,
                    included: true,
                    shares: member?.defaultSplitWeight
                        ? String(member.defaultSplitWeight)
                        : "1",
                };
            })
        );
        toast.info("Pesos padrão do grupo aplicados!");
    };

    const updateRow = (memberId: number, patch: Partial<ClientSplitRow>) => {
        setRows((prev) =>
            prev.map((r) => (r.memberId === memberId ? { ...r, ...patch } : r))
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (saving || !selectedGroupId) return;

        if (!preview.valid) {
            toast.error(preview.error ?? "Verifique a divisão antes de salvar.");
            return;
        }

        const includedRows = rows.filter((r) => r.included);

        const splitsPayload = includedRows.map((r) => {
            if (splitType === SplitType.Equal) {
                return { memberId: r.memberId };
            }
            if (splitType === SplitType.ExactAmount) {
                return {
                    memberId: r.memberId,
                    exactAmountCents: r.exactCents ?? 0,
                };
            }
            if (splitType === SplitType.Percentage) {
                const pct = Number(r.percentage.replace(",", "."));
                return {
                    memberId: r.memberId,
                    percentageBasisPoints: Math.round(pct * 100),
                };
            }
            return {
                memberId: r.memberId,
                shares: Number(r.shares.replace(",", ".")),
            };
        });

        try {
            setSaving(true);
            const installmentsNum = Math.max(1, Number(installments) || 1);

            await apiRequest(`/api/groups/${selectedGroupId}/expenses`, {
                method: "POST",
                body: JSON.stringify({
                    paidByMemberId,
                    description: description.trim(),
                    totalAmountCents: sourceTransaction
                        ? sourceTransaction.amountCents
                        : totalCents,
                    purchaseDate,
                    firstBillingDate: purchaseDate,
                    categoryName: categoryName.trim() || null,
                    splitType,
                    installments: sourceTransaction ? 1 : installmentsNum,
                    installmentBillingMode: billingMode,
                    sourceTransactionId:
                        sourceTransaction && sourceTransaction.kind !== "creditCardExpense"
                            ? sourceTransaction.id
                            : null,
                    sourceCreditCardExpenseId:
                        sourceTransaction && sourceTransaction.kind === "creditCardExpense"
                            ? sourceTransaction.id
                            : null,
                    includeAllSourceInstallments: true,
                    notes: notes.trim() || null,
                    splits: splitsPayload,
                }),
            });

            toast.success("Despesa compartilhada registrada!");
            setDescription("");
            setAmountCents(0);
            setAmountMode("total");
            setCategoryName("");
            setNotes("");
            setInstallments("1");
            setOpen(false);
            onCreated?.();
        } catch (err) {
            toast.error(
                err instanceof Error
                    ? err.message
                    : "Erro ao lançar despesa compartilhada."
            );
        } finally {
            setSaving(false);
        }
    };

    const showInstallmentBillingOptions =
        parsedInstallments > 1 || Boolean(sourceTransaction?.isInstallment);

    return (
        <Dialog open={isOpen} onOpenChange={setOpen}>
            {trigger !== undefined ? (
                trigger ? (
                    <DialogTrigger asChild>{trigger}</DialogTrigger>
                ) : null
            ) : (
                <DialogTrigger asChild>
                    <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        Nova Despesa Compartilhada
                    </Button>
                </DialogTrigger>
            )}

            <DialogContent className="sm:max-w-2xl max-h-[92vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>
                        {sourceTransaction
                            ? sourceTransaction.kind === "creditCardExpense"
                                ? "Dividir Compra do Cartão em um Grupo"
                                : "Dividir Transação em um Grupo"
                            : "Nova Despesa Compartilhada"}
                    </DialogTitle>
                    <DialogDescription>
                        Escolha quem pagou, o modo de divisão e confira o cálculo exato em centavos antes de salvar.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {!fixedGroupId && availableGroups && (
                        <div className="space-y-2">
                            <Label>Grupo</Label>
                            <Select
                                value={selectedGroupId ? String(selectedGroupId) : ""}
                                onValueChange={(v) => setSelectedGroupId(Number(v))}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione um grupo" />
                                </SelectTrigger>
                                <SelectContent>
                                    {availableGroups.map((g) => (
                                        <SelectItem key={g.id} value={String(g.id)}>
                                            {g.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="exp-desc">Descrição</Label>
                            <Input
                                id="exp-desc"
                                placeholder="Ex.: Supermercado do mês"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                                maxLength={100}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="exp-amount">
                                {!sourceTransaction &&
                                parsedInstallments > 1 &&
                                amountMode === "installment"
                                    ? "Valor da parcela"
                                    : "Valor total"}
                            </Label>
                            <CurrencyInput
                                id="exp-amount"
                                valueCents={
                                    sourceTransaction
                                        ? sourceTransaction.amountCents
                                        : amountCents
                                }
                                onValueChange={setAmountCents}
                                disabled={Boolean(sourceTransaction)}
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label>Quem pagou?</Label>
                            <Select
                                value={paidByMemberId ? String(paidByMemberId) : ""}
                                onValueChange={(v) => setPaidByMemberId(Number(v))}
                                disabled={loadingGroup || activeMembers.length === 0}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                    {activeMembers.map((m) => (
                                        <SelectItem key={m.id} value={String(m.id)}>
                                            {m.displayName}
                                            {m.isOffline ? " (offline)" : ""}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="exp-date">Data da compra</Label>
                            <Input
                                id="exp-date"
                                type="date"
                                value={purchaseDate}
                                onChange={(e) => setPurchaseDate(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="exp-cat">Categoria (opcional)</Label>
                            <Input
                                id="exp-cat"
                                placeholder="Ex.: Alimentação"
                                value={categoryName}
                                onChange={(e) => setCategoryName(e.target.value)}
                                maxLength={50}
                            />
                        </div>
                    </div>

                    {!sourceTransaction && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="exp-inst">Parcelas</Label>
                                <Input
                                    id="exp-inst"
                                    type="number"
                                    min={1}
                                    max={48}
                                    value={installments}
                                    onChange={(e) => setInstallments(e.target.value)}
                                />
                            </div>

                            {showInstallmentBillingOptions && (
                                <div className="space-y-2">
                                    <Label>Cobrança no saldo do grupo</Label>
                                    <Select
                                        value={String(billingMode)}
                                        onValueChange={(v) =>
                                            setBillingMode(
                                                Number(v) as InstallmentBillingMode
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem
                                                value={String(
                                                    InstallmentBillingMode.MonthlyByInstallment
                                                )}
                                            >
                                                Mês a mês (conforme vencem)
                                            </SelectItem>
                                            <SelectItem
                                                value={String(
                                                    InstallmentBillingMode.UpfrontFullAmount
                                                )}
                                            >
                                                Valor cheio de uma vez
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                        </div>
                    )}

                    {!sourceTransaction && parsedInstallments > 1 && (
                        <div className="space-y-2">
                            <div className="grid grid-cols-2 gap-1 rounded-md bg-muted p-1">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={
                                        amountMode === "total" ? "default" : "ghost"
                                    }
                                    className="h-7 text-xs"
                                    onClick={() => setAmountMode("total")}
                                >
                                    Valor total
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={
                                        amountMode === "installment"
                                            ? "default"
                                            : "ghost"
                                    }
                                    className="h-7 text-xs"
                                    onClick={() => setAmountMode("installment")}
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

                    {/* Seção de Divisão Inteligente */}
                    <div className="space-y-3 rounded-lg border p-4 bg-muted/15">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <Label className="text-sm font-semibold">
                                Como dividir esta compra?
                            </Label>
                            {hasDefaultWeights && (
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="secondary"
                                    onClick={applyGroupDefaultWeights}
                                >
                                    <Scale className="mr-1.5 h-3.5 w-3.5" />
                                    Aplicar pesos padrão do grupo
                                </Button>
                            )}
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {(
                                [
                                    SplitType.Equal,
                                    SplitType.Percentage,
                                    SplitType.ExactAmount,
                                    SplitType.Shares,
                                ] as SplitType[]
                            ).map((mode) => (
                                <Button
                                    key={mode}
                                    type="button"
                                    size="sm"
                                    variant={splitType === mode ? "default" : "outline"}
                                    onClick={() => setSplitType(mode)}
                                    className="w-full"
                                >
                                    {SPLIT_TYPE_LABELS[mode]}
                                </Button>
                            ))}
                        </div>

                        <div className="space-y-2 pt-2">
                            {loadingGroup ? (
                                <p className="text-sm text-muted-foreground">
                                    Carregando membros...
                                </p>
                            ) : (
                                rows.map((row) => {
                                    const member = activeMembers.find(
                                        (m) => m.id === row.memberId
                                    );
                                    if (!member) return null;
                                    const shareCents =
                                        preview.amountsByMember[row.memberId] ?? 0;

                                    return (
                                        <div
                                            key={row.memberId}
                                            className={cn(
                                                "flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 bg-background",
                                                !row.included && "opacity-50"
                                            )}
                                        >
                                            <label className="flex items-center gap-2 cursor-pointer min-w-[140px]">
                                                <input
                                                    type="checkbox"
                                                    className="h-4 w-4 rounded border-input accent-primary"
                                                    checked={row.included}
                                                    onChange={(e) =>
                                                        updateRow(row.memberId, {
                                                            included: e.target.checked,
                                                        })
                                                    }
                                                />
                                                <span className="text-sm font-medium">
                                                    {member.displayName}
                                                </span>
                                                {member.isOffline && (
                                                    <Badge variant="outline" className="text-[10px]">
                                                        Offline
                                                    </Badge>
                                                )}
                                            </label>

                                            <div className="flex items-center gap-3">
                                                {row.included &&
                                                    splitType === SplitType.Percentage && (
                                                        <div className="flex items-center gap-1">
                                                            <Input
                                                                className="w-20 h-8 text-right"
                                                                value={row.percentage}
                                                                onChange={(e) =>
                                                                    updateRow(row.memberId, {
                                                                        percentage: e.target.value,
                                                                    })
                                                                }
                                                            />
                                                            <span className="text-xs text-muted-foreground">
                                                                %
                                                            </span>
                                                        </div>
                                                    )}

                                                {row.included &&
                                                    splitType === SplitType.ExactAmount && (
                                                        <CurrencyInput
                                                            className="w-36 h-8 text-right"
                                                            aria-label={`Valor exato de ${member.displayName}`}
                                                            valueCents={row.exactCents ?? 0}
                                                            onValueChange={(cents) =>
                                                                updateRow(row.memberId, {
                                                                    exactCents: cents,
                                                                })
                                                            }
                                                        />
                                                    )}

                                                {row.included &&
                                                    splitType === SplitType.Shares && (
                                                        <div className="flex items-center gap-1">
                                                            <Input
                                                                className="w-20 h-8 text-right"
                                                                value={row.shares}
                                                                onChange={(e) =>
                                                                    updateRow(row.memberId, {
                                                                        shares: e.target.value,
                                                                    })
                                                                }
                                                            />
                                                            <span className="text-xs text-muted-foreground">
                                                                cotas
                                                            </span>
                                                        </div>
                                                    )}

                                                <span className="min-w-[90px] text-right text-sm font-semibold tabular-nums">
                                                    {row.included
                                                        ? formatCurrency(shareCents)
                                                        : "R$ 0,00"}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        <div
                            className={cn(
                                "flex items-center justify-between rounded-md px-3 py-2 text-xs font-medium",
                                preview.valid
                                    ? "bg-emerald-100/70 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                                    : "bg-amber-100/80 text-amber-900 dark:bg-amber-950/50 dark:text-amber-300"
                            )}
                        >
                            <span className="flex items-center gap-1.5">
                                {preview.valid ? (
                                    <CheckCircle2 className="h-4 w-4" />
                                ) : (
                                    <AlertCircle className="h-4 w-4" />
                                )}
                                {preview.valid
                                    ? "Divisão fechada nos centavos exatos!"
                                    : preview.error}
                            </span>
                            <span className="tabular-nums">
                                Total: {formatCurrency(preview.totalAssignedCents)}
                            </span>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="exp-notes">Observações (opcional)</Label>
                        <Textarea
                            id="exp-notes"
                            rows={2}
                            maxLength={300}
                            placeholder="Ex.: Compramos no Atacadão, itens extras inclusos"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOpen(false)}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            disabled={saving || !preview.valid || !selectedGroupId}
                        >
                            {saving ? "Salvando..." : "Registrar Despesa"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
