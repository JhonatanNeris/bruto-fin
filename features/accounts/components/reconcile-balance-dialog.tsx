"use client";

import { useEffect, useState } from "react";
import { Scale } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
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
import { apiRequest } from "@/features/groups/lib/api-client";
import type { Account, ReconcileAccountResult } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

interface ReconcileBalanceDialogProps {
    account: Account | null;
    onOpenChange: (open: boolean) => void;
    onReconciled: () => Promise<void>;
}

export function ReconcileBalanceDialog({
    account,
    onOpenChange,
    onReconciled,
}: ReconcileBalanceDialogProps) {
    const [targetBalanceCents, setTargetBalanceCents] = useState(0);
    const [description, setDescription] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (account) {
            setTargetBalanceCents(account.currentBalanceCents);
            setDescription("");
        }
    }, [account]);

    if (!account) return null;

    const diffCents = targetBalanceCents - account.currentBalanceCents;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (saving) return;

        try {
            setSaving(true);
            const res = await apiRequest<ReconcileAccountResult>(
                `/api/accounts/${account.id}/reconcile`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        targetBalanceCents,
                        description: description.trim() || undefined,
                    }),
                }
            );

            if (!res.adjusted) {
                toast.info("O saldo desta conta já está conferido.");
            } else {
                const sign = res.differenceCents > 0 ? "+" : "-";
                toast.success(
                    `Saldo ajustado (${sign}${formatCurrency(Math.abs(res.differenceCents))}) para ${formatCurrency(res.newBalanceCents)}.`
                );
                window.dispatchEvent(new CustomEvent("bruto:finance-updated"));
            }

            onOpenChange(false);
            await onReconciled();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Erro ao ajustar saldo."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={Boolean(account)} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Scale className="h-4 w-4 text-primary" />
                        Ajustar saldo — {account.name}
                    </DialogTitle>
                    <DialogDescription>
                        Informe quanto tem hoje no banco. Se houver diferença por gastos pequenos esquecidos, lançamos uma transação de ajuste automaticamente.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="rounded-lg border bg-muted/40 p-3 flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                            Saldo registrado hoje
                        </span>
                        <span className="text-sm font-semibold tabular-nums">
                            {formatCurrency(account.currentBalanceCents)}
                        </span>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="reconcile-target">
                            Saldo real no banco agora
                        </Label>
                        <CurrencyInput
                            id="reconcile-target"
                            valueCents={targetBalanceCents}
                            onValueChange={setTargetBalanceCents}
                            allowNegative
                        />
                    </div>

                    <div className="flex items-center justify-between rounded-lg border p-3">
                        <span className="text-xs text-muted-foreground">
                            Diferença a lançar
                        </span>
                        {diffCents === 0 ? (
                            <Badge variant="secondary">Saldo conferido</Badge>
                        ) : diffCents > 0 ? (
                            <Badge className="bg-emerald-600 text-white hover:bg-emerald-600 tabular-nums">
                                +{formatCurrency(diffCents)} (Receita de ajuste)
                            </Badge>
                        ) : (
                            <Badge variant="destructive" className="tabular-nums">
                                -{formatCurrency(Math.abs(diffCents))} (Despesa de ajuste)
                            </Badge>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="reconcile-desc">
                            Observação (opcional)
                        </Label>
                        <Input
                            id="reconcile-desc"
                            placeholder="Ajuste de saldo"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            maxLength={100}
                        />
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={saving}>
                            {saving ? "Ajustando..." : "Confirmar ajuste"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
