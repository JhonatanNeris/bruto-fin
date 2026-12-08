"use client";

import { useState } from "react";
import { Plus, Trash2, Users } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    GroupApprovalPolicy,
    GroupType,
    type SharedGroupDetail,
} from "@/lib/types";
import { apiRequest } from "@/features/groups/lib/api-client";
import {
    APPROVAL_POLICY_LABELS,
    GROUP_TYPE_LABELS,
} from "@/features/groups/lib/formatters";

interface OfflineDraft {
    displayName: string;
    email: string;
    defaultSplitWeight: string;
}

interface CreateGroupDialogProps {
    onCreated?: (group: SharedGroupDetail) => void;
    trigger?: React.ReactNode;
}

export function CreateGroupDialog({ onCreated, trigger }: CreateGroupDialogProps) {
    const [open, setOpen] = useState(false);
    const [saving, setSaving] = useState(false);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [type, setType] = useState<GroupType>(GroupType.Couple);
    const [approvalPolicy, setApprovalPolicy] = useState<GroupApprovalPolicy>(
        GroupApprovalPolicy.RequiredForAll
    );
    const [thresholdCents, setThresholdCents] = useState(10000);
    const [ownerWeight, setOwnerWeight] = useState("");
    const [offlineMembers, setOfflineMembers] = useState<OfflineDraft[]>([]);

    const resetForm = () => {
        setName("");
        setDescription("");
        setType(GroupType.Couple);
        setApprovalPolicy(GroupApprovalPolicy.RequiredForAll);
        setThresholdCents(10000);
        setOwnerWeight("");
        setOfflineMembers([]);
    };

    const addOfflineRow = () => {
        setOfflineMembers((prev) => [
            ...prev,
            { displayName: "", email: "", defaultSplitWeight: "" },
        ]);
    };

    const updateOfflineRow = (idx: number, patch: Partial<OfflineDraft>) => {
        setOfflineMembers((prev) =>
            prev.map((row, i) => (i === idx ? { ...row, ...patch } : row))
        );
    };

    const removeOfflineRow = (idx: number) => {
        setOfflineMembers((prev) => prev.filter((_, i) => i !== idx));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (saving) return;

        if (
            approvalPolicy === GroupApprovalPolicy.RequiredAboveThreshold &&
            thresholdCents <= 0
        ) {
            toast.error("Informe um valor limite maior que zero.");
            return;
        }

        try {
            setSaving(true);
            const parsedOwnerWeight = ownerWeight.trim()
                ? Number(ownerWeight.replace(",", "."))
                : null;

            const payload = {
                name: name.trim(),
                description: description.trim() || null,
                type,
                approvalPolicy,
                approvalThresholdCents:
                    approvalPolicy === GroupApprovalPolicy.RequiredAboveThreshold
                        ? thresholdCents
                        : null,
                defaultCurrency: "BRL",
                ownerDefaultSplitWeight:
                    parsedOwnerWeight && Number.isFinite(parsedOwnerWeight)
                        ? parsedOwnerWeight
                        : null,
                initialOfflineMembers: offlineMembers
                    .filter((m) => m.displayName.trim().length > 0)
                    .map((m) => {
                        const w = m.defaultSplitWeight.trim()
                            ? Number(m.defaultSplitWeight.replace(",", "."))
                            : null;
                        return {
                            displayName: m.displayName.trim(),
                            email: m.email.trim() || null,
                            defaultSplitWeight: w && Number.isFinite(w) ? w : null,
                        };
                    }),
            };

            const created = await apiRequest<SharedGroupDetail>("/api/groups", {
                method: "POST",
                body: JSON.stringify(payload),
            });

            toast.success(`Grupo "${created.name}" criado com sucesso!`);
            resetForm();
            setOpen(false);
            onCreated?.(created);
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao criar grupo.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {trigger ?? (
                    <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        Novo Grupo
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        Criar Grupo Compartilhado
                    </DialogTitle>
                    <DialogDescription>
                        Organize contas de casal, família, casa ou viagem e divida compras com clareza.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="group-name">Nome do grupo</Label>
                            <Input
                                id="group-name"
                                placeholder="Ex.: Casa / Casal"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                minLength={2}
                                maxLength={100}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Tipo</Label>
                            <Select
                                value={String(type)}
                                onValueChange={(v) => setType(Number(v) as GroupType)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.entries(GROUP_TYPE_LABELS).map(([k, label]) => (
                                        <SelectItem key={k} value={k}>
                                            {label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="group-desc">Descrição (opcional)</Label>
                        <Textarea
                            id="group-desc"
                            placeholder="Ex.: Despesas fixas, supermercado e compras parceladas da casa"
                            rows={2}
                            maxLength={300}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Política de aprovação</Label>
                            <Select
                                value={String(approvalPolicy)}
                                onValueChange={(v) =>
                                    setApprovalPolicy(Number(v) as GroupApprovalPolicy)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.entries(APPROVAL_POLICY_LABELS).map(([k, label]) => (
                                        <SelectItem key={k} value={k}>
                                            {label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="owner-weight">Seu peso padrão (opcional)</Label>
                            <Input
                                id="owner-weight"
                                placeholder="Ex.: 60 (p/ divisão 60/40)"
                                value={ownerWeight}
                                onChange={(e) => setOwnerWeight(e.target.value)}
                            />
                        </div>
                    </div>

                    {approvalPolicy === GroupApprovalPolicy.RequiredAboveThreshold && (
                        <div className="space-y-2">
                            <Label htmlFor="threshold-cents">
                                Exigir aprovação a partir de
                            </Label>
                            <CurrencyInput
                                id="threshold-cents"
                                valueCents={thresholdCents}
                                onValueChange={setThresholdCents}
                                required
                            />
                        </div>
                    )}

                    <div className="space-y-3 rounded-lg border p-3 bg-muted/20">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium">
                                    Participantes iniciais sem conta (opcional)
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Você poderá convidá-los e vincular à conta deles depois sem perder histórico.
                                </p>
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={addOfflineRow}
                            >
                                <Plus className="mr-1 h-3.5 w-3.5" />
                                Pessoa
                            </Button>
                        </div>

                        {offlineMembers.map((row, idx) => (
                            <div
                                key={idx}
                                className="grid grid-cols-12 gap-2 items-center"
                            >
                                <Input
                                    className="col-span-5"
                                    placeholder="Nome"
                                    value={row.displayName}
                                    onChange={(e) =>
                                        updateOfflineRow(idx, { displayName: e.target.value })
                                    }
                                    required
                                />
                                <Input
                                    className="col-span-4"
                                    placeholder="E-mail (opc.)"
                                    type="email"
                                    value={row.email}
                                    onChange={(e) =>
                                        updateOfflineRow(idx, { email: e.target.value })
                                    }
                                />
                                <Input
                                    className="col-span-2"
                                    placeholder="Peso"
                                    value={row.defaultSplitWeight}
                                    onChange={(e) =>
                                        updateOfflineRow(idx, {
                                            defaultSplitWeight: e.target.value,
                                        })
                                    }
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="col-span-1 text-destructive"
                                    onClick={() => removeOfflineRow(idx)}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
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
                            {saving ? "Criando..." : "Criar Grupo"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
