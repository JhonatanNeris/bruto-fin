"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { KeyRound, Monitor, Moon, Palette, Sun, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { UserProfile } from "@/lib/types";
import { apiRequest } from "@/features/groups/lib/api-client";

interface SettingsClientProps {
    initialProfile: UserProfile | null;
}

const emptySubscribe = () => () => {};

export function SettingsClient({ initialProfile }: SettingsClientProps) {
    const router = useRouter();
    const { theme, setTheme } = useTheme();
    const mounted = useSyncExternalStore(
        emptySubscribe,
        () => true,
        () => false
    );
    const [name, setName] = useState(initialProfile?.name ?? "");
    const [savingProfile, setSavingProfile] = useState(false);

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmNewPassword, setConfirmNewPassword] = useState("");
    const [savingPassword, setSavingPassword] = useState(false);

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setSavingProfile(true);
            await apiRequest<UserProfile>("/api/user/me", {
                method: "PUT",
                body: JSON.stringify({ name: name.trim() }),
            });
            toast.success("Perfil atualizado!");
            router.refresh();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Erro ao atualizar perfil."
            );
        } finally {
            setSavingProfile(false);
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmNewPassword) {
            toast.error("As novas senhas não coincidem.");
            return;
        }
        try {
            setSavingPassword(true);
            await apiRequest("/api/user/me/password", {
                method: "PUT",
                body: JSON.stringify({
                    currentPassword,
                    newPassword,
                    confirmNewPassword,
                }),
            });
            toast.success("Senha alterada com sucesso!");
            setCurrentPassword("");
            setNewPassword("");
            setConfirmNewPassword("");
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Erro ao alterar senha."
            );
        } finally {
            setSavingPassword(false);
        }
    };

    return (
        <div className="flex flex-col gap-6 p-4 md:p-6">
            <PageHeader title="Perfil & Segurança" />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                            <UserIcon className="h-4 w-4" />
                            Dados do Perfil
                        </CardTitle>
                        <CardDescription>
                            Seu nome exibido no painel e nos grupos compartilhados.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSaveProfile} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="prof-email">E-mail</Label>
                                <Input
                                    id="prof-email"
                                    value={initialProfile?.email ?? ""}
                                    disabled
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="prof-name">Nome</Label>
                                <Input
                                    id="prof-name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    minLength={2}
                                    maxLength={100}
                                />
                            </div>
                            <Button type="submit" disabled={savingProfile}>
                                {savingProfile ? "Salvando..." : "Salvar perfil"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                            <KeyRound className="h-4 w-4" />
                            Alterar Senha
                        </CardTitle>
                        <CardDescription>
                            Use uma senha forte com pelo menos 6 caracteres.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleChangePassword} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="cur-pwd">Senha atual</Label>
                                <Input
                                    id="cur-pwd"
                                    type="password"
                                    value={currentPassword}
                                    onChange={(e) =>
                                        setCurrentPassword(e.target.value)
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="new-pwd">Nova senha</Label>
                                <Input
                                    id="new-pwd"
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                    minLength={6}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="cnf-pwd">Confirmar nova senha</Label>
                                <Input
                                    id="cnf-pwd"
                                    type="password"
                                    value={confirmNewPassword}
                                    onChange={(e) =>
                                        setConfirmNewPassword(e.target.value)
                                    }
                                    required
                                    minLength={6}
                                />
                            </div>
                            <Button type="submit" disabled={savingPassword}>
                                {savingPassword ? "Alterando..." : "Atualizar senha"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Palette className="h-4 w-4" />
                            Aparência
                        </CardTitle>
                        <CardDescription>
                            Escolha entre tema claro, escuro ou acompanhar automaticamente o sistema.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            {(
                                [
                                    {
                                        value: "light",
                                        label: "Claro",
                                        desc: "Fundo claro e contraste suave",
                                        icon: Sun,
                                    },
                                    {
                                        value: "dark",
                                        label: "Escuro",
                                        desc: "Confortável para uso noturno",
                                        icon: Moon,
                                    },
                                    {
                                        value: "system",
                                        label: "Sistema",
                                        desc: "Segue a preferência do dispositivo",
                                        icon: Monitor,
                                    },
                                ] as const
                            ).map((option) => {
                                const Icon = option.icon;
                                const active = mounted && theme === option.value;
                                return (
                                    <button
                                        key={option.value}
                                        type="button"
                                        onClick={() => setTheme(option.value)}
                                        className={cn(
                                            "flex items-start gap-3 rounded-xl border p-4 text-left transition-all cursor-pointer",
                                            active
                                                ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                                                : "hover:bg-muted/50"
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                                                active
                                                    ? "bg-primary text-primary-foreground"
                                                    : "bg-muted text-muted-foreground"
                                            )}
                                        >
                                            <Icon className="h-4 w-4" />
                                        </span>
                                        <div>
                                            <p className="text-sm font-semibold">
                                                {option.label}
                                            </p>
                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                {option.desc}
                                            </p>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
