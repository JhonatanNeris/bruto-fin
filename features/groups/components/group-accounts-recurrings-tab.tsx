"use client";

import { useState } from "react";
import {
    Archive,
    ArrowDownLeft,
    ArrowUpRight,
    Landmark,
    Pause,
    Play,
    Plus,
    Repeat,
    Sparkles,
    Trash2,
} from "lucide-react";
import { toast } from "sonner";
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
    RecurrenceFrequency,
    SplitType,
    TransactionType,
    type GroupMember,
    type SharedAccount,
    type SharedAccountTransaction,
    type SharedRecurringExpense,
} from "@/lib/types";
import { formatCurrency, cn } from "@/lib/utils";
import { apiRequest } from "@/features/groups/lib/api-client";
import {
    formatShortDate,
    RECURRENCE_FREQUENCY_LABELS,
    SPLIT_TYPE_LABELS,
} from "@/features/groups/lib/formatters";

interface GroupAccountsRecurringsTabProps {
    groupId: number;
    jointAccounts: SharedAccount[];
    recurrings: SharedRecurringExpense[];
    activeMembers: GroupMember[];
    currentMemberId: number;
    isAdminOrOwner: boolean;
    isArchived: boolean;
    onChanged: () => Promise<void>;
}

export function GroupAccountsRecurringsTab({
    groupId,
    jointAccounts,
    recurrings,
    activeMembers,
    currentMemberId,
    isAdminOrOwner,
    isArchived,
    onChanged,
}: GroupAccountsRecurringsTabProps) {
    // Conta conjunta: criar
    const [accountOpen, setAccountOpen] = useState(false);
    const [accName, setAccName] = useState("");
    const [accType, setAccType] = useState("Conta Corrente Conjunta");
    const [accInitialCents, setAccInitialCents] = useState(0);
    const [savingAcc, setSavingAcc] = useState(false);

    // Conta conjunta: movimentação e extrato
    const [txModalAccount, setTxModalAccount] = useState<SharedAccount | null>(
        null
    );
    const [txList, setTxList] = useState<SharedAccountTransaction[]>([]);
    const [txDesc, setTxDesc] = useState("");
    const [txType, setTxType] = useState<TransactionType>(TransactionType.Income);
    const [txAmountCents, setTxAmountCents] = useState(0);
    const [savingTx, setSavingTx] = useState(false);

    // Recorrência compartilhada: criar
    const [recOpen, setRecOpen] = useState(false);
    const [recDesc, setRecDesc] = useState("");
    const [recCategory, setRecCategory] = useState("");
    const [recAmountCents, setRecAmountCents] = useState(0);
    const [recPaidBy, setRecPaidBy] = useState<number>(currentMemberId);
    const [recFreq, setRecFreq] = useState<RecurrenceFrequency>(
        RecurrenceFrequency.Monthly
    );
    const [recSplitMode, setRecSplitMode] = useState<"equal" | "weights">(
        "equal"
    );
    const [recStartDate, setRecStartDate] = useState(
        new Date().toISOString().slice(0, 10)
    );
    const [savingRec, setSavingRec] = useState(false);
    const [generating, setGenerating] = useState(false);

    const handleCreateAccount = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setSavingAcc(true);
            await apiRequest(`/api/groups/${groupId}/accounts`, {
                method: "POST",
                body: JSON.stringify({
                    name: accName.trim(),
                    type: accType.trim(),
                    initialBalanceCents: accInitialCents,
                }),
            });
            toast.success("Conta conjunta criada!");
            setAccName("");
            setAccInitialCents(0);
            setAccountOpen(false);
            await onChanged();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao criar conta.");
        } finally {
            setSavingAcc(false);
        }
    };

    const handleToggleAccountArchive = async (acc: SharedAccount) => {
        try {
            const action = acc.isActive ? "archive" : "restore";
            await apiRequest(`/api/groups/${groupId}/accounts/${acc.id}/${action}`, {
                method: "PATCH",
            });
            toast.info(acc.isActive ? "Conta arquivada." : "Conta restaurada.");
            await onChanged();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao atualizar conta.");
        }
    };

    const openAccountLedger = async (acc: SharedAccount) => {
        setTxModalAccount(acc);
        setTxDesc("");
        setTxAmountCents(0);
        try {
            const res = await apiRequest<{ items: SharedAccountTransaction[] }>(
                `/api/groups/${groupId}/accounts/${acc.id}/transactions?take=30`
            );
            setTxList(res.items);
        } catch {
            setTxList([]);
        }
    };

    const handleAddAccountTx = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!txModalAccount) return;
        if (txAmountCents <= 0) {
            toast.error("Informe um valor maior que zero.");
            return;
        }
        try {
            setSavingTx(true);
            await apiRequest(
                `/api/groups/${groupId}/accounts/${txModalAccount.id}/transactions`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        description: txDesc.trim(),
                        type: txType,
                        amountCents: txAmountCents,
                    }),
                }
            );
            toast.success("Movimentação registrada na conta conjunta!");
            setTxDesc("");
            setTxAmountCents(0);
            await onChanged();
            const res = await apiRequest<{ items: SharedAccountTransaction[] }>(
                `/api/groups/${groupId}/accounts/${txModalAccount.id}/transactions?take=30`
            );
            setTxList(res.items);
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao movimentar.");
        } finally {
            setSavingTx(false);
        }
    };

    const handleCreateRecurring = async (e: React.FormEvent) => {
        e.preventDefault();
        if (recAmountCents <= 0) {
            toast.error("Informe um valor maior que zero.");
            return;
        }
        const splitType =
            recSplitMode === "weights" ? SplitType.Shares : SplitType.Equal;
        const splits = activeMembers.map((m) =>
            splitType === SplitType.Shares
                ? { memberId: m.id, shares: m.defaultSplitWeight ?? 1 }
                : { memberId: m.id }
        );

        try {
            setSavingRec(true);
            await apiRequest(`/api/groups/${groupId}/recurrings`, {
                method: "POST",
                body: JSON.stringify({
                    paidByMemberId: recPaidBy,
                    description: recDesc.trim(),
                    categoryName: recCategory.trim() || null,
                    amountCents: recAmountCents,
                    splitType,
                    frequency: recFreq,
                    startDate: recStartDate,
                    splits,
                }),
            });
            toast.success("Conta fixa compartilhada criada!");
            setRecDesc("");
            setRecCategory("");
            setRecAmountCents(0);
            setRecOpen(false);
            await onChanged();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao criar recorrência.");
        } finally {
            setSavingRec(false);
        }
    };

    const handleGenerateDue = async () => {
        try {
            setGenerating(true);
            const res = await apiRequest<{ generatedCount: number }>(
                `/api/groups/${groupId}/recurrings/generate-due`,
                { method: "POST" }
            );
            if (res.generatedCount === 0) {
                toast.info("Nenhuma conta fixa vencida para gerar hoje.");
            } else {
                toast.success(
                    `${res.generatedCount} despesa(s) fixa(s) gerada(s) no grupo!`
                );
                await onChanged();
            }
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao gerar vencidas.");
        } finally {
            setGenerating(false);
        }
    };

    const handleToggleRecurring = async (rec: SharedRecurringExpense) => {
        try {
            const action = rec.isActive ? "pause" : "resume";
            await apiRequest(`/api/groups/${groupId}/recurrings/${rec.id}/${action}`, {
                method: "PATCH",
            });
            toast.info(rec.isActive ? "Recorrência pausada." : "Recorrência reativada.");
            await onChanged();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao atualizar.");
        }
    };

    const handleDeleteRecurring = async (recId: number) => {
        try {
            await apiRequest(`/api/groups/${groupId}/recurrings/${recId}`, {
                method: "DELETE",
            });
            toast.info("Conta fixa removida.");
            await onChanged();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao remover.");
        }
    };

    return (
        <div className="space-y-8">
            {/* CONTAS CONJUNTAS */}
            <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-base font-semibold flex items-center gap-2">
                            <Landmark className="h-4 w-4" />
                            Contas Conjuntas da Casa ({jointAccounts.length})
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            Contas compartilhadas visíveis e movimentáveis por todos os membros ativos do grupo.
                        </p>
                    </div>
                    {isAdminOrOwner && !isArchived && (
                        <Button size="sm" onClick={() => setAccountOpen(true)}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            Nova Conta Conjunta
                        </Button>
                    )}
                </div>

                {jointAccounts.length === 0 ? (
                    <Card className="border-dashed">
                        <CardContent className="py-8 text-center text-sm text-muted-foreground">
                            Nenhuma conta conjunta cadastrada ainda.
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {jointAccounts.map((acc) => (
                            <Card
                                key={acc.id}
                                className={cn(!acc.isActive && "opacity-65")}
                            >
                                <CardHeader className="pb-2">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <CardTitle className="text-base">
                                                {acc.name}
                                            </CardTitle>
                                            <CardDescription className="text-xs">
                                                {acc.type}
                                            </CardDescription>
                                        </div>
                                        {!acc.isActive && (
                                            <Badge variant="secondary">Arquivada</Badge>
                                        )}
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <p
                                        className={cn(
                                            "text-xl font-bold tabular-nums",
                                            acc.currentBalanceCents < 0 && "text-rose-600"
                                        )}
                                    >
                                        {formatCurrency(acc.currentBalanceCents)}
                                    </p>
                                    <div className="flex items-center justify-between gap-2 pt-2 border-t">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => openAccountLedger(acc)}
                                        >
                                            Extrato / Movimentar
                                        </Button>
                                        {isAdminOrOwner && !isArchived && (
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                className="h-8 w-8"
                                                onClick={() =>
                                                    handleToggleAccountArchive(acc)
                                                }
                                                title={
                                                    acc.isActive
                                                        ? "Arquivar conta"
                                                        : "Restaurar conta"
                                                }
                                            >
                                                <Archive className="h-4 w-4" />
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </section>

            {/* RECORRÊNCIAS COMPARTILHADAS */}
            <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-base font-semibold flex items-center gap-2">
                            <Repeat className="h-4 w-4" />
                            Contas Fixas Recorrentes ({recurrings.length})
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            Aluguel, condomínio, internet e assinaturas com regra de divisão automática.
                        </p>
                    </div>
                    {!isArchived && (
                        <div className="flex flex-wrap gap-2">
                            <Button
                                size="sm"
                                variant="outline"
                                disabled={generating}
                                onClick={handleGenerateDue}
                            >
                                <Sparkles className="mr-1.5 h-4 w-4" />
                                {generating ? "Gerando..." : "Gerar vencidas agora"}
                            </Button>
                            <Button size="sm" onClick={() => setRecOpen(true)}>
                                <Plus className="mr-1.5 h-4 w-4" />
                                Nova Conta Fixa
                            </Button>
                        </div>
                    )}
                </div>

                {recurrings.length === 0 ? (
                    <Card className="border-dashed">
                        <CardContent className="py-8 text-center text-sm text-muted-foreground">
                            Nenhuma conta fixa recorrente configurada ainda.
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-3">
                        {recurrings.map((rec) => (
                            <Card
                                key={rec.id}
                                className={cn(!rec.isActive && "opacity-65")}
                            >
                                <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-semibold text-sm">
                                                {rec.description}
                                            </span>
                                            <Badge variant="outline">
                                                {RECURRENCE_FREQUENCY_LABELS[rec.frequency]}
                                            </Badge>
                                            <Badge variant="secondary">
                                                {SPLIT_TYPE_LABELS[rec.splitType]}
                                            </Badge>
                                            {rec.categoryName && (
                                                <Badge variant="outline">
                                                    {rec.categoryName}
                                                </Badge>
                                            )}
                                            {!rec.isActive && (
                                                <Badge variant="secondary">Pausada</Badge>
                                            )}
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            Pago por {rec.paidByMemberName} • Próxima ocorrência:{" "}
                                            <strong>
                                                {formatShortDate(rec.nextOccurrenceDate)}
                                            </strong>{" "}
                                            • {rec.splits.length} participante(s)
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <span className="text-base font-bold tabular-nums mr-2">
                                            {formatCurrency(rec.amountCents)}
                                        </span>
                                        {!isArchived && (
                                            <>
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    className="h-8 w-8"
                                                    onClick={() =>
                                                        handleToggleRecurring(rec)
                                                    }
                                                    title={
                                                        rec.isActive
                                                            ? "Pausar"
                                                            : "Reativar"
                                                    }
                                                >
                                                    {rec.isActive ? (
                                                        <Pause className="h-4 w-4" />
                                                    ) : (
                                                        <Play className="h-4 w-4" />
                                                    )}
                                                </Button>
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    className="h-8 w-8 text-destructive"
                                                    onClick={() =>
                                                        handleDeleteRecurring(rec.id)
                                                    }
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </section>

            {/* Modal Nova Conta Conjunta */}
            <Dialog open={accountOpen} onOpenChange={setAccountOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Nova Conta Conjunta</DialogTitle>
                        <DialogDescription>
                            Ideal para conta bancária compartilhada do casal ou caixinha em dinheiro da casa.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateAccount} className="space-y-4">
                        <div className="space-y-2">
                            <Label>Nome da conta</Label>
                            <Input
                                placeholder="Ex.: Conta Conjunta Nubank"
                                value={accName}
                                onChange={(e) => setAccName(e.target.value)}
                                required
                                maxLength={100}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Tipo</Label>
                            <Input
                                placeholder="Ex.: Conta Corrente Conjunta"
                                value={accType}
                                onChange={(e) => setAccType(e.target.value)}
                                required
                                maxLength={100}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="joint-acc-initial">Saldo inicial</Label>
                            <CurrencyInput
                                id="joint-acc-initial"
                                valueCents={accInitialCents}
                                onValueChange={setAccInitialCents}
                                allowNegative
                            />
                            <p className="text-[11px] text-muted-foreground">
                                Pressione &quot;-&quot; para informar saldo inicial negativo.
                            </p>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setAccountOpen(false)}
                            >
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={savingAcc}>
                                {savingAcc ? "Criando..." : "Criar Conta"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Extrato / Movimentar Conta Conjunta */}
            <Dialog
                open={Boolean(txModalAccount)}
                onOpenChange={(o) => !o && setTxModalAccount(null)}
            >
                <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{txModalAccount?.name}</DialogTitle>
                        <DialogDescription>
                            Registre aportes ou despesas nesta conta conjunta e consulte as últimas movimentações.
                        </DialogDescription>
                    </DialogHeader>

                    {txModalAccount?.isActive && !isArchived && (
                        <form
                            onSubmit={handleAddAccountTx}
                            className="space-y-3 rounded-lg border p-3 bg-muted/20"
                        >
                            <p className="text-xs font-semibold">Nova movimentação</p>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                <Input
                                    placeholder="Descrição"
                                    value={txDesc}
                                    onChange={(e) => setTxDesc(e.target.value)}
                                    required
                                    maxLength={100}
                                />
                                <Select
                                    value={String(txType)}
                                    onValueChange={(v) =>
                                        setTxType(Number(v) as TransactionType)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem
                                            value={String(TransactionType.Income)}
                                        >
                                            Entrada / Aporte
                                        </SelectItem>
                                        <SelectItem
                                            value={String(TransactionType.Expense)}
                                        >
                                            Saída / Pagamento
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <CurrencyInput
                                    aria-label="Valor da movimentação"
                                    valueCents={txAmountCents}
                                    onValueChange={setTxAmountCents}
                                    required
                                />
                            </div>
                            <Button size="sm" type="submit" disabled={savingTx}>
                                {savingTx ? "Lançando..." : "Lançar movimentação"}
                            </Button>
                        </form>
                    )}

                    <div className="space-y-2">
                        <p className="text-xs font-semibold text-muted-foreground">
                            Últimas movimentações
                        </p>
                        {txList.length === 0 ? (
                            <p className="text-sm text-muted-foreground py-4 text-center">
                                Nenhuma movimentação registrada ainda.
                            </p>
                        ) : (
                            txList.map((tx) => {
                                const isIn = tx.type === TransactionType.Income;
                                return (
                                    <div
                                        key={tx.id}
                                        className="flex items-center justify-between rounded-md border px-3 py-2 text-xs"
                                    >
                                        <div className="flex items-center gap-2">
                                            {isIn ? (
                                                <ArrowDownLeft className="h-4 w-4 text-emerald-600" />
                                            ) : (
                                                <ArrowUpRight className="h-4 w-4 text-rose-600" />
                                            )}
                                            <div>
                                                <p className="font-medium">
                                                    {tx.description}
                                                </p>
                                                <p className="text-muted-foreground">
                                                    {formatShortDate(tx.date)}
                                                    {tx.createdByName
                                                        ? ` • por ${tx.createdByName}`
                                                        : ""}
                                                </p>
                                            </div>
                                        </div>
                                        <span
                                            className={cn(
                                                "font-semibold tabular-nums",
                                                isIn
                                                    ? "text-emerald-600"
                                                    : "text-rose-600"
                                            )}
                                        >
                                            {isIn ? "+" : "-"}
                                            {formatCurrency(tx.amountCents)}
                                        </span>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Modal Nova Conta Fixa Recorrente */}
            <Dialog open={recOpen} onOpenChange={setRecOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Nova Conta Fixa Compartilhada</DialogTitle>
                        <DialogDescription>
                            Configure despesas recorrentes da casa para gerar lançamentos com 1 clique todo mês.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateRecurring} className="space-y-4">
                        <div className="space-y-2">
                            <Label>Descrição</Label>
                            <Input
                                placeholder="Ex.: Aluguel / Internet Fibra"
                                value={recDesc}
                                onChange={(e) => setRecDesc(e.target.value)}
                                required
                                maxLength={100}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <Label htmlFor="group-rec-amount">Valor</Label>
                                <CurrencyInput
                                    id="group-rec-amount"
                                    valueCents={recAmountCents}
                                    onValueChange={setRecAmountCents}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Categoria (opcional)</Label>
                                <Input
                                    placeholder="Ex.: Moradia"
                                    value={recCategory}
                                    onChange={(e) => setRecCategory(e.target.value)}
                                    maxLength={50}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <Label>Quem paga</Label>
                                <Select
                                    value={String(recPaidBy)}
                                    onValueChange={(v) => setRecPaidBy(Number(v))}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {activeMembers.map((m) => (
                                            <SelectItem key={m.id} value={String(m.id)}>
                                                {m.displayName}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Frequência</Label>
                                <Select
                                    value={String(recFreq)}
                                    onValueChange={(v) =>
                                        setRecFreq(Number(v) as RecurrenceFrequency)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(
                                            RECURRENCE_FREQUENCY_LABELS
                                        ).map(([k, label]) => (
                                            <SelectItem key={k} value={k}>
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <Label>Primeira data</Label>
                                <Input
                                    type="date"
                                    value={recStartDate}
                                    onChange={(e) => setRecStartDate(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Divisão padrão</Label>
                                <Select
                                    value={recSplitMode}
                                    onValueChange={(v) =>
                                        setRecSplitMode(v as "equal" | "weights")
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="equal">
                                            Igual entre todos
                                        </SelectItem>
                                        <SelectItem value="weights">
                                            Proporcional (pesos do grupo)
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setRecOpen(false)}
                            >
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={savingRec}>
                                {savingRec ? "Salvando..." : "Criar Conta Fixa"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
