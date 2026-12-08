"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Archive,
    ArrowLeft,
    ArrowRight,
    CalendarClock,
    Check,
    CheckCheck,
    HandCoins,
    Landmark,
    LayoutDashboard,
    Receipt,
    Scale,
    Settings,
    Target,
    Trash2,
    UserPlus,
    Users,
    X,
} from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CurrencyInput } from "@/components/ui/currency-input";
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
import {
    GroupApprovalPolicy,
    GroupMemberStatus,
    GroupRole,
    InvitationStatus,
    SettlementStatus,
    SharedExpenseStatus,
    SplitConfirmationStatus,
    type Account,
    type GroupBalances,
    type GroupDashboard,
    type GroupInvitation,
    type SharedAccount,
    type SharedExpense,
    type SharedGroupDetail,
    type SharedRecurringExpense,
    type SharedSettlement,
} from "@/lib/types";
import { formatCurrency, cn } from "@/lib/utils";
import { apiRequest } from "@/features/groups/lib/api-client";
import {
    APPROVAL_POLICY_LABELS,
    EXPENSE_STATUS_META,
    formatMonthYear,
    formatShortDate,
    GROUP_ROLE_LABELS,
    GROUP_TYPE_LABELS,
    INVITATION_STATUS_LABELS,
    SETTLEMENT_STATUS_META,
    SPLIT_CONFIRMATION_LABELS,
    SPLIT_TYPE_LABELS,
} from "@/features/groups/lib/formatters";
import { SharedExpenseDialog } from "@/features/groups/components/shared-expense-dialog";
import { SettlementDialog } from "@/features/groups/components/settlement-dialog";
import { InviteMemberDialog } from "@/features/groups/components/invite-member-dialog";
import { GroupDashboardTab } from "@/features/groups/components/group-dashboard-tab";
import { GroupPlanningTab } from "@/features/groups/components/group-planning-tab";
import { GroupAccountsRecurringsTab } from "@/features/groups/components/group-accounts-recurrings-tab";

type TabId =
    | "dashboard"
    | "balances"
    | "expenses"
    | "settlements"
    | "planning"
    | "workspace"
    | "members";

interface GroupDetailClientProps {
    initialGroup: SharedGroupDetail;
    initialBalances: GroupBalances;
    initialDashboard: GroupDashboard;
    initialExpenses: SharedExpense[];
    initialSettlements: SharedSettlement[];
    initialInvitations: GroupInvitation[];
    initialJointAccounts: SharedAccount[];
    initialRecurrings: SharedRecurringExpense[];
    accounts: Account[];
}

export function GroupDetailClient({
    initialGroup,
    initialBalances,
    initialDashboard,
    initialExpenses,
    initialSettlements,
    initialInvitations,
    initialJointAccounts,
    initialRecurrings,
    accounts,
}: GroupDetailClientProps) {
    const router = useRouter();
    const [tab, setTab] = useState<TabId>("dashboard");
    const [group, setGroup] = useState<SharedGroupDetail>(initialGroup);
    const [balances, setBalances] = useState<GroupBalances>(initialBalances);
    const [dashboard, setDashboard] = useState<GroupDashboard>(initialDashboard);
    const [expenses, setExpenses] = useState<SharedExpense[]>(initialExpenses);
    const [settlements, setSettlements] =
        useState<SharedSettlement[]>(initialSettlements);
    const [invitations, setInvitations] =
        useState<GroupInvitation[]>(initialInvitations);
    const [jointAccounts, setJointAccounts] =
        useState<SharedAccount[]>(initialJointAccounts);
    const [recurrings, setRecurrings] =
        useState<SharedRecurringExpense[]>(initialRecurrings);

    // Visão de saldos (vencido agora vs total projetado)
    const [showProjected, setShowProjected] = useState(false);

    // Filtro de despesas
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [searchFilter, setSearchFilter] = useState("");

    // Modal de acerto pré-preenchido via sugestão
    const [settlementPreset, setSettlementPreset] = useState<{
        fromMemberId: number;
        toMemberId: number;
        amountCents: number;
    } | null>(null);
    const [settlementDialogOpen, setSettlementDialogOpen] = useState(false);

    // Modal de contestação / rejeição
    const [reasonModal, setReasonModal] = useState<{
        kind: "expense" | "expense-batch" | "settlement";
        id: number | string;
        title: string;
    } | null>(null);
    const [reasonText, setReasonText] = useState("");

    // Modal de confirmação de acerto
    const [confirmingSettlement, setConfirmingSettlement] =
        useState<SharedSettlement | null>(null);
    const [confirmCreateTx, setConfirmCreateTx] = useState(false);
    const [confirmAccountId, setConfirmAccountId] = useState<string>(
        accounts[0] ? String(accounts[0].id) : ""
    );

    // Form de membro offline
    const [offlineName, setOfflineName] = useState("");
    const [offlineEmail, setOfflineEmail] = useState("");
    const [offlineWeight, setOfflineWeight] = useState("");

    // Form de configurações do grupo
    const [cfgName, setCfgName] = useState(initialGroup.name);
    const [cfgDesc, setCfgDesc] = useState(initialGroup.description ?? "");
    const [cfgPolicy, setCfgPolicy] = useState<GroupApprovalPolicy>(
        initialGroup.approvalPolicy
    );
    const [cfgThresholdCents, setCfgThresholdCents] = useState(
        initialGroup.approvalThresholdCents ?? 10000
    );

    const isAdminOrOwner =
        group.currentUserRole === GroupRole.Admin ||
        group.currentUserRole === GroupRole.Owner;
    const isOwner = group.currentUserRole === GroupRole.Owner;

    const activeMembers = useMemo(
        () => group.members.filter((m) => m.status === GroupMemberStatus.Active),
        [group.members]
    );
    const offlineMembers = useMemo(
        () => activeMembers.filter((m) => m.isOffline),
        [activeMembers]
    );

    const refreshAll = useCallback(async () => {
        try {
            const requests: Promise<unknown>[] = [
                apiRequest<SharedGroupDetail>(`/api/groups/${group.id}`),
                apiRequest<GroupBalances>(`/api/groups/${group.id}/balances`),
                apiRequest<{ items: SharedExpense[] }>(
                    `/api/groups/${group.id}/expenses?take=100`
                ),
                apiRequest<SharedSettlement[]>(
                    `/api/groups/${group.id}/settlements`
                ),
                apiRequest<GroupDashboard>(
                    `/api/groups/${group.id}/dashboard?month=${dashboard.month}&year=${dashboard.year}&evolutionMonths=6`
                ),
                apiRequest<SharedAccount[]>(
                    `/api/groups/${group.id}/accounts?includeArchived=true`
                ),
                apiRequest<SharedRecurringExpense[]>(
                    `/api/groups/${group.id}/recurrings`
                ),
            ];
            if (isAdminOrOwner) {
                requests.push(
                    apiRequest<GroupInvitation[]>(
                        `/api/groups/${group.id}/invitations`
                    )
                );
            }

            const results = await Promise.all(requests);
            setGroup(results[0] as SharedGroupDetail);
            setBalances(results[1] as GroupBalances);
            setExpenses((results[2] as { items: SharedExpense[] }).items);
            setSettlements(results[3] as SharedSettlement[]);
            setDashboard(results[4] as GroupDashboard);
            setJointAccounts(results[5] as SharedAccount[]);
            setRecurrings(results[6] as SharedRecurringExpense[]);
            if (isAdminOrOwner && results[7]) {
                setInvitations(results[7] as GroupInvitation[]);
            }
            router.refresh();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Erro ao atualizar dados."
            );
        }
    }, [group.id, dashboard.month, dashboard.year, isAdminOrOwner, router]);

    const visibleBalances = showProjected
        ? balances.totalProjectedBalances
        : balances.dueBalances;
    const visibleTransfers = showProjected
        ? balances.suggestedTotalTransfers
        : balances.suggestedDueTransfers;

    const filteredExpenses = useMemo(() => {
        return expenses.filter((e) => {
            if (statusFilter !== "all" && String(e.status) !== statusFilter) {
                return false;
            }
            if (
                searchFilter.trim() &&
                !e.description
                    .toLowerCase()
                    .includes(searchFilter.trim().toLowerCase())
            ) {
                return false;
            }
            return true;
        });
    }, [expenses, statusFilter, searchFilter]);

    const handleApproveExpense = async (
        exp: SharedExpense,
        batch = false
    ) => {
        try {
            const url =
                batch && exp.installmentGroupId
                    ? `/api/groups/${group.id}/expenses/installments/${exp.installmentGroupId}/respond`
                    : `/api/groups/${group.id}/expenses/${exp.id}/respond`;
            await apiRequest(url, {
                method: "POST",
                body: JSON.stringify({ accept: true }),
            });
            toast.success(batch ? "Parcelamento aprovado!" : "Despesa aprovada!");
            await refreshAll();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao aprovar.");
        }
    };

    const handleCancelExpense = async (exp: SharedExpense, batch = false) => {
        try {
            const url =
                batch && exp.installmentGroupId
                    ? `/api/groups/${group.id}/expenses/installments/${exp.installmentGroupId}`
                    : `/api/groups/${group.id}/expenses/${exp.id}`;
            await apiRequest(url, { method: "DELETE" });
            toast.success(
                batch ? "Parcelamento cancelado!" : "Despesa cancelada!"
            );
            await refreshAll();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao cancelar.");
        }
    };

    const handleSubmitReason = async () => {
        if (!reasonModal || !reasonText.trim()) {
            toast.error("Informe o motivo.");
            return;
        }
        try {
            if (reasonModal.kind === "settlement") {
                await apiRequest(
                    `/api/groups/${group.id}/settlements/${reasonModal.id}/reject`,
                    {
                        method: "POST",
                        body: JSON.stringify({ reason: reasonText.trim() }),
                    }
                );
                toast.info("Acerto rejeitado.");
            } else {
                const url =
                    reasonModal.kind === "expense-batch"
                        ? `/api/groups/${group.id}/expenses/installments/${reasonModal.id}/respond`
                        : `/api/groups/${group.id}/expenses/${reasonModal.id}/respond`;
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
            await refreshAll();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao enviar.");
        }
    };

    const handleConfirmSettlement = async () => {
        if (!confirmingSettlement) return;
        try {
            await apiRequest(
                `/api/groups/${group.id}/settlements/${confirmingSettlement.id}/confirm`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        createPersonalTransaction:
                            confirmCreateTx && accounts.length > 0,
                        accountId:
                            confirmCreateTx && confirmAccountId
                                ? Number(confirmAccountId)
                                : null,
                    }),
                }
            );
            toast.success("Acerto confirmado!");
            setConfirmingSettlement(null);
            setConfirmCreateTx(false);
            await refreshAll();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao confirmar.");
        }
    };

    const handleCancelSettlement = async (settlementId: number) => {
        try {
            await apiRequest(
                `/api/groups/${group.id}/settlements/${settlementId}`,
                { method: "DELETE" }
            );
            toast.info("Acerto cancelado.");
            await refreshAll();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao cancelar.");
        }
    };

    const handleAddOffline = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!offlineName.trim()) return;
        try {
            const w = offlineWeight.trim()
                ? Number(offlineWeight.replace(",", "."))
                : null;
            await apiRequest(`/api/groups/${group.id}/members/offline`, {
                method: "POST",
                body: JSON.stringify({
                    displayName: offlineName.trim(),
                    email: offlineEmail.trim() || null,
                    defaultSplitWeight: w && Number.isFinite(w) ? w : null,
                }),
            });
            toast.success("Membro offline adicionado!");
            setOfflineName("");
            setOfflineEmail("");
            setOfflineWeight("");
            await refreshAll();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao adicionar.");
        }
    };

    const handleRemoveMember = async (memberId: number) => {
        try {
            await apiRequest(`/api/groups/${group.id}/members/${memberId}`, {
                method: "DELETE",
            });
            toast.info("Membro removido do grupo.");
            await refreshAll();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao remover.");
        }
    };

    const handleRevokeInvite = async (invitationId: number) => {
        try {
            await apiRequest(
                `/api/groups/${group.id}/invitations/${invitationId}`,
                { method: "DELETE" }
            );
            toast.info("Convite revogado.");
            await refreshAll();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao revogar.");
        }
    };

    const handleSaveSettings = async (e: React.FormEvent) => {
        e.preventDefault();
        if (
            cfgPolicy === GroupApprovalPolicy.RequiredAboveThreshold &&
            cfgThresholdCents <= 0
        ) {
            toast.error("Informe um limite de aprovação maior que zero.");
            return;
        }
        try {
            await apiRequest(`/api/groups/${group.id}`, {
                method: "PUT",
                body: JSON.stringify({
                    name: cfgName.trim(),
                    description: cfgDesc.trim() || null,
                    type: group.type,
                    approvalPolicy: cfgPolicy,
                    approvalThresholdCents:
                        cfgPolicy === GroupApprovalPolicy.RequiredAboveThreshold
                            ? cfgThresholdCents
                            : null,
                }),
            });
            toast.success("Configurações do grupo atualizadas!");
            await refreshAll();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao salvar.");
        }
    };

    const handleArchiveToggle = async () => {
        try {
            const action = group.isArchived ? "restore" : "archive";
            await apiRequest(`/api/groups/${group.id}/${action}`, {
                method: "PATCH",
            });
            toast.success(
                group.isArchived ? "Grupo restaurado!" : "Grupo arquivado!"
            );
            await refreshAll();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao alterar status.");
        }
    };

    const pendingExpensesCount = expenses.filter(
        (e) =>
            e.status === SharedExpenseStatus.PendingApproval ||
            e.status === SharedExpenseStatus.Disputed
    ).length;

    const pendingSettlementsCount = settlements.filter(
        (s) => s.status === SettlementStatus.PendingConfirmation
    ).length;

    return (
        <div className="flex flex-col gap-6 p-4 md:p-6">
            {/* Cabeçalho */}
            <div className="flex flex-col gap-3">
                <Link
                    href="/groups"
                    className="inline-flex items-center text-xs text-muted-foreground hover:text-foreground w-fit"
                >
                    <ArrowLeft className="mr-1 h-3.5 w-3.5" />
                    Voltar para Grupos
                </Link>

                <PageHeader
                    title={group.name}
                    actions={
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline">
                                {GROUP_TYPE_LABELS[group.type]}
                            </Badge>
                            {group.isArchived && (
                                <Badge variant="secondary">Arquivado</Badge>
                            )}
                            {!group.isArchived && (
                                <>
                                    <SettlementDialog
                                        groupId={group.id}
                                        members={activeMembers}
                                        currentMemberId={group.currentMemberId}
                                        accounts={accounts}
                                        onCreated={refreshAll}
                                    />
                                    <SharedExpenseDialog
                                        groupId={group.id}
                                        members={activeMembers}
                                        currentMemberId={group.currentMemberId}
                                        onCreated={refreshAll}
                                    />
                                </>
                            )}
                        </div>
                    }
                />
                {group.description && (
                    <p className="text-sm text-muted-foreground -mt-2">
                        {group.description}
                    </p>
                )}
            </div>

            {/* Navegação por abas */}
            <div className="flex flex-wrap gap-2 border-b pb-3">
                {(
                    [
                        { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
                        { id: "balances", label: "Saldos & Acerto", icon: Scale },
                        {
                            id: "expenses",
                            label: "Despesas",
                            icon: Receipt,
                            badge: pendingExpensesCount,
                        },
                        {
                            id: "settlements",
                            label: "Acertos",
                            icon: HandCoins,
                            badge: pendingSettlementsCount,
                        },
                        { id: "planning", label: "Planejamento", icon: Target },
                        { id: "workspace", label: "Contas & Fixas", icon: Landmark },
                        { id: "members", label: "Membros & Config", icon: Settings },
                    ] as const
                ).map((t) => (
                    <Button
                        key={t.id}
                        variant={tab === t.id ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setTab(t.id)}
                        className="gap-1.5"
                    >
                        <t.icon className="h-4 w-4" />
                        {t.label}
                        {"badge" in t && t.badge > 0 && (
                            <Badge
                                variant={tab === t.id ? "secondary" : "destructive"}
                                className="ml-1 px-1.5 py-0 text-[10px]"
                            >
                                {t.badge}
                            </Badge>
                        )}
                    </Button>
                ))}
            </div>

            {/* ABA 0: DASHBOARD DA FAMÍLIA */}
            {tab === "dashboard" && (
                <GroupDashboardTab
                    groupId={group.id}
                    dashboard={dashboard}
                    onDashboardChange={setDashboard}
                />
            )}

            {/* ABA 1: SALDOS & ACERTO */}
            {tab === "balances" && (
                <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-semibold">
                                {showProjected
                                    ? "Saldos Projetados (incluindo parcelas futuras)"
                                    : `Saldos Exigíveis (até ${formatShortDate(balances.asOfDate)})`}
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                Apenas despesas aprovadas e acertos confirmados entram nos saldos.
                            </p>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                            <span className="text-muted-foreground">
                                Incluir parcelas futuras
                            </span>
                            <Switch
                                checked={showProjected}
                                onCheckedChange={setShowProjected}
                            />
                        </div>
                    </div>

                    {/* Quem deve para quem (Simplificado) */}
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base">
                                Quem deve para quem (Dívidas Simplificadas)
                            </CardTitle>
                            <CardDescription>
                                Menor número de transferências para zerar todos os saldos do grupo.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {visibleTransfers.length === 0 ? (
                                <p className="text-sm text-emerald-600 font-medium py-2">
                                    Tudo certo! Ninguém deve nada neste período.
                                </p>
                            ) : (
                                <div className="space-y-2.5">
                                    {visibleTransfers.map((tr, idx) => (
                                        <div
                                            key={idx}
                                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
                                        >
                                            <div className="flex items-center gap-2 text-sm">
                                                <span className="font-semibold">
                                                    {tr.fromMemberName}
                                                </span>
                                                <ArrowRight className="h-4 w-4 text-muted-foreground" />
                                                <span className="font-semibold">
                                                    {tr.toMemberName}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className="text-base font-bold tabular-nums">
                                                    {formatCurrency(tr.amountCents)}
                                                </span>
                                                {!group.isArchived && (
                                                    <Button
                                                        size="sm"
                                                        onClick={() => {
                                                            setSettlementPreset({
                                                                fromMemberId:
                                                                    tr.fromMemberId,
                                                                toMemberId:
                                                                    tr.toMemberId,
                                                                amountCents:
                                                                    tr.amountCents,
                                                            });
                                                            setSettlementDialogOpen(
                                                                true
                                                            );
                                                        }}
                                                    >
                                                        Acertar agora
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Cards por membro */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {visibleBalances.map((b) => (
                            <Card key={b.memberId}>
                                <CardHeader className="pb-2">
                                    <div className="flex items-center justify-between">
                                        <CardTitle className="text-base">
                                            {b.memberName}
                                        </CardTitle>
                                        {b.isOffline && (
                                            <Badge variant="outline">Offline</Badge>
                                        )}
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-2 text-xs">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Total pago em compras
                                        </span>
                                        <span className="font-medium tabular-nums">
                                            {formatCurrency(b.totalPaidCents)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Sua parte (cotas)
                                        </span>
                                        <span className="font-medium tabular-nums">
                                            {formatCurrency(b.totalOwedCents)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Acertos pagos / recebidos
                                        </span>
                                        <span className="font-medium tabular-nums">
                                            +{formatCurrency(b.settlementsPaidCents)} / -
                                            {formatCurrency(b.settlementsReceivedCents)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-t pt-2 text-sm font-bold">
                                        <span>Saldo líquido</span>
                                        <span
                                            className={cn(
                                                "tabular-nums",
                                                b.netBalanceCents > 0 &&
                                                    "text-emerald-600",
                                                b.netBalanceCents < 0 && "text-rose-600"
                                            )}
                                        >
                                            {b.netBalanceCents > 0
                                                ? `+${formatCurrency(b.netBalanceCents)}`
                                                : b.netBalanceCents < 0
                                                  ? `-${formatCurrency(-b.netBalanceCents)}`
                                                  : "R$ 0,00"}
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    {/* Parcelas futuras mês a mês */}
                    {balances.upcomingPeriods.length > 0 && (
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <CalendarClock className="h-4 w-4" />
                                    Parcelas Futuras Comprometidas
                                </CardTitle>
                                <CardDescription>
                                    Despesas parceladas que vencerão nos próximos meses.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                                    {balances.upcomingPeriods.map((p) => (
                                        <div
                                            key={`${p.year}-${p.month}`}
                                            className="rounded-lg border p-3 space-y-1"
                                        >
                                            <p className="text-sm font-semibold capitalize">
                                                {formatMonthYear(p.month, p.year)}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {p.expensesCount} parcela(s) • Total{" "}
                                                {formatCurrency(p.totalExpensesCents)}
                                            </p>
                                            <p
                                                className={cn(
                                                    "text-xs font-semibold tabular-nums",
                                                    p.myNetDeltaCents > 0 &&
                                                        "text-emerald-600",
                                                    p.myNetDeltaCents < 0 &&
                                                        "text-rose-600"
                                                )}
                                            >
                                                Seu impacto:{" "}
                                                {p.myNetDeltaCents >= 0 ? "+" : "-"}
                                                {formatCurrency(
                                                    Math.abs(p.myNetDeltaCents)
                                                )}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>
            )}

            {/* ABA 2: DESPESAS */}
            {tab === "expenses" && (
                <div className="space-y-4">
                    <div className="flex flex-wrap gap-3 items-center justify-between">
                        <Input
                            placeholder="Buscar despesa..."
                            className="max-w-xs"
                            value={searchFilter}
                            onChange={(e) => setSearchFilter(e.target.value)}
                        />
                        <Select
                            value={statusFilter}
                            onValueChange={setStatusFilter}
                        >
                            <SelectTrigger className="w-52">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todos os status</SelectItem>
                                <SelectItem
                                    value={String(SharedExpenseStatus.Approved)}
                                >
                                    Aprovadas
                                </SelectItem>
                                <SelectItem
                                    value={String(SharedExpenseStatus.PendingApproval)}
                                >
                                    Aguardando aprovação
                                </SelectItem>
                                <SelectItem
                                    value={String(SharedExpenseStatus.Disputed)}
                                >
                                    Contestadas
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {filteredExpenses.length === 0 ? (
                        <Card className="border-dashed">
                            <CardContent className="py-10 text-center text-sm text-muted-foreground">
                                Nenhuma despesa encontrada neste filtro.
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-3">
                            {filteredExpenses.map((exp) => {
                                const statusMeta = EXPENSE_STATUS_META[exp.status];
                                const mySplit = exp.splits.find(
                                    (s) => s.memberId === group.currentMemberId
                                );
                                const isMyPayerPending =
                                    exp.paidByMemberId === group.currentMemberId &&
                                    exp.payerConfirmationStatus ===
                                        SplitConfirmationStatus.Pending;
                                const canRespond =
                                    !group.isArchived &&
                                    exp.status !== SharedExpenseStatus.Cancelled &&
                                    (Boolean(mySplit) ||
                                        exp.paidByMemberId === group.currentMemberId);
                                const needsMyApproval =
                                    canRespond &&
                                    (isMyPayerPending ||
                                        mySplit?.confirmationStatus ===
                                            SplitConfirmationStatus.Pending ||
                                        mySplit?.confirmationStatus ===
                                            SplitConfirmationStatus.Disputed);

                                return (
                                    <Card key={exp.id}>
                                        <CardContent className="p-4 space-y-3">
                                            <div className="flex flex-wrap items-start justify-between gap-3">
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="font-semibold text-base">
                                                            {exp.description}
                                                        </span>
                                                        <span
                                                            className={cn(
                                                                "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                                                                statusMeta.className
                                                            )}
                                                        >
                                                            {statusMeta.label}
                                                        </span>
                                                        {exp.categoryName && (
                                                            <Badge variant="outline">
                                                                {exp.categoryName}
                                                            </Badge>
                                                        )}
                                                        {exp.totalInstallments && (
                                                            <Badge variant="secondary">
                                                                Parcela{" "}
                                                                {exp.installmentNumber}/
                                                                {exp.totalInstallments}
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-muted-foreground">
                                                        Pago por{" "}
                                                        <strong className="text-foreground">
                                                            {exp.paidByMemberName}
                                                        </strong>{" "}
                                                        • Compra em{" "}
                                                        {formatShortDate(
                                                            exp.purchaseDate
                                                        )}{" "}
                                                        • Competência{" "}
                                                        {formatShortDate(exp.billingDate)}{" "}
                                                        •{" "}
                                                        {SPLIT_TYPE_LABELS[exp.splitType]}
                                                    </p>
                                                    {exp.notes && (
                                                        <p className="text-xs text-muted-foreground italic">
                                                            &ldquo;{exp.notes}&rdquo;
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="text-right">
                                                    <p className="text-lg font-bold tabular-nums">
                                                        {formatCurrency(
                                                            exp.totalAmountCents
                                                        )}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Pills de divisão */}
                                            <div className="flex flex-wrap gap-2">
                                                {exp.splits.map((s) => (
                                                    <div
                                                        key={s.id}
                                                        className={cn(
                                                            "flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs",
                                                            s.confirmationStatus ===
                                                                SplitConfirmationStatus.Disputed &&
                                                                "border-rose-400 bg-rose-50/50 dark:bg-rose-950/30"
                                                        )}
                                                    >
                                                        <span className="font-medium">
                                                            {s.memberName}:
                                                        </span>
                                                        <span className="font-semibold tabular-nums">
                                                            {formatCurrency(s.amountCents)}
                                                        </span>
                                                        <span className="text-muted-foreground">
                                                            (
                                                            {
                                                                SPLIT_CONFIRMATION_LABELS[
                                                                    s.confirmationStatus
                                                                ]
                                                            }
                                                            )
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>

                                            {exp.splits.some((s) => s.disputeReason) && (
                                                <div className="rounded-md bg-rose-50 dark:bg-rose-950/30 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
                                                    {exp.splits
                                                        .filter((s) => s.disputeReason)
                                                        .map((s) => (
                                                            <p key={s.id}>
                                                                <strong>
                                                                    {s.memberName}
                                                                </strong>{" "}
                                                                contestou: &ldquo;
                                                                {s.disputeReason}&rdquo;
                                                            </p>
                                                        ))}
                                                </div>
                                            )}

                                            {/* Ações */}
                                            <div className="flex flex-wrap items-center justify-end gap-2 pt-1 border-t">
                                                {needsMyApproval && (
                                                    <>
                                                        {exp.installmentGroupId && (
                                                            <Button
                                                                size="sm"
                                                                variant="secondary"
                                                                onClick={() =>
                                                                    handleApproveExpense(
                                                                        exp,
                                                                        true
                                                                    )
                                                                }
                                                            >
                                                                <CheckCheck className="mr-1 h-3.5 w-3.5" />
                                                                Aprovar todas (
                                                                {exp.totalInstallments}x)
                                                            </Button>
                                                        )}
                                                        <Button
                                                            size="sm"
                                                            onClick={() =>
                                                                handleApproveExpense(
                                                                    exp,
                                                                    false
                                                                )
                                                            }
                                                        >
                                                            <Check className="mr-1 h-3.5 w-3.5" />
                                                            Aprovar
                                                        </Button>
                                                    </>
                                                )}

                                                {canRespond &&
                                                    exp.status !==
                                                        SharedExpenseStatus.Disputed && (
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => {
                                                                setReasonText("");
                                                                setReasonModal({
                                                                    kind: exp.installmentGroupId
                                                                        ? "expense-batch"
                                                                        : "expense",
                                                                    id:
                                                                        exp.installmentGroupId ??
                                                                        exp.id,
                                                                    title: `Contestar "${exp.description}"`,
                                                                });
                                                            }}
                                                        >
                                                            Contestar
                                                        </Button>
                                                    )}

                                                {!group.isArchived &&
                                                    exp.status !==
                                                        SharedExpenseStatus.Cancelled && (
                                                        <>
                                                            {exp.installmentGroupId && (
                                                                <Button
                                                                    size="sm"
                                                                    variant="ghost"
                                                                    className="text-destructive"
                                                                    onClick={() =>
                                                                        handleCancelExpense(
                                                                            exp,
                                                                            true
                                                                        )
                                                                    }
                                                                >
                                                                    Cancelar parcelamento
                                                                </Button>
                                                            )}
                                                            <Button
                                                                size="sm"
                                                                variant="ghost"
                                                                className="text-destructive"
                                                                onClick={() =>
                                                                    handleCancelExpense(
                                                                        exp,
                                                                        false
                                                                    )
                                                                }
                                                            >
                                                                <Trash2 className="mr-1 h-3.5 w-3.5" />
                                                                Cancelar
                                                            </Button>
                                                        </>
                                                    )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* ABA 3: ACERTOS */}
            {tab === "settlements" && (
                <div className="space-y-3">
                    {settlements.length === 0 ? (
                        <Card className="border-dashed">
                            <CardContent className="py-10 text-center text-sm text-muted-foreground">
                                Nenhum acerto registrado ainda neste grupo.
                            </CardContent>
                        </Card>
                    ) : (
                        settlements.map((s) => {
                            const meta = SETTLEMENT_STATUS_META[s.status];
                            const myMember = group.members.find(
                                (m) => m.id === group.currentMemberId
                            );
                            const isCounterparty =
                                s.status === SettlementStatus.PendingConfirmation &&
                                myMember?.userId &&
                                s.createdByUserId !== myMember.userId &&
                                (s.fromMemberId === group.currentMemberId ||
                                    s.toMemberId === group.currentMemberId);
                            const isCreatorOrAdmin =
                                s.status === SettlementStatus.PendingConfirmation &&
                                (isAdminOrOwner ||
                                    (myMember?.userId &&
                                        s.createdByUserId === myMember.userId));

                            return (
                                <Card key={s.id}>
                                    <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="font-semibold text-sm">
                                                    {s.fromMemberName} → {s.toMemberName}
                                                </span>
                                                <span
                                                    className={cn(
                                                        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                                                        meta.className
                                                    )}
                                                >
                                                    {meta.label}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                Data: {formatShortDate(s.settlementDate)}
                                                {s.notes ? ` • "${s.notes}"` : ""}
                                            </p>
                                            {s.rejectionReason && (
                                                <p className="text-xs text-rose-600">
                                                    Rejeitado: &ldquo;{s.rejectionReason}
                                                    &rdquo;
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-3 flex-wrap">
                                            <span className="text-base font-bold tabular-nums">
                                                {formatCurrency(s.amountCents)}
                                            </span>

                                            {isCounterparty && (
                                                <>
                                                    <Button
                                                        size="sm"
                                                        onClick={() => {
                                                            setConfirmingSettlement(s);
                                                            setConfirmCreateTx(false);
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
                                                                id: s.id,
                                                                title: `Rejeitar acerto de ${formatCurrency(s.amountCents)}`,
                                                            });
                                                        }}
                                                    >
                                                        <X className="mr-1 h-3.5 w-3.5" />
                                                        Rejeitar
                                                    </Button>
                                                </>
                                            )}

                                            {isCreatorOrAdmin && (
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="text-destructive"
                                                    onClick={() =>
                                                        handleCancelSettlement(s.id)
                                                    }
                                                >
                                                    Cancelar
                                                </Button>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })
                    )}
                </div>
            )}

            {/* ABA: PLANEJAMENTO (ORÇAMENTOS & METAS) */}
            {tab === "planning" && (
                <GroupPlanningTab
                    groupId={group.id}
                    month={dashboard.month}
                    year={dashboard.year}
                    budgets={dashboard.budgets}
                    goals={dashboard.goals}
                    jointAccounts={jointAccounts}
                    members={activeMembers}
                    isAdminOrOwner={isAdminOrOwner}
                    isArchived={group.isArchived}
                    onChanged={refreshAll}
                />
            )}

            {/* ABA: CONTAS CONJUNTAS & RECORRÊNCIAS */}
            {tab === "workspace" && (
                <GroupAccountsRecurringsTab
                    groupId={group.id}
                    jointAccounts={jointAccounts}
                    recurrings={recurrings}
                    activeMembers={activeMembers}
                    currentMemberId={group.currentMemberId}
                    isAdminOrOwner={isAdminOrOwner}
                    isArchived={group.isArchived}
                    onChanged={refreshAll}
                />
            )}

            {/* ABA 4: MEMBROS & CONFIGURAÇÕES */}
            {tab === "members" && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Membros */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0">
                            <div>
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Users className="h-4 w-4" />
                                    Membros ({activeMembers.length})
                                </CardTitle>
                                <CardDescription>
                                    Usuários com conta e participantes offline vinculáveis.
                                </CardDescription>
                            </div>
                            {isAdminOrOwner && !group.isArchived && (
                                <InviteMemberDialog
                                    groupId={group.id}
                                    offlineMembers={offlineMembers}
                                    onCreated={refreshAll}
                                />
                            )}
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {group.members.map((m) => (
                                <div
                                    key={m.id}
                                    className={cn(
                                        "flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3",
                                        m.status !== GroupMemberStatus.Active &&
                                            "opacity-60"
                                    )}
                                >
                                    <div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-medium text-sm">
                                                {m.displayName}
                                            </span>
                                            <Badge variant="outline">
                                                {GROUP_ROLE_LABELS[m.role]}
                                            </Badge>
                                            {m.isOffline && (
                                                <Badge variant="secondary">
                                                    Offline
                                                </Badge>
                                            )}
                                            {m.defaultSplitWeight && (
                                                <Badge variant="outline">
                                                    Peso {m.defaultSplitWeight}
                                                </Badge>
                                            )}
                                        </div>
                                        {m.email && (
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                {m.email}
                                            </p>
                                        )}
                                    </div>

                                    {m.status === GroupMemberStatus.Active &&
                                        isAdminOrOwner &&
                                        !group.isArchived && (
                                            <div className="flex items-center gap-1.5">
                                                {m.isOffline && (
                                                    <InviteMemberDialog
                                                        groupId={group.id}
                                                        offlineMembers={offlineMembers}
                                                        defaultTargetMemberId={m.id}
                                                        onCreated={refreshAll}
                                                        trigger={
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                            >
                                                                Vincular conta
                                                            </Button>
                                                        }
                                                    />
                                                )}
                                                {m.id !== group.currentMemberId &&
                                                    m.role !== GroupRole.Owner && (
                                                        <Button
                                                            size="icon"
                                                            variant="ghost"
                                                            className="text-destructive h-8 w-8"
                                                            onClick={() =>
                                                                handleRemoveMember(m.id)
                                                            }
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                            </div>
                                        )}
                                </div>
                            ))}

                            {/* Adicionar membro offline */}
                            {isAdminOrOwner && !group.isArchived && (
                                <form
                                    onSubmit={handleAddOffline}
                                    className="rounded-lg border p-3 space-y-3 bg-muted/20 mt-4"
                                >
                                    <p className="text-sm font-medium flex items-center gap-1.5">
                                        <UserPlus className="h-4 w-4" />
                                        Adicionar membro sem conta (offline)
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                        <Input
                                            placeholder="Nome"
                                            value={offlineName}
                                            onChange={(e) =>
                                                setOfflineName(e.target.value)
                                            }
                                            required
                                        />
                                        <Input
                                            placeholder="E-mail (opcional)"
                                            type="email"
                                            value={offlineEmail}
                                            onChange={(e) =>
                                                setOfflineEmail(e.target.value)
                                            }
                                        />
                                        <Input
                                            placeholder="Peso (opcional)"
                                            value={offlineWeight}
                                            onChange={(e) =>
                                                setOfflineWeight(e.target.value)
                                            }
                                        />
                                    </div>
                                    <Button type="submit" size="sm" variant="secondary">
                                        Adicionar pessoa offline
                                    </Button>
                                </form>
                            )}
                        </CardContent>
                    </Card>

                    {/* Configurações & Convites */}
                    <div className="space-y-6">
                        {isAdminOrOwner && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base">
                                        Configurações do Grupo
                                    </CardTitle>
                                    <CardDescription>
                                        Ajuste nome, descrição e política de aprovação das despesas.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <form
                                        onSubmit={handleSaveSettings}
                                        className="space-y-4"
                                    >
                                        <div className="space-y-2">
                                            <Label>Nome</Label>
                                            <Input
                                                value={cfgName}
                                                onChange={(e) =>
                                                    setCfgName(e.target.value)
                                                }
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Descrição</Label>
                                            <Textarea
                                                rows={2}
                                                value={cfgDesc}
                                                onChange={(e) =>
                                                    setCfgDesc(e.target.value)
                                                }
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Política de aprovação</Label>
                                            <Select
                                                value={String(cfgPolicy)}
                                                onValueChange={(v) =>
                                                    setCfgPolicy(
                                                        Number(
                                                            v
                                                        ) as GroupApprovalPolicy
                                                    )
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {Object.entries(
                                                        APPROVAL_POLICY_LABELS
                                                    ).map(([k, label]) => (
                                                        <SelectItem
                                                            key={k}
                                                            value={k}
                                                        >
                                                            {label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        {cfgPolicy ===
                                            GroupApprovalPolicy.RequiredAboveThreshold && (
                                            <div className="space-y-2">
                                                <Label htmlFor="cfg-threshold">
                                                    Limite de aprovação
                                                </Label>
                                                <CurrencyInput
                                                    id="cfg-threshold"
                                                    valueCents={cfgThresholdCents}
                                                    onValueChange={setCfgThresholdCents}
                                                    required
                                                />
                                            </div>
                                        )}
                                        <div className="flex flex-wrap gap-2">
                                            <Button
                                                type="submit"
                                                disabled={group.isArchived}
                                            >
                                                Salvar alterações
                                            </Button>
                                            {isOwner && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={handleArchiveToggle}
                                                >
                                                    <Archive className="mr-2 h-4 w-4" />
                                                    {group.isArchived
                                                        ? "Restaurar grupo"
                                                        : "Arquivar grupo"}
                                                </Button>
                                            )}
                                        </div>
                                    </form>
                                </CardContent>
                            </Card>
                        )}

                        {isAdminOrOwner && invitations.length > 0 && (
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base">
                                        Convites Emitidos
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2">
                                    {invitations.map((inv) => (
                                        <div
                                            key={inv.id}
                                            className="flex items-center justify-between gap-2 rounded-md border p-2.5 text-xs"
                                        >
                                            <div>
                                                <p className="font-medium">
                                                    {inv.invitedEmail ||
                                                        "Link aberto de convite"}
                                                    {inv.targetMemberName
                                                        ? ` → ${inv.targetMemberName}`
                                                        : ""}
                                                </p>
                                                <p className="text-muted-foreground">
                                                    {
                                                        INVITATION_STATUS_LABELS[
                                                            inv.status
                                                        ]
                                                    }{" "}
                                                    • Expira em{" "}
                                                    {formatShortDate(
                                                        inv.expiresAtUtc
                                                    )}
                                                </p>
                                            </div>
                                            {inv.status ===
                                                InvitationStatus.Pending &&
                                                !inv.isExpired && (
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="text-destructive h-7"
                                                        onClick={() =>
                                                            handleRevokeInvite(
                                                                inv.id
                                                            )
                                                        }
                                                    >
                                                        Revogar
                                                    </Button>
                                                )}
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            )}

            {/* Modal controlado de acerto (usado pelo botão "Acertar agora") */}
            <SettlementDialog
                groupId={group.id}
                members={activeMembers}
                currentMemberId={group.currentMemberId}
                accounts={accounts}
                preset={settlementPreset}
                open={settlementDialogOpen}
                onOpenChange={setSettlementDialogOpen}
                trigger={null}
                onCreated={refreshAll}
            />

            {/* Modal de motivo (contestação / rejeição) */}
            <Dialog
                open={Boolean(reasonModal)}
                onOpenChange={(o) => !o && setReasonModal(null)}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{reasonModal?.title}</DialogTitle>
                        <DialogDescription>
                            Explique o motivo para ficar registrado no histórico do grupo.
                        </DialogDescription>
                    </DialogHeader>
                    <Textarea
                        rows={3}
                        maxLength={300}
                        placeholder="Digite o motivo..."
                        value={reasonText}
                        onChange={(e) => setReasonText(e.target.value)}
                    />
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setReasonModal(null)}
                        >
                            Cancelar
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleSubmitReason}
                        >
                            Confirmar envio
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Modal de confirmação de acerto */}
            <Dialog
                open={Boolean(confirmingSettlement)}
                onOpenChange={(o) => !o && setConfirmingSettlement(null)}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Confirmar Acerto</DialogTitle>
                        <DialogDescription>
                            {confirmingSettlement
                                ? `${confirmingSettlement.fromMemberName} → ${confirmingSettlement.toMemberName}: ${formatCurrency(confirmingSettlement.amountCents)}`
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
                                    Registra o acerto no saldo bancário sem distorcer receitas/despesas.
                                </p>
                            </div>
                            <Switch
                                checked={confirmCreateTx && accounts.length > 0}
                                onCheckedChange={setConfirmCreateTx}
                                disabled={accounts.length === 0}
                            />
                        </div>

                        {confirmCreateTx && accounts.length > 0 && (
                            <div className="space-y-1.5">
                                <Label>Conta pessoal</Label>
                                <Select
                                    value={confirmAccountId}
                                    onValueChange={setConfirmAccountId}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione" />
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
                            onClick={() => setConfirmingSettlement(null)}
                        >
                            Cancelar
                        </Button>
                        <Button onClick={handleConfirmSettlement}>
                            Confirmar Acerto
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
