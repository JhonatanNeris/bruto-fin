"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import {
    Pause,
    Pencil,
    Play,
    Plus,
    Repeat,
    Sparkles,
    Trash2,
    TrendingDown,
    TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
    CategoryType,
    RecurrenceFrequency,
    TransactionType,
    type Account,
    type Category,
    type PersonalRecurringTransaction,
} from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";
import { apiRequest } from "@/features/groups/lib/api-client";
import {
    formatShortDate,
    RECURRENCE_FREQUENCY_LABELS,
} from "@/features/groups/lib/formatters";

interface RecurringsClientProps {
    initialRecurrings: PersonalRecurringTransaction[];
    accounts: Account[];
    categories: Category[];
}

export function RecurringsClient({
    initialRecurrings,
    accounts,
    categories,
}: RecurringsClientProps) {
    const router = useRouter();
    const [recurrings, setRecurrings] =
        useState<PersonalRecurringTransaction[]>(initialRecurrings);
    const [generating, setGenerating] = useState(false);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<PersonalRecurringTransaction | null>(
        null
    );
    const [description, setDescription] = useState("");
    const [type, setType] = useState<TransactionType>(TransactionType.Expense);
    const [accountId, setAccountId] = useState<string>(
        accounts[0] ? String(accounts[0].id) : ""
    );
    const [categoryId, setCategoryId] = useState<string>("none");
    const [amountCents, setAmountCents] = useState(0);
    const [frequency, setFrequency] = useState<RecurrenceFrequency>(
        RecurrenceFrequency.Monthly
    );
    const [startDate, setStartDate] = useState(
        new Date().toISOString().slice(0, 10)
    );
    const [endDate, setEndDate] = useState("");
    const [saving, setSaving] = useState(false);

    const matchingCategories = categories.filter(
        (c) =>
            c.isActive !== false &&
            ((type === TransactionType.Expense && c.type === CategoryType.Expense) ||
                (type === TransactionType.Income && c.type === CategoryType.Income))
    );

    const refresh = useCallback(async () => {
        try {
            const list = await apiRequest<PersonalRecurringTransaction[]>(
                "/api/recurrings"
            );
            setRecurrings(list);
            router.refresh();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Erro ao atualizar recorrências."
            );
        }
    }, [router]);

    const openCreate = () => {
        setEditing(null);
        setDescription("");
        setType(TransactionType.Expense);
        setAccountId(accounts[0] ? String(accounts[0].id) : "");
        setCategoryId("none");
        setAmountCents(0);
        setFrequency(RecurrenceFrequency.Monthly);
        setStartDate(new Date().toISOString().slice(0, 10));
        setEndDate("");
        setDialogOpen(true);
    };

    const openEdit = (rec: PersonalRecurringTransaction) => {
        setEditing(rec);
        setDescription(rec.description);
        setType(rec.type);
        setAccountId(String(rec.accountId));
        setCategoryId(rec.categoryId ? String(rec.categoryId) : "none");
        setAmountCents(rec.amountCents);
        setFrequency(rec.frequency);
        setStartDate(rec.startDate.slice(0, 10));
        setEndDate(rec.endDate ? rec.endDate.slice(0, 10) : "");
        setDialogOpen(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (amountCents <= 0) {
            toast.error("Informe um valor maior que zero.");
            return;
        }
        if (!accountId) {
            toast.error("Selecione uma conta.");
            return;
        }

        try {
            setSaving(true);
            if (editing) {
                await apiRequest(`/api/recurrings/${editing.id}`, {
                    method: "PUT",
                    body: JSON.stringify({
                        description: description.trim(),
                        accountId: Number(accountId),
                        categoryId: categoryId !== "none" ? Number(categoryId) : null,
                        amountCents,
                        frequency,
                        endDate: endDate || null,
                    }),
                });
                toast.success("Recorrência atualizada!");
            } else {
                await apiRequest("/api/recurrings", {
                    method: "POST",
                    body: JSON.stringify({
                        description: description.trim(),
                        accountId: Number(accountId),
                        categoryId: categoryId !== "none" ? Number(categoryId) : null,
                        type,
                        amountCents,
                        frequency,
                        startDate,
                        endDate: endDate || null,
                    }),
                });
                toast.success("Recorrência criada!");
            }
            setDialogOpen(false);
            await refresh();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao salvar.");
        } finally {
            setSaving(false);
        }
    };

    const handleToggle = async (rec: PersonalRecurringTransaction) => {
        try {
            const action = rec.isActive ? "pause" : "resume";
            await apiRequest(`/api/recurrings/${rec.id}/${action}`, {
                method: "PATCH",
            });
            toast.info(rec.isActive ? "Recorrência pausada." : "Recorrência reativada.");
            await refresh();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao atualizar.");
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await apiRequest(`/api/recurrings/${id}`, { method: "DELETE" });
            toast.info("Recorrência excluída.");
            await refresh();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao excluir.");
        }
    };

    const handleGenerateDue = async () => {
        try {
            setGenerating(true);
            const res = await apiRequest<{ generatedCount: number }>(
                "/api/recurrings/generate-due",
                { method: "POST" }
            );
            if (res.generatedCount === 0) {
                toast.info("Nenhuma recorrência vencida para gerar hoje.");
            } else {
                toast.success(
                    `${res.generatedCount} transação(ões) gerada(s) automaticamente!`
                );
                await refresh();
            }
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao gerar vencidas.");
        } finally {
            setGenerating(false);
        }
    };

    const active = recurrings.filter((r) => r.isActive);
    const activeMonthlyIncome = active
        .filter((r) => r.type === TransactionType.Income)
        .reduce((acc, r) => acc + r.amountCents, 0);
    const activeMonthlyExpense = active
        .filter((r) => r.type === TransactionType.Expense)
        .reduce((acc, r) => acc + r.amountCents, 0);

    return (
        <div className="flex flex-col gap-6 p-4 md:p-6">
            <PageHeader
                title="Transações Recorrentes"
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            variant="outline"
                            disabled={generating}
                            onClick={handleGenerateDue}
                        >
                            <Sparkles className="mr-2 h-4 w-4" />
                            {generating ? "Gerando..." : "Gerar vencidas agora"}
                        </Button>
                        <Button onClick={openCreate}>
                            <Plus className="mr-2 h-4 w-4" />
                            Nova Recorrência
                        </Button>
                    </div>
                }
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StatCard
                    title="Recorrências Ativas"
                    value={String(active.length)}
                    icon={Repeat}
                    description={`De ${recurrings.length} cadastrada(s)`}
                />
                <StatCard
                    title="Receitas Recorrentes Ativas"
                    value={formatCurrency(activeMonthlyIncome)}
                    icon={TrendingUp}
                    description="Soma das entradas recorrentes ativas"
                />
                <StatCard
                    title="Despesas Recorrentes Ativas"
                    value={formatCurrency(activeMonthlyExpense)}
                    icon={TrendingDown}
                    description="Soma das saídas recorrentes ativas"
                />
            </div>

            {recurrings.length === 0 ? (
                <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-12 text-center gap-3">
                        <Repeat className="h-10 w-10 text-muted-foreground" />
                        <div>
                            <h3 className="text-lg font-semibold">
                                Nenhuma recorrência cadastrada
                            </h3>
                            <p className="text-sm text-muted-foreground max-w-md mt-1">
                                Cadastre salário, assinaturas e contas fixas para gerar transações com 1 clique e alimentar sua previsão de fluxo de caixa.
                            </p>
                        </div>
                        <Button onClick={openCreate}>
                            <Plus className="mr-2 h-4 w-4" />
                            Criar primeira recorrência
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-3">
                    {recurrings.map((rec) => {
                        const acc = accounts.find((a) => a.id === rec.accountId);
                        const cat = categories.find((c) => c.id === rec.categoryId);
                        const isIncome = rec.type === TransactionType.Income;

                        return (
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
                                            {cat && (
                                                <Badge variant="secondary">
                                                    {cat.name}
                                                </Badge>
                                            )}
                                            {!rec.isActive && (
                                                <Badge variant="secondary">Pausada</Badge>
                                            )}
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            Conta: {acc?.name ?? `#${rec.accountId}`} • Próxima:{" "}
                                            <strong>
                                                {formatShortDate(rec.nextOccurrenceDate)}
                                            </strong>
                                            {rec.endDate
                                                ? ` • Até ${formatShortDate(rec.endDate)}`
                                                : ""}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <span
                                            className={cn(
                                                "text-base font-bold tabular-nums mr-2",
                                                isIncome
                                                    ? "text-emerald-600"
                                                    : "text-rose-600"
                                            )}
                                        >
                                            {isIncome ? "+" : "-"}
                                            {formatCurrency(rec.amountCents)}
                                        </span>
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            aria-label={`Editar recorrência ${rec.description}`}
                                            className="h-8 w-8"
                                            onClick={() => openEdit(rec)}
                                        >
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            aria-label={
                                                rec.isActive
                                                    ? `Pausar recorrência ${rec.description}`
                                                    : `Retomar recorrência ${rec.description}`
                                            }
                                            className="h-8 w-8"
                                            onClick={() => handleToggle(rec)}
                                            title={rec.isActive ? "Pausar" : "Retomar"}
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
                                            aria-label={`Excluir recorrência ${rec.description}`}
                                            className="h-8 w-8 text-destructive"
                                            onClick={() => handleDelete(rec.id)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {editing ? "Editar Recorrência" : "Nova Transação Recorrente"}
                        </DialogTitle>
                        <DialogDescription>
                            Ideal para salários, aluguel, streaming e contas fixas pessoais.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSave} className="space-y-4">
                        <div className="space-y-2">
                            <Label>Descrição</Label>
                            <Input
                                placeholder="Ex.: Salário, Netflix, Academia"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                                maxLength={100}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            {!editing && (
                                <div className="space-y-2">
                                    <Label>Tipo</Label>
                                    <Select
                                        value={String(type)}
                                        onValueChange={(v) => {
                                            setType(Number(v) as TransactionType);
                                            setCategoryId("none");
                                        }}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem
                                                value={String(TransactionType.Expense)}
                                            >
                                                Despesa
                                            </SelectItem>
                                            <SelectItem
                                                value={String(TransactionType.Income)}
                                            >
                                                Receita
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                            <div className="space-y-2">
                                <Label htmlFor="rec-amount">Valor</Label>
                                <CurrencyInput
                                    id="rec-amount"
                                    valueCents={amountCents}
                                    onValueChange={setAmountCents}
                                    required
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <Label>Conta</Label>
                                <Select
                                    value={accountId}
                                    onValueChange={setAccountId}
                                >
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
                            <div className="space-y-2">
                                <Label>Categoria (opcional)</Label>
                                <Select
                                    value={categoryId}
                                    onValueChange={setCategoryId}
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
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <Label>Frequência</Label>
                                <Select
                                    value={String(frequency)}
                                    onValueChange={(v) =>
                                        setFrequency(Number(v) as RecurrenceFrequency)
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
                            {!editing && (
                                <div className="space-y-2">
                                    <Label>Início</Label>
                                    <Input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        required
                                    />
                                </div>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label>Data final (opcional)</Label>
                            <Input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDialogOpen(false)}
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                disabled={saving || accounts.length === 0}
                            >
                                {saving ? "Salvando..." : "Salvar"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
