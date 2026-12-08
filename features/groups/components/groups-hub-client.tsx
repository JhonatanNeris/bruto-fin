"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowDownLeft,
    ArrowRight,
    ArrowUpRight,
    Bell,
    Scale,
    Users,
} from "lucide-react";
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
import type {
    Account,
    PendingActions,
    SharedGroupSummary,
} from "@/lib/types";
import { formatCurrency, cn } from "@/lib/utils";
import { apiRequest } from "@/features/groups/lib/api-client";
import {
    APPROVAL_POLICY_LABELS,
    GROUP_ROLE_LABELS,
    GROUP_TYPE_LABELS,
} from "@/features/groups/lib/formatters";
import { CreateGroupDialog } from "@/features/groups/components/create-group-dialog";
import { PendingActionsPanel } from "@/features/groups/components/pending-actions-panel";

interface GroupsHubClientProps {
    initialGroups: SharedGroupSummary[];
    initialPending: PendingActions;
    accounts: Account[];
}

export function GroupsHubClient({
    initialGroups,
    initialPending,
    accounts,
}: GroupsHubClientProps) {
    const router = useRouter();
    const [groups, setGroups] = useState<SharedGroupSummary[]>(initialGroups);
    const [pending, setPending] = useState<PendingActions>(initialPending);
    const [showArchived, setShowArchived] = useState(false);

    const refresh = useCallback(
        async (includeArchived = showArchived) => {
            try {
                const [nextGroups, nextPending] = await Promise.all([
                    apiRequest<SharedGroupSummary[]>(
                        `/api/groups?includeArchived=${includeArchived}`
                    ),
                    apiRequest<PendingActions>("/api/invitations/pending"),
                ]);
                setGroups(nextGroups);
                setPending(nextPending);
                router.refresh();
            } catch {
                // fallback silencioso
            }
        },
        [showArchived, router]
    );

    const activeGroups = groups.filter((g) => !g.isArchived);
    const totalReceivable = activeGroups.reduce(
        (acc, g) => acc + (g.myDueBalanceCents > 0 ? g.myDueBalanceCents : 0),
        0
    );
    const totalPayable = activeGroups.reduce(
        (acc, g) => acc + (g.myDueBalanceCents < 0 ? -g.myDueBalanceCents : 0),
        0
    );
    const netBalance = totalReceivable - totalPayable;

    return (
        <div className="flex flex-col gap-6 p-4 md:p-6">
            <PageHeader
                title="Grupos & Divisão de Despesas"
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
                            {showArchived ? "Ocultar arquivados" : "Ver arquivados"}
                        </Button>
                        <CreateGroupDialog
                            onCreated={(created) => {
                                refresh();
                                router.push(`/groups/${created.id}`);
                            }}
                        />
                    </div>
                }
            />

            {/* KPIs globais */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="A Receber (Exigível)"
                    value={formatCurrency(totalReceivable)}
                    icon={ArrowDownLeft}
                    description="Total que outros membros te devem agora"
                />
                <StatCard
                    title="A Pagar (Exigível)"
                    value={formatCurrency(totalPayable)}
                    icon={ArrowUpRight}
                    description="Total que você deve nos grupos este mês"
                />
                <StatCard
                    title="Saldo Líquido"
                    value={`${netBalance >= 0 ? "+" : "-"}${formatCurrency(Math.abs(netBalance))}`}
                    icon={Scale}
                    description="Diferença entre a receber e a pagar"
                />
                <StatCard
                    title="Pendências"
                    value={String(pending.totalCount)}
                    icon={Bell}
                    description="Convites, aprovações e acertos pendentes"
                />
            </div>

            {/* Caixa de pendências */}
            <PendingActionsPanel
                pending={pending}
                accounts={accounts}
                onChanged={() => refresh()}
            />

            {/* Lista de Grupos */}
            {groups.length === 0 ? (
                <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-12 text-center gap-3">
                        <Users className="h-10 w-10 text-muted-foreground" />
                        <div>
                            <h3 className="text-lg font-semibold">
                                Nenhum grupo compartilhado ainda
                            </h3>
                            <p className="text-sm text-muted-foreground max-w-md mt-1">
                                Crie um grupo para dividir contas do casal, família, casa ou viagem — com suporte a parcelas, aprovação mútua e acertos integrados.
                            </p>
                        </div>
                        <CreateGroupDialog
                            onCreated={(created) => {
                                refresh();
                                router.push(`/groups/${created.id}`);
                            }}
                        />
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {groups.map((group) => {
                        const isReceivable = group.myDueBalanceCents > 0;
                        const isPayable = group.myDueBalanceCents < 0;

                        return (
                            <Card
                                key={group.id}
                                className={cn(
                                    "flex flex-col justify-between transition-shadow hover:shadow-md",
                                    group.isArchived && "opacity-70"
                                )}
                            >
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <CardTitle className="text-lg">
                                                {group.name}
                                            </CardTitle>
                                            <CardDescription className="mt-0.5 line-clamp-2">
                                                {group.description ||
                                                    APPROVAL_POLICY_LABELS[
                                                        group.approvalPolicy
                                                    ]}
                                            </CardDescription>
                                        </div>
                                        <div className="flex flex-col items-end gap-1">
                                            <Badge variant="outline">
                                                {GROUP_TYPE_LABELS[group.type]}
                                            </Badge>
                                            {group.isArchived && (
                                                <Badge variant="secondary">
                                                    Arquivado
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                </CardHeader>

                                <CardContent className="space-y-3">
                                    <div className="flex items-center justify-between rounded-lg bg-muted/40 px-3 py-2.5">
                                        <span className="text-xs text-muted-foreground">
                                            Seu saldo atual
                                        </span>
                                        <span
                                            className={cn(
                                                "text-base font-bold tabular-nums",
                                                isReceivable && "text-emerald-600",
                                                isPayable && "text-rose-600"
                                            )}
                                        >
                                            {isReceivable
                                                ? `Recebe ${formatCurrency(group.myDueBalanceCents)}`
                                                : isPayable
                                                  ? `Deve ${formatCurrency(-group.myDueBalanceCents)}`
                                                  : "Tudo quitado"}
                                        </span>
                                    </div>

                                    {group.myFutureBalanceCents !== 0 && (
                                        <p className="text-xs text-muted-foreground flex items-center justify-between">
                                            <span>Parcelas futuras:</span>
                                            <span className="font-medium tabular-nums">
                                                {group.myFutureBalanceCents > 0
                                                    ? `+${formatCurrency(group.myFutureBalanceCents)}`
                                                    : `-${formatCurrency(-group.myFutureBalanceCents)}`}
                                            </span>
                                        </p>
                                    )}

                                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                                        <span>
                                            {group.activeMembersCount}{" "}
                                            {group.activeMembersCount === 1
                                                ? "membro"
                                                : "membros"}{" "}
                                            • {GROUP_ROLE_LABELS[group.currentUserRole]}
                                        </span>
                                        {group.pendingActionsCount > 0 && (
                                            <Badge className="bg-amber-500 text-white hover:bg-amber-600">
                                                {group.pendingActionsCount} pendência(s)
                                            </Badge>
                                        )}
                                    </div>
                                </CardContent>

                                <CardFooter className="pt-2 border-t">
                                    <Button asChild variant="ghost" className="w-full justify-between">
                                        <Link href={`/groups/${group.id}`}>
                                            Abrir grupo
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    </Button>
                                </CardFooter>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
