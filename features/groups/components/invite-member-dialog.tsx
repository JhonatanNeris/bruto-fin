"use client";

import { useState } from "react";
import { Check, Copy, Link2, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import type { CreatedInvitationResult, GroupMember } from "@/lib/types";
import { apiRequest } from "@/features/groups/lib/api-client";

interface InviteMemberDialogProps {
    groupId: number;
    offlineMembers: GroupMember[];
    defaultTargetMemberId?: number | null;
    trigger?: React.ReactNode;
    onCreated?: () => void;
}

export function InviteMemberDialog({
    groupId,
    offlineMembers,
    defaultTargetMemberId = null,
    trigger,
    onCreated,
}: InviteMemberDialogProps) {
    const [open, setOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [email, setEmail] = useState("");
    const [targetMemberId, setTargetMemberId] = useState<string>(
        defaultTargetMemberId ? String(defaultTargetMemberId) : "none"
    );
    const [expiresInDays, setExpiresInDays] = useState("7");
    const [createdToken, setCreatedToken] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    const inviteUrl =
        createdToken && typeof window !== "undefined"
            ? `${window.location.origin}/invite/${createdToken}`
            : createdToken
              ? `/invite/${createdToken}`
              : "";

    const handleOpenChange = (next: boolean) => {
        setOpen(next);
        if (next) {
            const target = defaultTargetMemberId
                ? offlineMembers.find((m) => m.id === defaultTargetMemberId)
                : null;
            setTargetMemberId(defaultTargetMemberId ? String(defaultTargetMemberId) : "none");
            setEmail(target?.email ?? "");
            setCreatedToken(null);
            setCopied(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (saving) return;

        try {
            setSaving(true);
            const result = await apiRequest<CreatedInvitationResult>(
                `/api/groups/${groupId}/invitations`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        invitedEmail: email.trim() || null,
                        targetMemberId:
                            targetMemberId !== "none" ? Number(targetMemberId) : null,
                        expiresInDays: Number(expiresInDays) || 7,
                    }),
                }
            );

            setCreatedToken(result.token);
            toast.success("Convite criado! Copie o link abaixo para enviar.");
            onCreated?.();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Erro ao gerar convite."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleCopy = async () => {
        if (!inviteUrl) return;
        await navigator.clipboard.writeText(inviteUrl);
        setCopied(true);
        toast.success("Link de convite copiado!");
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                {trigger ?? (
                    <Button variant="outline" size="sm">
                        <Mail className="mr-2 h-4 w-4" />
                        Convidar
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Link2 className="h-5 w-5" />
                        Convidar Participante
                    </DialogTitle>
                    <DialogDescription>
                        Gere um link de convite por e-mail ou aberto. Você pode vincular a um membro offline existente.
                    </DialogDescription>
                </DialogHeader>

                {!createdToken ? (
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="invite-email">
                                E-mail do convidado (opcional)
                            </Label>
                            <Input
                                id="invite-email"
                                type="email"
                                placeholder="Deixe vazio para link aberto"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">
                                Se informado, o convite também aparece automaticamente na caixa de pendências da pessoa.
                            </p>
                        </div>

                        {offlineMembers.length > 0 && (
                            <div className="space-y-2">
                                <Label>Vincular a membro offline (opcional)</Label>
                                <Select
                                    value={targetMemberId}
                                    onValueChange={setTargetMemberId}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">
                                            Criar novo membro no grupo
                                        </SelectItem>
                                        {offlineMembers.map((m) => (
                                            <SelectItem key={m.id} value={String(m.id)}>
                                                Vincular a {m.displayName} (mantém histórico)
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="invite-days">Validade (dias)</Label>
                            <Input
                                id="invite-days"
                                type="number"
                                min={1}
                                max={30}
                                value={expiresInDays}
                                onChange={(e) => setExpiresInDays(e.target.value)}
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
                                {saving ? "Gerando..." : "Gerar Convite"}
                            </Button>
                        </DialogFooter>
                    </form>
                ) : (
                    <div className="space-y-4">
                        <div className="rounded-lg border bg-emerald-50/60 dark:bg-emerald-950/30 p-3 text-sm">
                            <p className="font-medium text-emerald-800 dark:text-emerald-300">
                                Link gerado com sucesso!
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                                Por segurança, este link completo só é exibido agora. Copie e compartilhe com a pessoa convidada.
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <Input readOnly value={inviteUrl} className="font-mono text-xs" />
                            <Button type="button" onClick={handleCopy} variant="secondary">
                                {copied ? (
                                    <Check className="h-4 w-4 text-emerald-600" />
                                ) : (
                                    <Copy className="h-4 w-4" />
                                )}
                            </Button>
                        </div>
                        <DialogFooter>
                            <Button onClick={() => setOpen(false)}>Concluir</Button>
                        </DialogFooter>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
