"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowDownCircle,
    ArrowUpCircle,
    Ban,
    CheckCircle2,
    Pencil,
    PiggyBank,
    Plus,
    Target,
    Trash2,
} from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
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
import { CurrencyInput } from "@/components/ui/currency-input";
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
    type Account,
    type PersonalGoal,
} from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";
import { apiRequest } from "@/features/groups/lib/api-client";
import {
    formatShortDate,
    GOAL_STATUS_META,
} from "@/features/groups/lib/formatters";

interface GoalsClientProps {
    initialGoals: PersonalGoal[];
    accounts: Account[];
}

export function GoalsClient({ initialGoals, accounts }: GoalsClientProps) {
    const router = useRouter();
    const [goals, setGoals] = useState<PersonalGoal[]>(initialGoals);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<PersonalGoal | null>(null);
    const [name, setName] = useState("");
    const [targetAmountCents, setTargetAmountCents] = useState(0);
    const [targetDate, setTargetDate] = useState("");
    const [linkedAccountId, setLinkedAccountId] = useState("none");
    const [saving, setSaving] = useState(false);

    const [movementModal, setMovementModal] = useState<{
        goal: PersonalGoal;
        kind: "contribute" | "withdraw";
    } | null>(null);
    const [movAmountCents, setMovAmountCents] = useState(0);
    const [movDate, setMovDate] = useState(new Date().toISOString().slice(0, 10));
    const [movNote, setMovNote] = useState("");
    const [savingMov, setSavingMov] = useState(false);

    const refresh = useCallback(async () => {
        try {
            const list = await apiRequest<PersonalGoal[]>("/api/goals");
            setGoals(list);
            router.refresh();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao atualizar metas.");
        }
    }, [router]);

    const openCreate = () => {
        setEditing(null);
        setName("");
        setTargetAmountCents(0);
        setTargetDate("");
        setLinkedAccountId("none");
        setDialogOpen(true);
    };

    const openEdit = (goal: PersonalGoal) => {
        setEditing(goal);
        setName(goal.name);
        setTargetAmountCents(goal.targetAmountCents);
        setTargetDate(goal.targetDate ? goal.targetDate.slice(0, 10) : "");
        setLinkedAccountId(goal.linkedAccountId ? String(goal.linkedAccountId) : "none");
        setDialogOpen(true);
    };

    const handleSaveGoal = async (e: React.FormEvent) => {
        e.preventDefault();
        if (targetAmountCents <= 0) {
            toast.error("Informe um valor alvo maior que zero.");
            return;
        }
        const payload = {
            name: name.trim(),
            targetAmountCents,
            targetDate: targetDate || null,
            linkedAccountId:
                linkedAccountId !== "none" ? Number(linkedAccountId) : null,
        };
        try {
            setSaving(true);
            if (editing) {
                await apiRequest(`/api/goals/${editing.id}`, {
                    method: "PUT",
                    body: JSON.stringify(payload),
                });
                toast.success("Meta atualizada!");
            } else {
                await apiRequest("/api/goals", {
                    method: "POST",
                    body: JSON.stringify(payload),
                });
                toast.success("Meta criada!");
            }
            setDialogOpen(false);
            await refresh();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao salvar meta.");
        } finally {
            setSaving(false);
        }
    };

    const handleSubmitMovement = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!movementModal) return;
        if (movAmountCents <= 0) {
            toast.error("Informe um valor maior que zero.");
            return;
        }
        try {
            setSavingMov(true);
            const suffix =
                movementModal.kind === "contribute"
                    ? "contributions"
                    : "withdrawals";
            await apiRequest(`/api/goals/${movementModal.goal.id}/${suffix}`, {
                method: "POST",
                body: JSON.stringify({
                    amountCents: movAmountCents,
                    date: movDate,
                    note: movNote.trim() || null,
                }),
            });
            toast.success(
                movementModal.kind === "contribute"
                    ? "Aporte registrado!"
                    : "Resgate registrado!"
            );
            setMovementModal(null);
            await refresh();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao registrar.");
        } finally {
            setSavingMov(false);
        }
    };

    const handleCancel = async (id: number) => {
        try {
            await apiRequest(`/api/goals/${id}/cancel`, { method: "PATCH" });
            toast.info("Meta cancelada.");
            await refresh();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao cancelar.");
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await apiRequest(`/api/goals/${id}`, { method: "DELETE" });
            toast.info("Meta excluída.");
            await refresh();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao excluir.");
        }
    };

    const activeGoals = goals.filter((g) => g.status !== GoalStatus.Cancelled);
    const totalSaved = activeGoals.reduce((acc, g) => acc + g.currentAmountCents, 0);
    const totalTarget = activeGoals.reduce((acc, g) => acc + g.targetAmountCents, 0);
    const completedCount = goals.filter((g) => g.status === GoalStatus.Completed).length;

    return (
        <div className="flex flex-col gap-6 p-4 md:p-6">
            <PageHeader
                title="Metas & Caixinhas Pessoais"
                actions={
                    <Button onClick={openCreate}>
                        <Plus className="mr-2 h-4 w-4" />
                        Nova Meta
                    </Button>
                }
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StatCard
                    title="Total Acumulado"
                    value={formatCurrency(totalSaved)}
                    icon={PiggyBank}
                    description={`De ${formatCurrency(totalTarget)} em objetivos ativos`}
                />
                <StatCard
                    title="Metas Ativas"
                    value={String(activeGoals.length)}
                    icon={Target}
                    description="Caixinhas pessoais em andamento ou concluídas"
                />
                <StatCard
                    title="Concluídas"
                    value={String(completedCount)}
                    icon={CheckCircle2}
                    description="Metas que já atingiram 100%"
                />
            </div>

            {goals.length === 0 ? (
                <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-12 text-center gap-3">
                        <PiggyBank className="h-10 w-10 text-muted-foreground" />
                        <div>
                            <h3 className="text-lg font-semibold">
                                Nenhuma meta criada ainda
                            </h3>
                            <p className="text-sm text-muted-foreground max-w-md mt-1">
                                Crie caixinhas para sua reserva de emergência, viagens ou projetos pessoais e acompanhe cada aporte.
                            </p>
                        </div>
                        <Button onClick={openCreate}>
                            <Plus className="mr-2 h-4 w-4" />
                            Criar primeira meta
                        </Button>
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
                                            <CardTitle className="text-base">{g.name}</CardTitle>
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
                                                {g.progressPercentage}% (falta{" "}
                                                {formatCurrency(g.remainingAmountCents)})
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

                                    <div className="flex flex-wrap items-center justify-end gap-1.5 pt-2 border-t">
                                        {g.status !== GoalStatus.Cancelled && (
                                            <>
                                                <Button
                                                    size="sm"
                                                    onClick={() => {
                                                        setMovAmountCents(0);
                                                        setMovNote("");
                                                        setMovDate(
                                                            new Date()
                                                                .toISOString()
                                                                .slice(0, 10)
                                                        );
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
                                                            setMovAmountCents(0);
                                                            setMovNote("");
                                                            setMovDate(
                                                                new Date()
                                                                    .toISOString()
                                                                    .slice(0, 10)
                                                            );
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
                                                    size="icon"
                                                    variant="ghost"
                                                    aria-label={`Editar meta ${g.name}`}
                                                    className="h-8 w-8"
                                                    onClick={() => openEdit(g)}
                                                >
                                                    <Pencil className="h-3.5 w-3.5" />
                                                </Button>
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    aria-label={`Cancelar meta ${g.name}`}
                                                    className="h-8 w-8"
                                                    onClick={() => handleCancel(g.id)}
                                                    title="Cancelar meta"
                                                >
                                                    <Ban className="h-3.5 w-3.5" />
                                                </Button>
                                            </>
                                        )}
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            aria-label={`Excluir meta ${g.name}`}
                                            className="h-8 w-8 text-destructive"
                                            onClick={() => handleDelete(g.id)}
                                            title="Excluir meta"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}

            {/* Modal Criar / Editar Meta */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {editing ? "Editar Meta" : "Nova Meta / Caixinha"}
                        </DialogTitle>
                        <DialogDescription>
                            Defina um valor alvo e opcionalmente um prazo e conta vinculada.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSaveGoal} className="space-y-4">
                        <div className="space-y-2">
                            <Label>Nome</Label>
                            <Input
                                placeholder="Ex.: Reserva de Emergência"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                maxLength={100}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <Label htmlFor="goal-target">Valor alvo</Label>
                                <CurrencyInput
                                    id="goal-target"
                                    valueCents={targetAmountCents}
                                    onValueChange={setTargetAmountCents}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Prazo (opcional)</Label>
                                <Input
                                    type="date"
                                    value={targetDate}
                                    onChange={(e) => setTargetDate(e.target.value)}
                                />
                            </div>
                        </div>
                        {accounts.length > 0 && (
                            <div className="space-y-2">
                                <Label>Conta vinculada (opcional)</Label>
                                <Select
                                    value={linkedAccountId}
                                    onValueChange={setLinkedAccountId}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Nenhuma</SelectItem>
                                        {accounts.map((a) => (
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
                                onClick={() => setDialogOpen(false)}
                            >
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={saving}>
                                {saving ? "Salvando..." : "Salvar Meta"}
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
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <Label htmlFor="goal-mov-amount">Valor</Label>
                                <CurrencyInput
                                    id="goal-mov-amount"
                                    valueCents={movAmountCents}
                                    onValueChange={setMovAmountCents}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Data</Label>
                                <Input
                                    type="date"
                                    value={movDate}
                                    onChange={(e) => setMovDate(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Observação (opcional)</Label>
                            <Input
                                placeholder="Ex.: Sobra do mês"
                                value={movNote}
                                onChange={(e) => setMovNote(e.target.value)}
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
                            <Button type="submit" disabled={savingMov}>
                                {savingMov ? "Salvando..." : "Confirmar"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
