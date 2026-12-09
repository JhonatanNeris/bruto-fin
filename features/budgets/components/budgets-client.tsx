"use client";

import { useCallback, useState } from "react";
import {
    AlertTriangle,
    ChevronLeft,
    ChevronRight,
    Pencil,
    Plus,
    Target,
    Trash2,
    Wallet,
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
import { Label } from "@/components/ui/label";
import { CurrencyInput } from "@/components/ui/currency-input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    CategoryType,
    type Category,
    type PersonalBudget,
} from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";
import { apiRequest } from "@/features/groups/lib/api-client";
import {
    BUDGET_ALERT_META,
    formatMonthYear,
} from "@/features/groups/lib/formatters";

interface BudgetsClientProps {
    initialBudgets: PersonalBudget[];
    initialMonth: number;
    initialYear: number;
    categories: Category[];
}

export function BudgetsClient({
    initialBudgets,
    initialMonth,
    initialYear,
    categories,
}: BudgetsClientProps) {
    const [month, setMonth] = useState(initialMonth);
    const [year, setYear] = useState(initialYear);
    const [budgets, setBudgets] = useState<PersonalBudget[]>(initialBudgets);
    const [loading, setLoading] = useState(false);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<PersonalBudget | null>(null);
    const [categoryId, setCategoryId] = useState<string>("");
    const [limitCents, setLimitCents] = useState(0);
    const [saving, setSaving] = useState(false);

    const expenseCategories = categories.filter(
        (c) => c.type === CategoryType.Expense && c.isActive !== false
    );

    const fetchPeriod = useCallback(async (m: number, y: number) => {
        try {
            setLoading(true);
            const list = await apiRequest<PersonalBudget[]>(
                `/api/budgets?month=${m}&year=${y}`
            );
            setBudgets(list);
            setMonth(m);
            setYear(y);
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Erro ao carregar orçamentos."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    const shiftMonth = (delta: number) => {
        const d = new Date(year, month - 1 + delta, 1);
        fetchPeriod(d.getMonth() + 1, d.getFullYear());
    };

    const openCreate = () => {
        setEditing(null);
        setCategoryId(expenseCategories[0] ? String(expenseCategories[0].id) : "");
        setLimitCents(0);
        setDialogOpen(true);
    };

    const openEdit = (budget: PersonalBudget) => {
        setEditing(budget);
        setCategoryId(String(budget.categoryId));
        setLimitCents(budget.limitCents);
        setDialogOpen(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (limitCents <= 0) {
            toast.error("Informe um limite maior que zero.");
            return;
        }
        try {
            setSaving(true);
            if (editing) {
                await apiRequest(`/api/budgets/${editing.id}`, {
                    method: "PUT",
                    body: JSON.stringify({ limitCents }),
                });
                toast.success("Limite do orçamento atualizado!");
            } else {
                if (!categoryId) {
                    toast.error("Selecione uma categoria de despesa.");
                    return;
                }
                await apiRequest("/api/budgets", {
                    method: "POST",
                    body: JSON.stringify({
                        categoryId: Number(categoryId),
                        month,
                        year,
                        limitCents,
                    }),
                });
                toast.success("Orçamento criado!");
            }
            setDialogOpen(false);
            await fetchPeriod(month, year);
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao salvar.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await apiRequest(`/api/budgets/${id}`, { method: "DELETE" });
            toast.info("Orçamento removido.");
            await fetchPeriod(month, year);
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao excluir.");
        }
    };

    const totalLimit = budgets.reduce((acc, b) => acc + b.limitCents, 0);
    const totalSpent = budgets.reduce((acc, b) => acc + b.spentCents, 0);
    const alertsCount = budgets.filter((b) => b.alertLevel !== "Ok").length;

    return (
        <div className="flex flex-col gap-6 p-4 md:p-6">
            <PageHeader
                title="Orçamentos Pessoais"
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex items-center gap-1.5">
                            <Button
                                size="icon"
                                variant="outline"
                                aria-label="Mês anterior"
                                disabled={loading}
                                onClick={() => shiftMonth(-1)}
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <span className="min-w-[136px] text-center text-sm font-medium">
                                {formatMonthYear(month, year)}
                            </span>
                            <Button
                                size="icon"
                                variant="outline"
                                aria-label="Próximo mês"
                                disabled={loading}
                                onClick={() => shiftMonth(1)}
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                        <Button onClick={openCreate}>
                            <Plus className="mr-2 h-4 w-4" />
                            Novo Orçamento
                        </Button>
                    </div>
                }
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StatCard
                    title="Total Orçado"
                    value={formatCurrency(totalLimit)}
                    icon={Target}
                    description={`${budgets.length} categoria(s) monitorada(s)`}
                />
                <StatCard
                    title="Total Gasto nas Categorias"
                    value={formatCurrency(totalSpent)}
                    icon={Wallet}
                    description={`Restante: ${formatCurrency(Math.max(0, totalLimit - totalSpent))}`}
                />
                <StatCard
                    title="Alertas (Atenção / Estourado)"
                    value={String(alertsCount)}
                    icon={AlertTriangle}
                    description="Categorias com >= 80% do limite utilizado"
                />
            </div>

            {budgets.length === 0 ? (
                <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-12 text-center gap-3">
                        <Target className="h-10 w-10 text-muted-foreground" />
                        <div>
                            <h3 className="text-lg font-semibold">
                                Nenhum orçamento em {formatMonthYear(month, year)}
                            </h3>
                            <p className="text-sm text-muted-foreground max-w-md mt-1">
                                Defina limites mensais por categoria de despesa para receber alertas automáticos quando atingir 80% ou 100% do teto.
                            </p>
                        </div>
                        <Button onClick={openCreate}>
                            <Plus className="mr-2 h-4 w-4" />
                            Criar orçamento
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {budgets.map((b) => {
                        const alert =
                            BUDGET_ALERT_META[b.alertLevel] ?? BUDGET_ALERT_META.Ok;
                        return (
                            <Card key={b.id}>
                                <CardHeader className="pb-2 flex flex-row items-start justify-between gap-2 space-y-0">
                                    <div className="flex items-center gap-2">
                                        <span
                                            className="h-3 w-3 rounded-full shrink-0"
                                            style={{
                                                backgroundColor:
                                                    b.categoryColor || "#808080",
                                            }}
                                        />
                                        <div>
                                            <CardTitle className="text-base">
                                                {b.categoryName}
                                            </CardTitle>
                                            <CardDescription className="text-xs">
                                                Teto: {formatCurrency(b.limitCents)}
                                            </CardDescription>
                                        </div>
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
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            aria-label={`Editar orçamento de ${b.categoryName}`}
                                            className="h-7 w-7"
                                            onClick={() => openEdit(b)}
                                        >
                                            <Pencil className="h-3.5 w-3.5" />
                                        </Button>
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            aria-label={`Excluir orçamento de ${b.categoryName}`}
                                            className="h-7 w-7 text-destructive"
                                            onClick={() => handleDelete(b.id)}
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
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
                                            <strong>{formatCurrency(b.spentCents)}</strong>{" "}
                                            ({b.usagePercentage}%)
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

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {editing ? "Editar Limite" : "Novo Orçamento Pessoal"}
                        </DialogTitle>
                        <DialogDescription>
                            Competência: {formatMonthYear(month, year)}.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSave} className="space-y-4">
                        {!editing && (
                            <div className="space-y-2">
                                <Label>Categoria de despesa</Label>
                                <Select
                                    value={categoryId}
                                    onValueChange={setCategoryId}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {expenseCategories.map((c) => (
                                            <SelectItem key={c.id} value={String(c.id)}>
                                                {c.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {expenseCategories.length === 0 && (
                                    <p className="text-xs text-amber-600">
                                        Crie uma categoria de despesa em /categories primeiro.
                                    </p>
                                )}
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="budget-limit">Limite mensal</Label>
                            <CurrencyInput
                                id="budget-limit"
                                valueCents={limitCents}
                                onValueChange={setLimitCents}
                                required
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
                                disabled={
                                    saving ||
                                    (!editing && expenseCategories.length === 0)
                                }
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
