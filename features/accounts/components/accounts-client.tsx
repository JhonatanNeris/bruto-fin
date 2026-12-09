"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    Archive,
    ArchiveRestore,
    Landmark,
    Pencil,
    Plus,
    Scale,
    Trash2,
    Wallet,
} from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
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
import type { Account } from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";
import { apiRequest } from "@/features/groups/lib/api-client";
import { ReconcileBalanceDialog } from "./reconcile-balance-dialog";

const ACCOUNT_TYPES = [
    "Conta Corrente",
    "Poupança",
    "Carteira",
    "Investimentos",
    "Vale / Benefício",
    "Outro",
];

interface AccountsClientProps {
    initialAccounts: Account[];
}

export function AccountsClient({ initialAccounts }: AccountsClientProps) {
    const router = useRouter();
    const [accounts, setAccounts] = useState<Account[]>(initialAccounts);
    const [showArchived, setShowArchived] = useState(false);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<Account | null>(null);
    const [name, setName] = useState("");
    const [type, setType] = useState(ACCOUNT_TYPES[0]);
    const [initialBalanceCents, setInitialBalanceCents] = useState(0);
    const [saving, setSaving] = useState(false);
    const [reconcilingAccount, setReconcilingAccount] = useState<Account | null>(null);

    const refresh = useCallback(
        async (includeArchived = showArchived) => {
            try {
                const list = await apiRequest<Account[]>(
                    `/api/accounts?includeArchived=${includeArchived}`
                );
                setAccounts(list);
                router.refresh();
            } catch (err) {
                toast.error(
                    err instanceof Error
                        ? err.message
                        : "Erro ao carregar contas."
                );
            }
        },
        [showArchived, router]
    );

    useEffect(() => {
        const handleUpdated = () => {
            void refresh();
        };
        window.addEventListener("bruto:finance-updated", handleUpdated);
        return () => {
            window.removeEventListener("bruto:finance-updated", handleUpdated);
        };
    }, [refresh]);

    const openCreate = () => {
        setEditing(null);
        setName("");
        setType(ACCOUNT_TYPES[0]);
        setInitialBalanceCents(0);
        setDialogOpen(true);
    };

    const openEdit = (acc: Account) => {
        setEditing(acc);
        setName(acc.name);
        setType(
            ACCOUNT_TYPES.includes(acc.type) ? acc.type : ACCOUNT_TYPES[0]
        );
        setInitialBalanceCents(acc.initialBalanceCents);
        setDialogOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (saving) return;

        const payload = {
            name: name.trim(),
            type: type.trim(),
            initialBalanceCents,
        };

        try {
            setSaving(true);
            if (editing) {
                await apiRequest(`/api/accounts/${editing.id}`, {
                    method: "PUT",
                    body: JSON.stringify(payload),
                });
                toast.success("Conta atualizada!");
            } else {
                await apiRequest<Account>("/api/accounts", {
                    method: "POST",
                    body: JSON.stringify(payload),
                });
                toast.success("Conta criada com sucesso!");
            }
            setDialogOpen(false);
            await refresh();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Erro ao salvar conta."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleArchiveToggle = async (acc: Account) => {
        try {
            const action = acc.isActive ? "archive" : "restore";
            await apiRequest(`/api/accounts/${acc.id}/${action}`, {
                method: "PATCH",
            });
            toast.info(acc.isActive ? "Conta arquivada." : "Conta restaurada.");
            await refresh();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Erro ao atualizar conta."
            );
        }
    };

    const handleDelete = async (acc: Account) => {
        try {
            await apiRequest(`/api/accounts/${acc.id}`, { method: "DELETE" });
            toast.info(`Conta "${acc.name}" excluída.`);
            await refresh();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Erro ao excluir conta."
            );
        }
    };

    const activeAccounts = accounts.filter((a) => a.isActive);
    const archivedAccounts = accounts.filter((a) => !a.isActive);
    const totalActiveBalance = activeAccounts.reduce(
        (acc, a) => acc + a.currentBalanceCents,
        0
    );

    return (
        <div className="flex flex-col gap-6 p-4 md:p-6">
            <PageHeader
                title="Contas Pessoais"
                actions={
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                const next = !showArchived;
                                setShowArchived(next);
                                refresh(next);
                            }}
                        >
                            {showArchived ? "Ocultar arquivadas" : "Ver arquivadas"}
                        </Button>
                        <Button onClick={openCreate}>
                            <Plus className="mr-2 h-4 w-4" />
                            Nova Conta
                        </Button>
                    </div>
                }
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StatCard
                    title="Saldo Total (Ativas)"
                    value={formatCurrency(totalActiveBalance)}
                    icon={Wallet}
                    description="Soma dos saldos atuais das contas pessoais ativas"
                />
                <StatCard
                    title="Contas Ativas"
                    value={String(activeAccounts.length)}
                    icon={Landmark}
                    description="Disponíveis para lançamentos e acertos de grupos"
                />
                <StatCard
                    title="Arquivadas"
                    value={String(archivedAccounts.length)}
                    icon={Archive}
                    description={
                        showArchived
                            ? "Contas inativas exibidas abaixo"
                            : "Clique em 'Ver arquivadas' para visualizar"
                    }
                />
            </div>

            {accounts.length === 0 ? (
                <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-12 text-center gap-3">
                        <Landmark className="h-10 w-10 text-muted-foreground" />
                        <div>
                            <h3 className="text-lg font-semibold">
                                Nenhuma conta cadastrada ainda
                            </h3>
                            <p className="text-sm text-muted-foreground max-w-md mt-1">
                                Cadastre suas contas bancárias ou carteira para acompanhar saldos, lançar transações e vincular acertos dos grupos compartilhados.
                            </p>
                        </div>
                        <Button onClick={openCreate}>
                            <Plus className="mr-2 h-4 w-4" />
                            Criar primeira conta
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {accounts.map((acc) => (
                        <Card
                            key={acc.id}
                            className={cn(
                                "flex flex-col justify-between",
                                !acc.isActive && "opacity-65"
                            )}
                        >
                            <CardHeader className="pb-2">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <CardTitle className="text-base">
                                            {acc.name}
                                        </CardTitle>
                                        <CardDescription>{acc.type}</CardDescription>
                                    </div>
                                    <Badge
                                        variant={
                                            acc.isActive ? "outline" : "secondary"
                                        }
                                    >
                                        {acc.isActive ? "Ativa" : "Arquivada"}
                                    </Badge>
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-2">
                                <p
                                    className={cn(
                                        "text-2xl font-bold tabular-nums",
                                        acc.currentBalanceCents < 0 &&
                                            "text-rose-600"
                                    )}
                                >
                                    {formatCurrency(acc.currentBalanceCents)}
                                </p>
                                <p className="text-xs text-muted-foreground tabular-nums">
                                    Saldo inicial:{" "}
                                    {formatCurrency(acc.initialBalanceCents)}
                                </p>
                            </CardContent>

                            <CardFooter className="flex flex-wrap items-center justify-end gap-1.5 pt-2 border-t">
                                {acc.isActive && (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => setReconcilingAccount(acc)}
                                    >
                                        <Scale className="mr-1.5 h-3.5 w-3.5" />
                                        Ajustar saldo
                                    </Button>
                                )}
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => openEdit(acc)}
                                >
                                    <Pencil className="mr-1.5 h-3.5 w-3.5" />
                                    Editar
                                </Button>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleArchiveToggle(acc)}
                                >
                                    {acc.isActive ? (
                                        <>
                                            <Archive className="mr-1.5 h-3.5 w-3.5" />
                                            Arquivar
                                        </>
                                    ) : (
                                        <>
                                            <ArchiveRestore className="mr-1.5 h-3.5 w-3.5" />
                                            Restaurar
                                        </>
                                    )}
                                </Button>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="h-8 w-8 text-destructive"
                                    onClick={() => handleDelete(acc)}
                                    title="Excluir conta"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {editing ? "Editar Conta" : "Nova Conta Pessoal"}
                        </DialogTitle>
                        <DialogDescription>
                            Contas pessoais aparecem no seu saldo geral e ficam disponíveis para lançar transações e acertos.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="acc-name">Nome da conta</Label>
                            <Input
                                id="acc-name"
                                placeholder="Ex.: Nubank, Itaú, Carteira"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                maxLength={100}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Tipo</Label>
                            <Select value={type} onValueChange={setType}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {ACCOUNT_TYPES.map((t) => (
                                        <SelectItem key={t} value={t}>
                                            {t}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="acc-balance">Saldo inicial</Label>
                            <CurrencyInput
                                id="acc-balance"
                                valueCents={initialBalanceCents}
                                onValueChange={setInitialBalanceCents}
                                allowNegative
                            />
                            <p className="text-[11px] text-muted-foreground">
                                Use o botão +/- ou pressione &quot;-&quot; para alternar saldo negativo.
                            </p>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDialogOpen(false)}
                            >
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={saving}>
                                {saving
                                    ? "Salvando..."
                                    : editing
                                      ? "Salvar alterações"
                                      : "Criar Conta"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <ReconcileBalanceDialog
                account={reconcilingAccount}
                onOpenChange={(open) => {
                    if (!open) setReconcilingAccount(null);
                }}
                onReconciled={refresh}
            />
        </div>
    );
}
