"use client";

import { useEffect, useState } from "react";
import { ArrowRightLeft, HandCoins } from "lucide-react";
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
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import type { Account, GroupMember } from "@/lib/types";
import { apiRequest } from "@/features/groups/lib/api-client";

interface SettlementDialogProps {
    groupId: number;
    members: GroupMember[];
    currentMemberId: number;
    accounts: Account[];
    preset?: {
        fromMemberId: number;
        toMemberId: number;
        amountCents: number;
    } | null;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    trigger?: React.ReactNode;
    onCreated?: () => void;
}

export function SettlementDialog({
    groupId,
    members,
    currentMemberId,
    accounts,
    preset = null,
    open: controlledOpen,
    onOpenChange: setControlledOpen,
    trigger,
    onCreated,
}: SettlementDialogProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isOpen = controlledOpen ?? internalOpen;
    const setOpen = setControlledOpen ?? setInternalOpen;

    const [fromMemberId, setFromMemberId] = useState<number>(currentMemberId);
    const [toMemberId, setToMemberId] = useState<number>(
        members.find((m) => m.id !== currentMemberId)?.id ?? currentMemberId
    );
    const [amountCents, setAmountCents] = useState(0);
    const [settlementDate, setSettlementDate] = useState(
        new Date().toISOString().slice(0, 10)
    );
    const [notes, setNotes] = useState("");
    const [createPersonalTx, setCreatePersonalTx] = useState(false);
    const [accountId, setAccountId] = useState<string>(
        accounts[0] ? String(accounts[0].id) : ""
    );
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        if (preset) {
            setFromMemberId(preset.fromMemberId);
            setToMemberId(preset.toMemberId);
            setAmountCents(preset.amountCents);
        }
        setSettlementDate(new Date().toISOString().slice(0, 10));
        if (!accountId && accounts[0]) {
            setAccountId(String(accounts[0].id));
        }
    }, [isOpen, preset, accounts, accountId]);

    const canCreatePersonalTx =
        (fromMemberId === currentMemberId || toMemberId === currentMemberId) &&
        accounts.length > 0;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (saving) return;

        if (amountCents <= 0) {
            toast.error("Informe um valor maior que zero.");
            return;
        }
        if (fromMemberId === toMemberId) {
            toast.error("Pagador e recebedor devem ser pessoas diferentes.");
            return;
        }

        try {
            setSaving(true);
            await apiRequest(`/api/groups/${groupId}/settlements`, {
                method: "POST",
                body: JSON.stringify({
                    fromMemberId,
                    toMemberId,
                    amountCents,
                    settlementDate,
                    notes: notes.trim() || null,
                    createPersonalTransaction: canCreatePersonalTx && createPersonalTx,
                    accountId:
                        canCreatePersonalTx && createPersonalTx && accountId
                            ? Number(accountId)
                            : null,
                }),
            });

            toast.success("Acerto registrado!");
            setAmountCents(0);
            setNotes("");
            setCreatePersonalTx(false);
            setOpen(false);
            onCreated?.();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Erro ao registrar acerto."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setOpen}>
            {trigger !== undefined ? (
                trigger ? (
                    <DialogTrigger asChild>{trigger}</DialogTrigger>
                ) : null
            ) : (
                <DialogTrigger asChild>
                    <Button variant="outline">
                        <HandCoins className="mr-2 h-4 w-4" />
                        Registrar Acerto
                    </Button>
                </DialogTrigger>
            )}

            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <ArrowRightLeft className="h-5 w-5" />
                        Registrar Acerto de Dívida
                    </DialogTitle>
                    <DialogDescription>
                        Acertos entre dois usuários com conta ficam aguardando confirmação da contraparte. Membros offline são confirmados automaticamente.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                            <Label>Quem pagou</Label>
                            <Select
                                value={String(fromMemberId)}
                                onValueChange={(v) => setFromMemberId(Number(v))}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {members.map((m) => (
                                        <SelectItem key={m.id} value={String(m.id)}>
                                            {m.displayName}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Quem recebeu</Label>
                            <Select
                                value={String(toMemberId)}
                                onValueChange={(v) => setToMemberId(Number(v))}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {members.map((m) => (
                                        <SelectItem key={m.id} value={String(m.id)}>
                                            {m.displayName}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                            <Label htmlFor="set-amount">Valor</Label>
                            <CurrencyInput
                                id="set-amount"
                                valueCents={amountCents}
                                onValueChange={setAmountCents}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="set-date">Data</Label>
                            <Input
                                id="set-date"
                                type="date"
                                value={settlementDate}
                                onChange={(e) => setSettlementDate(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="rounded-lg border p-3 space-y-3 bg-muted/20">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <p className="text-sm font-medium">
                                    Lançar na minha conta pessoal
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Atualiza seu saldo bancário como acerto sem distorcer receitas/despesas.
                                </p>
                            </div>
                            <Switch
                                checked={canCreatePersonalTx && createPersonalTx}
                                onCheckedChange={setCreatePersonalTx}
                                disabled={!canCreatePersonalTx}
                            />
                        </div>

                        {!accounts.length && (
                            <p className="text-xs text-amber-600">
                                Nenhuma conta pessoal ativa encontrada para vincular automaticamente.
                            </p>
                        )}

                        {canCreatePersonalTx && createPersonalTx && (
                            <div className="space-y-1.5">
                                <Label>Conta pessoal</Label>
                                <Select
                                    value={accountId}
                                    onValueChange={setAccountId}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione uma conta" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {accounts.map((acc) => (
                                            <SelectItem
                                                key={acc.id}
                                                value={String(acc.id)}
                                            >
                                                {acc.name} ({acc.type})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="set-notes">Observações (opcional)</Label>
                        <Textarea
                            id="set-notes"
                            rows={2}
                            maxLength={300}
                            placeholder="Ex.: Pix enviado na sexta-feira"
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
                        <Button type="submit" disabled={saving}>
                            {saving ? "Salvando..." : "Registrar Acerto"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
