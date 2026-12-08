"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, LogIn, Users, X } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/logo";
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
import { InvitationStatus, type InvitationPreview } from "@/lib/types";
import { apiRequest } from "@/features/groups/lib/api-client";
import {
    formatShortDate,
    GROUP_TYPE_LABELS,
    INVITATION_STATUS_LABELS,
} from "@/features/groups/lib/formatters";

interface InviteAcceptClientProps {
    token: string;
    preview: InvitationPreview | null;
    isAuthenticated: boolean;
}

export function InviteAcceptClient({
    token,
    preview,
    isAuthenticated,
}: InviteAcceptClientProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    if (!preview) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
                <Card className="w-full max-w-md text-center">
                    <CardHeader>
                        <div className="mx-auto mb-2">
                            <Logo />
                        </div>
                        <CardTitle>Convite não encontrado</CardTitle>
                        <CardDescription>
                            Este link de convite é inválido ou já foi removido.
                        </CardDescription>
                    </CardHeader>
                    <CardFooter className="justify-center">
                        <Button asChild>
                            <Link href="/groups">Ir para meus grupos</Link>
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        );
    }

    const canRespond =
        preview.status === InvitationStatus.Pending && !preview.isExpired;

    const handleAccept = async () => {
        try {
            setLoading(true);
            await apiRequest(`/api/invitations/${encodeURIComponent(token)}/accept`, {
                method: "POST",
            });
            toast.success(`Bem-vindo(a) ao grupo "${preview.groupName}"!`);
            router.push(`/groups/${preview.groupId}`);
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao aceitar convite.");
        } finally {
            setLoading(false);
        }
    };

    const handleDecline = async () => {
        try {
            setLoading(true);
            await apiRequest(`/api/invitations/${encodeURIComponent(token)}/decline`, {
                method: "POST",
            });
            toast.info("Convite recusado.");
            router.push("/groups");
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao recusar convite.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
            <Card className="w-full max-w-md shadow-lg">
                <CardHeader className="text-center space-y-2">
                    <div className="mx-auto mb-2">
                        <Logo />
                    </div>
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <Users className="h-6 w-6" />
                    </div>
                    <CardTitle className="text-2xl">{preview.groupName}</CardTitle>
                    <CardDescription>
                        <strong>{preview.invitedByName || "Alguém"}</strong> convidou você para dividir despesas neste grupo.
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3 text-sm">
                    <div className="rounded-lg border p-3 space-y-2 bg-muted/20">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Tipo:</span>
                            <Badge variant="outline">
                                {GROUP_TYPE_LABELS[preview.groupType]}
                            </Badge>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Status:</span>
                            <Badge variant={canRespond ? "default" : "secondary"}>
                                {INVITATION_STATUS_LABELS[preview.status]}
                            </Badge>
                        </div>
                        {preview.targetMemberName && (
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Perfil vinculado:</span>
                                <span className="font-medium">
                                    {preview.targetMemberName} (mantém histórico)
                                </span>
                            </div>
                        )}
                        {preview.invitedEmail && (
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">E-mail convidado:</span>
                                <span className="font-medium">{preview.invitedEmail}</span>
                            </div>
                        )}
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Validade:</span>
                            <span>{formatShortDate(preview.expiresAtUtc)}</span>
                        </div>
                    </div>
                </CardContent>

                <CardFooter className="flex flex-col gap-2">
                    {!canRespond ? (
                        <Button asChild className="w-full">
                            <Link href="/groups">Voltar para Grupos</Link>
                        </Button>
                    ) : !isAuthenticated ? (
                        <Button asChild className="w-full">
                            <Link href={`/auth?next=${encodeURIComponent(`/invite/${token}`)}`}>
                                <LogIn className="mr-2 h-4 w-4" />
                                Entrar na minha conta para aceitar
                            </Link>
                        </Button>
                    ) : (
                        <div className="flex w-full gap-2">
                            <Button
                                className="flex-1"
                                disabled={loading}
                                onClick={handleAccept}
                            >
                                <Check className="mr-2 h-4 w-4" />
                                Aceitar convite
                            </Button>
                            <Button
                                variant="outline"
                                disabled={loading}
                                onClick={handleDecline}
                            >
                                <X className="mr-2 h-4 w-4" />
                                Recusar
                            </Button>
                        </div>
                    )}
                </CardFooter>
            </Card>
        </div>
    );
}
