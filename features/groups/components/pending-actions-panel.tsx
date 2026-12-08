"use client";

import { useState } from "react";
import Link from "next/link";
import {
    AlertTriangle,
    Bell,
    Check,
    CheckCheck,
    HandCoins,
    MailOpen,
    X,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    SharedExpenseStatus,
    type Account,
    type PendingActions,
    type PendingExpenseItem,
    type PendingSettlementItem,
} from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { apiRequest } from "@/features/groups/lib/api-client";
import {
    formatShortDate,
    GROUP_TYPE_LABELS,
} from "@/features/groups/lib/formatters";

interface PendingActionsPanelProps {
    pending: PendingActions;
    accounts: Account[];
    onChanged: () => void;
}

export function PendingActionsPanel({
    pending,
    accounts,
    onChanged,
}: PendingActionsPanelProps) {
    const [busyKey, setBusyKey] = useState<string | null>(null);

    // Dialog de contestação/rejeição
    const [reasonModal, setReasonModal] = useState<{
        kind: "expense" | "expense-batch" | "settlement";
        groupId: number;
        id: number | string;
        title: string;
    } | null>(null);
    const [reasonText, setReasonText] = useState("");

    // Dialog de confirmação de acerto com vínculo de conta
    const [confirmSettlement, setConfirmSettlement] =
        useState<PendingSettlementItem | null>(null);
    const [createTx, setCreateTx] = useState(false);
    const [accountId, setAccountId] = useState<string>(
        accounts[0] ? String(accounts[0].id) : ""
    );

    if (pending.totalCount === 0) return null;

    const handleAcceptInvite = async (invitationId: number) => {
        try {
            setBusyKey(`inv-${invitationId}`);
            await apiRequest(`/api/invitations/by-id/${invitationId}/accept`, {
                method: "POST",
            });
            toast.success("Convite aceito! Você já faz parte do grupo.");
            onChanged();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao aceitar convite.");
        } finally {
            setBusyKey(null);
        }
    };

    const handleDeclineInvite = async (invitationId: number) => {
        try {
            setBusyKey(`inv-${invitationId}`);
            await apiRequest(`/api/invitations/by-id/${invitationId}/decline`, {
                method: "POST",
            });
            toast.info("Convite recusado.");
            onChanged();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao recusar convite.");
        } finally {
            setBusyKey(null);
        }
    };

    const handleApproveExpense = async (
        item: PendingExpenseItem,
        batch = false
    ) => {
        const key = `exp-${item.expenseId}`;
        try {
            setBusyKey(key);
            const url =
                batch && item.installmentGroupId
                    ? `/api/groups/${item.groupId}/expenses/installments/${item.installmentGroupId}/respond`
                    : `/api/groups/${item.groupId}/expenses/${item.expenseId}/respond`;

            await apiRequest(url, {
                method: "POST",
                body: JSON.stringify({ accept: true }),
            });
            toast.success(
                batch ? "Parcelamento aprovado em lote!" : "Despesa aprovada!"
            );
            onChanged();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao aprovar.");
        } finally {
            setBusyKey(null);
        }
    };

    const handleSubmitReason = async () => {
        if (!reasonModal || !reasonText.trim()) {
            toast.error("Informe o motivo.");
            return;
        }
        try {
            setBusyKey(`modal-${reasonModal.id}`);
            if (reasonModal.kind === "settlement") {
                await apiRequest(
                    `/api/groups/${reasonModal.groupId}/settlements/${reasonModal.id}/reject`,
                    {
                        method: "POST",
                        body: JSON.stringify({ reason: reasonText.trim() }),
                    }
                );
                toast.info("Acerto rejeitado.");
            } else {
                const url =
                    reasonModal.kind === "expense-batch"
                        ? `/api/groups/${reasonModal.groupId}/expenses/installments/${reasonModal.id}/respond`
                        : `/api/groups/${reasonModal.groupId}/expenses/${reasonModal.id}/respond`;
                await apiRequest(url, {
                    method: "POST",
                    body: JSON.stringify({
                        accept: false,
                        disputeReason: reasonText.trim(),
                    }),
                });
                toast.info("Despesa contestada.");
            }
            setReasonModal(null);
            setReasonText("");
            onChanged();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao enviar resposta.");
        } finally {
            setBusyKey(null);
        }
    };

    const handleConfirmSettlement = async () => {
        if (!confirmSettlement) return;
        try {
            setBusyKey(`set-${confirmSettlement.settlementId}`);
            await apiRequest(
                `/api/groups/${confirmSettlement.groupId}/settlements/${confirmSettlement.settlementId}/confirm`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        createPersonalTransaction: createTx && accounts.length > 0,
                        accountId:
                            createTx && accountId ? Number(accountId) : null,
                    }),
                }
            );
            toast.success("Acerto confirmado!");
            setConfirmSettlement(null);
            setCreateTx(false);
            onChanged();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao confirmar acerto.");
        } finally {
            setBusyKey(null);
        }
    };

    return (
        <>
            <Card className="border-amber-300/70 bg-amber-50/40 dark:border-amber-800/60 dark:bg-amber-950/20">
                <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                        <Bell className="h-4 w-4 text-amber-600" />
                        Ações Pendentes ({pending.totalCount})
                    </CardTitle>
                    <CardDescription>
                        Convites recebidos, despesas aguardando sua aprovação e acertos para confirmar.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    {/* Convites */}
                    {pending.invitations.map((inv) => (
                        <div
                            key={`inv-${inv.invitationId}`}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background p-3"
                        >
                            <div className="flex items-start gap-3">
                                <MailOpen className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                                <div>
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="font-medium text-sm">
                                            Convite para {inv.groupName}
                                        </span>
                                        <Badge variant="outline">
                                            {GROUP_TYPE_LABELS[inv.groupType]}
                                        </Badge>
                                        {inv.targetMemberName && (
                                            <Badge variant="secondary">
                                                Vincula perfil: {inv.targetMemberName}
                                            </Badge>
                                        )}
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Enviado por {inv.invitedByName} • expira em{" "}
                                        {formatShortDate(inv.expiresAtUtc)}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    size="sm"
                                    disabled={busyKey === `inv-${inv.invitationId}`}
                                    onClick={() => handleAcceptInvite(inv.invitationId)}
                                >
                                    <Check className="mr-1 h-3.5 w-3.5" />
                                    Aceitar
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={busyKey === `inv-${inv.invitationId}`}
                                    onClick={() => handleDeclineInvite(inv.invitationId)}
                                >
                                    <X className="mr-1 h-3.5 w-3.5" />
                                    Recusar
                                </Button>
                            </div>
                        </div>
                    ))}

                    {/* Acertos pendentes */}
                    {pending.settlements.map((s) => (
                        <div
                            key={`set-${s.settlementId}`}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background p-3"
                        >
                            <div className="flex items-start gap-3">
                                <HandCoins className="h-5 w-5 text-emerald-600 mt-0.5 shrink-0" />
                                <div>
                                    <p className="text-sm font-medium">
                                        Acerto de{" "}
                                        <span className="font-semibold">
                                            {formatCurrency(s.amountCents)}
                                        </span>{" "}
                                        ({s.fromMemberName} → {s.toMemberName})
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Grupo: {s.groupName} •{" "}
                                        {formatShortDate(s.settlementDate)}
                                        {s.notes ? ` • "${s.notes}"` : ""}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    size="sm"
                                    onClick={() => {
                                        setConfirmSettlement(s);
                                        setCreateTx(false);
                                    }}
                                >
                                    <Check className="mr-1 h-3.5 w-3.5" />
                                    Confirmar
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                        setReasonText("");
                                        setReasonModal({
                                            kind: "settlement",
                                            groupId: s.groupId,
                                            id: s.settlementId,
                                            title: `Rejeitar acerto de ${formatCurrency(s.amountCents)}`,
                                        });
                                    }}
                                >
                                    <X className="mr-1 h-3.5 w-3.5" />
                                    Rejeitar
                                </Button>
                            </div>
                        </div>
                    ))}

                    {/* Despesas pendentes ou contestadas */}
                    {pending.expenses.map((exp) => (
                        <div
                            key={`exp-${exp.expenseId}`}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background p-3"
                        >
                            <div className="flex items-start gap-3">
                                <AlertTriangle
                                    className={`h-5 w-5 mt-0.5 shrink-0 ${
                                        exp.status === SharedExpenseStatus.Disputed
                                            ? "text-rose-600"
                                            : "text-amber-600"
                                    }`}
                                />
                                <div>
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <Link
                                            href={`/groups/${exp.groupId}`}
                                            className="font-medium text-sm hover:underline"
                                        >
                                            {exp.description}
                                        </Link>
                                        <Badge variant="outline">{exp.groupName}</Badge>
                                        {exp.status === SharedExpenseStatus.Disputed && (
                                            <Badge variant="destructive">Contestada</Badge>
                                        )}
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Pago por {exp.paidByMemberName} • Total{" "}
                                        {formatCurrency(exp.totalAmountCents)} • Sua parte:{" "}
                                        <strong className="text-foreground">
                                            {formatCurrency(exp.myShareAmountCents)}
                                        </strong>{" "}
                                        • {formatShortDate(exp.billingDate)}
                                    </p>
                                    {exp.disputeReason && (
                                        <p className="text-xs text-rose-600 mt-1">
                                            Motivo: &ldquo;{exp.disputeReason}&rdquo;
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center gap-2 flex-wrap">
                                {exp.installmentGroupId && (
                                    <Button
                                        size="sm"
                                        variant="secondary"
                                        disabled={busyKey === `exp-${exp.expenseId}`}
                                        onClick={() => handleApproveExpense(exp, true)}
                                    >
                                        <CheckCheck className="mr-1 h-3.5 w-3.5" />
                                        Aprovar todas ({exp.totalInstallments}x)
                                    </Button>
                                )}
                                <Button
                                    size="sm"
                                    disabled={busyKey === `exp-${exp.expenseId}`}
                                    onClick={() => handleApproveExpense(exp, false)}
                                >
                                    <Check className="mr-1 h-3.5 w-3.5" />
                                    Aprovar
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                        setReasonText("");
                                        setReasonModal({
                                            kind: exp.installmentGroupId
                                                ? "expense-batch"
                                                : "expense",
                                            groupId: exp.groupId,
                                            id: exp.installmentGroupId ?? exp.expenseId,
                                            title: `Contestar "${exp.description}"`,
                                        });
                                    }}
                                >
                                    Contestar
                                </Button>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>

            {/* Dialog de motivo (contestação / rejeição) */}
            <Dialog
                open={Boolean(reasonModal)}
                onOpenChange={(o) => !o && setReasonModal(null)}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{reasonModal?.title}</DialogTitle>
                        <DialogDescription>
                            Informe o motivo para que o outro participante possa revisar ou corrigir.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-2">
                        <Label htmlFor="reason-input">Motivo</Label>
                        <Textarea
                            id="reason-input"
                            rows={3}
                            maxLength={300}
                            placeholder="Ex.: O valor da nota foi R$ 85,00, não R$ 95,00"
                            value={reasonText}
                            onChange={(e) => setReasonText(e.target.value)}
                        />
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setReasonModal(null)}
                        >
                            Cancelar
                        </Button>
                        <Button variant="destructive" onClick={handleSubmitReason}>
                            Enviar
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Dialog de confirmação de acerto */}
            <Dialog
                open={Boolean(confirmSettlement)}
                onOpenChange={(o) => !o && setConfirmSettlement(null)}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Confirmar Acerto</DialogTitle>
                        <DialogDescription>
                            {confirmSettlement
                                ? `${confirmSettlement.fromMemberName} → ${confirmSettlement.toMemberName}: ${formatCurrency(confirmSettlement.amountCents)}`
                                : ""}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="rounded-lg border p-3 space-y-3 bg-muted/20">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <p className="text-sm font-medium">
                                    Lançar na minha conta pessoal
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Atualiza o saldo bancário como acerto sem distorcer sua renda.
                                </p>
                            </div>
                            <Switch
                                checked={createTx && accounts.length > 0}
                                onCheckedChange={setCreateTx}
                                disabled={accounts.length === 0}
                            />
                        </div>

                        {createTx && accounts.length > 0 && (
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

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setConfirmSettlement(null)}
                        >
                            Cancelar
                        </Button>
                        <Button onClick={handleConfirmSettlement}>
                            Confirmar Acerto
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
