"use client";

import { useState } from "react";
import {
    ArrowDownCircle,
    ArrowUpCircle,
    PiggyBank,
    Plus,
    Target,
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
    GoalStatus,
    type GroupMember,
    type SharedAccount,
    type SharedGoal,
    type SharedGroupBudget,
} from "@/lib/types";
import { formatCurrency, cn } from "@/lib/utils";
import { apiRequest } from "@/features/groups/lib/api-client";
import {
    BUDGET_ALERT_META,
    formatMonthYear,
    formatShortDate,
    GOAL_STATUS_META,
} from "@/features/groups/lib/formatters";

interface GroupPlanningTabProps {
    groupId: number;
    month: number;
    year: number;
    budgets: SharedGroupBudget[];
    goals: SharedGoal[];
    jointAccounts: SharedAccount[];
    members: GroupMember[];
    isAdminOrOwner: boolean;
    isArchived: boolean;
    onChanged: () => Promise<void>;
}

export function GroupPlanningTab({
    groupId,
    month,
    year,
    budgets,
    goals,
    jointAccounts,
    isAdminOrOwner,
    isArchived,
    onChanged,
}: GroupPlanningTabProps) {
    // Criar orçamento
    const [budgetOpen, setBudgetOpen] = useState(false);
    const [budgetCategory, setBudgetCategory] = useState("");
    const [budgetLimitCents, setBudgetLimitCents] = useState(0);
    const [savingBudget, setSavingBudget] = useState(false);

    // Criar meta
    const [goalOpen, setGoalOpen] = useState(false);
    const [goalName, setGoalName] = useState("");
    const [goalTargetCents, setGoalTargetCents] = useState(0);
    const [goalDate, setGoalDate] = useState("");
    const [goalAccountId, setGoalAccountId] = useState("none");
    const [savingGoal, setSavingGoal] = useState(false);

    // Aporte / Resgate de meta
    const [movementModal, setMovementModal] = useState<{
        goal: SharedGoal;
        kind: "contribute" | "withdraw";
    } | null>(null);
    const [movementAmountCents, setMovementAmountCents] = useState(0);
    const [movementNote, setMovementNote] = useState("");
    const [savingMovement, setSavingMovement] = useState(false);

    const handleCreateBudget = async (e: React.FormEvent) => {
        e.preventDefault();
        if (budgetLimitCents <= 0) {
            toast.error("Informe um limite maior que zero.");
            return;
        }
        try {
            setSavingBudget(true);
            await apiRequest(`/api/groups/${groupId}/budgets`, {
                method: "POST",
                body: JSON.stringify({
                    categoryName: budgetCategory.trim() || null,
                    month,
                    year,
                    limitCents: budgetLimitCents,
                }),
            });
            toast.success("Orçamento do grupo criado!");
            setBudgetCategory("");
            setBudgetLimitCents(0);
            setBudgetOpen(false);
            await onChanged();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao criar orçamento.");
        } finally {
            setSavingBudget(false);
        }
    };

    const handleDeleteBudget = async (budgetId: number) => {
        try {
            await apiRequest(`/api/groups/${groupId}/budgets/${budgetId}`, {
                method: "DELETE",
            });
            toast.info("Orçamento removido.");
            await onChanged();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao remover.");
        }
    };

    const handleCreateGoal = async (e: React.FormEvent) => {
        e.preventDefault();
        if (goalTargetCents <= 0) {
            toast.error("Informe um valor alvo maior que zero.");
            return;
        }
        try {
            setSavingGoal(true);
            await apiRequest(`/api/groups/${groupId}/goals`, {
                method: "POST",
                body: JSON.stringify({
                    name: goalName.trim(),
                    targetAmountCents: goalTargetCents,
                    targetDate: goalDate || null,
                    linkedAccountId:
                        goalAccountId !== "none" ? Number(goalAccountId) : null,
                }),
            });
            toast.success("Meta / caixinha da família criada!");
            setGoalName("");
            setGoalTargetCents(0);
            setGoalDate("");
            setGoalAccountId("none");
            setGoalOpen(false);
            await onChanged();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao criar meta.");
        } finally {
            setSavingGoal(false);
        }
    };

    const handleSubmitMovement = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!movementModal) return;
        if (movementAmountCents <= 0) {
            toast.error("Informe um valor maior que zero.");
            return;
        }
        try {
            setSavingMovement(true);
            const suffix =
                movementModal.kind === "contribute"
                    ? "contributions"
                    : "withdrawals";
            await apiRequest(
                `/api/groups/${groupId}/goals/${movementModal.goal.id}/${suffix}`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        amountCents: movementAmountCents,
                        note: movementNote.trim() || null,
                    }),
                }
            );
            toast.success(
                movementModal.kind === "contribute"
                    ? "Aporte registrado na meta!"
                    : "Resgate registrado na meta!"
            );
            setMovementModal(null);
            setMovementAmountCents(0);
            setMovementNote("");
            await onChanged();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao registrar.");
        } finally {
            setSavingMovement(false);
        }
    };

    const handleCancelGoal = async (goalId: number) => {
        try {
            await apiRequest(`/api/groups/${groupId}/goals/${goalId}/cancel`, {
                method: "PATCH",
            });
            toast.info("Meta cancelada.");
            await onChanged();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao cancelar meta.");
        }
    };

    return (
        <div className="space-y-8">
            {/* ORÇAMENTOS COMPARTILHADOS */}
            <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-base font-semibold flex items-center gap-2 capitalize">
                            <Target className="h-4 w-4" />
                            Orçamentos da Casa — {formatMonthYear(month, year)}
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            Defina tetos mensais (geral ou por categoria) e acompanhe alertas automáticos de 80% e 100%.
                        </p>
                    </div>
                    {isAdminOrOwner && !isArchived && (
                        <Button size="sm" onClick={() => setBudgetOpen(true)}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            Novo Orçamento
                        </Button>
                    )}
                </div>

                {budgets.length === 0 ? (
                    <Card className="border-dashed">
                        <CardContent className="py-8 text-center text-sm text-muted-foreground">
                            Nenhum orçamento definido para {formatMonthYear(month, year)}.
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {budgets.map((b) => {
                            const alert =
                                BUDGET_ALERT_META[b.alertLevel] ??
                                BUDGET_ALERT_META.Ok;
                            return (
                                <Card key={b.id}>
                                    <CardHeader className="pb-2 flex flex-row items-start justify-between gap-2 space-y-0">
                                        <div>
                                            <CardTitle className="text-sm font-semibold">
                                                {b.isGeneralBudget
                                                    ? "Orçamento Geral do Grupo"
                                                    : b.categoryName}
                                            </CardTitle>
                                            <CardDescription className="text-xs mt-0.5">
                                                Limite: {formatCurrency(b.limitCents)}
                                            </CardDescription>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <span
                                                className={cn(
                                                    "rounded-full px-2 py-0.5 text-[10px] font-medium",
                                                    alert.badgeClass
                                                )}
                                            >
                                                {alert.label}
                                            </span>
                                            {isAdminOrOwner && !isArchived && (
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    className="h-7 w-7 text-destructive"
                                                    onClick={() => handleDeleteBudget(b.id)}
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </Button>
                                            )}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-2">
                                        <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                                            <div
                                                className={cn(
                                                    "h-full rounded-full transition-all",
                                                    alert.barClass
                                                )}
                                                style={{
                                                    width: `${Math.min(100, b.usagePercentage)}%`,
                                                }}
                                            />
                                        </div>
                                        <div className="flex justify-between text-xs tabular-nums">
                                            <span>
                                                Gasto:{" "}
                                                <strong>{formatCurrency(b.spentCents)}</strong> (
                                                {b.usagePercentage}%)
                                            </span>
                                            <span
                                                className={
                                                    b.remainingCents < 0
                                                        ? "text-rose-600 font-semibold"
                                                        : "text-muted-foreground"
                                                }
                                            >
                                                {b.remainingCents >= 0
                                                    ? `Resta ${formatCurrency(b.remainingCents)}`
                                                    : `Excedeu ${formatCurrency(-b.remainingCents)}`}
                                            </span>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* METAS / CAIXINHAS DA FAMÍLIA */}
            <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-base font-semibold flex items-center gap-2">
                            <PiggyBank className="h-4 w-4" />
                            Metas &amp; Caixinhas da Família ({goals.length})
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            Junte dinheiro em conjunto (ex.: Viagem, Reserva da Casa, Carro) acompanhando quanto cada membro aportou.
                        </p>
                    </div>
                    {!isArchived && (
                        <Button size="sm" onClick={() => setGoalOpen(true)}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            Nova Meta da Família
                        </Button>
                    )}
                </div>

                {goals.length === 0 ? (
                    <Card className="border-dashed">
                        <CardContent className="py-8 text-center text-sm text-muted-foreground">
                            Nenhuma meta familiar criada ainda.
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        {goals.map((g) => {
                            const statusMeta = GOAL_STATUS_META[g.status];
                            return (
                                <Card key={g.id}>
                                    <CardHeader className="pb-3">
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <CardTitle className="text-base">
                                                    {g.name}
                                                </CardTitle>
                                                <CardDescription className="text-xs mt-0.5">
                                                    Alvo: {formatCurrency(g.targetAmountCents)}
                                                    {g.targetDate
                                                        ? ` • Prazo: ${formatShortDate(g.targetDate)}`
                                                        : ""}
                                                </CardDescription>
                                            </div>
                                            <span
                                                className={cn(
                                                    "rounded-full px-2.5 py-0.5 text-xs font-medium",
                                                    statusMeta.className
                                                )}
                                            >
                                                {statusMeta.label}
                                            </span>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-1.5">
                                            <div className="flex justify-between text-xs tabular-nums">
                                                <span className="font-semibold">
                                                    {formatCurrency(g.currentAmountCents)}
                                                </span>
                                                <span className="text-muted-foreground">
                                                    {g.progressPercentage}% concluído
                                                </span>
                                            </div>
                                            <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                                                <div
                                                    className="h-full rounded-full bg-emerald-500 transition-all"
                                                    style={{
                                                        width: `${Math.min(100, g.progressPercentage)}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>

                                        {g.byMember.length > 0 && (
                                            <div className="space-y-1.5">
                                                <p className="text-xs font-medium text-muted-foreground">
                                                    Contribuições por membro
                                                </p>
                                                <div className="flex flex-wrap gap-2">
                                                    {g.byMember.map((m, idx) => (
                                                        <Badge
                                                            key={idx}
                                                            variant="secondary"
                                                            className="font-normal tabular-nums"
                                                        >
                                                            {m.memberName}:{" "}
                                                            <strong className="ml-1">
                                                                {formatCurrency(
                                                                    m.netContributedCents
                                                                )}
                                                            </strong>
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {!isArchived &&
                                            g.status !== GoalStatus.Cancelled && (
                                                <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t">
                                                    <Button
                                                        size="sm"
                                                        onClick={() => {
                                                            setMovementAmountCents(0);
                                                            setMovementNote("");
                                                            setMovementModal({
                                                                goal: g,
                                                                kind: "contribute",
                                                            });
                                                        }}
                                                    >
                                                        <ArrowUpCircle className="mr-1.5 h-3.5 w-3.5" />
                                                        Aportar
                                                    </Button>
                                                    {g.currentAmountCents > 0 && (
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => {
                                                                setMovementAmountCents(0);
                                                                setMovementNote("");
                                                                setMovementModal({
                                                                    goal: g,
                                                                    kind: "withdraw",
                                                                });
                                                            }}
                                                        >
                                                            <ArrowDownCircle className="mr-1.5 h-3.5 w-3.5" />
                                                            Resgatar
                                                        </Button>
                                                    )}
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="text-destructive"
                                                        onClick={() => handleCancelGoal(g.id)}
                                                    >
                                                        Cancelar
                                                    </Button>
                                                </div>
                                            )}
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* Modal Novo Orçamento */}
            <Dialog open={budgetOpen} onOpenChange={setBudgetOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Novo Orçamento Compartilhado</DialogTitle>
                        <DialogDescription>
                            Competência: {formatMonthYear(month, year)}. Deixe a categoria vazia para definir o teto geral do grupo.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateBudget} className="space-y-4">
                        <div className="space-y-2">
                            <Label>Categoria (opcional — vazio = geral)</Label>
                            <Input
                                placeholder="Ex.: Supermercado, Moradia, Lazer"
                                value={budgetCategory}
                                onChange={(e) => setBudgetCategory(e.target.value)}
                                maxLength={50}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="group-budget-limit">Limite mensal</Label>
                            <CurrencyInput
                                id="group-budget-limit"
                                valueCents={budgetLimitCents}
                                onValueChange={setBudgetLimitCents}
                                required
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setBudgetOpen(false)}
                            >
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={savingBudget}>
                                {savingBudget ? "Salvando..." : "Criar Orçamento"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Nova Meta */}
            <Dialog open={goalOpen} onOpenChange={setGoalOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Nova Meta / Caixinha da Família</DialogTitle>
                        <DialogDescription>
                            Todos os membros poderão realizar aportes e acompanhar o progresso juntos.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateGoal} className="space-y-4">
                        <div className="space-y-2">
                            <Label>Nome da meta</Label>
                            <Input
                                placeholder="Ex.: Viagem de Férias 2027"
                                value={goalName}
                                onChange={(e) => setGoalName(e.target.value)}
                                required
                                maxLength={100}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <Label htmlFor="group-goal-target">Valor alvo</Label>
                                <CurrencyInput
                                    id="group-goal-target"
                                    valueCents={goalTargetCents}
                                    onValueChange={setGoalTargetCents}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Prazo (opcional)</Label>
                                <Input
                                    type="date"
                                    value={goalDate}
                                    onChange={(e) => setGoalDate(e.target.value)}
                                />
                            </div>
                        </div>
                        {jointAccounts.length > 0 && (
                            <div className="space-y-2">
                                <Label>Conta conjunta vinculada (opcional)</Label>
                                <Select
                                    value={goalAccountId}
                                    onValueChange={setGoalAccountId}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Nenhuma</SelectItem>
                                        {jointAccounts
                                            .filter((a) => a.isActive)
                                            .map((a) => (
                                                <SelectItem key={a.id} value={String(a.id)}>
                                                    {a.name}
                                                </SelectItem>
                                            ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setGoalOpen(false)}
                            >
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={savingGoal}>
                                {savingGoal ? "Criando..." : "Criar Meta"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Aporte / Resgate */}
            <Dialog
                open={Boolean(movementModal)}
                onOpenChange={(o) => !o && setMovementModal(null)}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {movementModal?.kind === "contribute"
                                ? `Aportar em "${movementModal.goal.name}"`
                                : `Resgatar de "${movementModal?.goal.name}"`}
                        </DialogTitle>
                        <DialogDescription>
                            Saldo atual:{" "}
                            {movementModal
                                ? formatCurrency(movementModal.goal.currentAmountCents)
                                : ""}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmitMovement} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="group-mov-amount">Valor</Label>
                            <CurrencyInput
                                id="group-mov-amount"
                                valueCents={movementAmountCents}
                                onValueChange={setMovementAmountCents}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Observação (opcional)</Label>
                            <Input
                                placeholder="Ex.: 13º salário / sobra do mês"
                                value={movementNote}
                                onChange={(e) => setMovementNote(e.target.value)}
                                maxLength={200}
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setMovementModal(null)}
                            >
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={savingMovement}>
                                {savingMovement ? "Salvando..." : "Confirmar"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
