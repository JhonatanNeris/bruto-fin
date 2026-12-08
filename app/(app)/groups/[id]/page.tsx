import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GroupDetailClient } from "@/features/groups/components/group-detail-client";
import { GroupRole } from "@/lib/types";
import {
    fetchAccountsServer,
    fetchGroupBalancesServer,
    fetchGroupDashboardServer,
    fetchGroupDetailServer,
    fetchGroupExpensesServer,
    fetchGroupInvitationsServer,
    fetchGroupJointAccountsServer,
    fetchGroupRecurringsServer,
    fetchGroupSettlementsServer,
} from "@/services/shared-groups";

export default async function GroupDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const groupId = Number(id);

    if (!Number.isInteger(groupId) || groupId <= 0) {
        return (
            <div className="p-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Grupo inválido</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Button asChild>
                            <Link href="/groups">Voltar para Grupos</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const group = await fetchGroupDetailServer(groupId);
    if (!group) {
        return (
            <div className="p-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Grupo não encontrado ou sem acesso</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Button asChild>
                            <Link href="/groups">Voltar para Grupos</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const isAdminOrOwner =
        group.currentUserRole === GroupRole.Admin ||
        group.currentUserRole === GroupRole.Owner;

    const now = new Date();
    const [
        balances,
        expensesRes,
        settlements,
        invitations,
        accounts,
        dashboard,
        jointAccounts,
        recurrings,
    ] = await Promise.all([
        fetchGroupBalancesServer(groupId),
        fetchGroupExpensesServer(groupId),
        fetchGroupSettlementsServer(groupId),
        isAdminOrOwner
            ? fetchGroupInvitationsServer(groupId)
            : Promise.resolve([]),
        fetchAccountsServer(),
        fetchGroupDashboardServer(groupId, now.getMonth() + 1, now.getFullYear()),
        fetchGroupJointAccountsServer(groupId),
        fetchGroupRecurringsServer(groupId),
    ]);

    return (
        <GroupDetailClient
            initialGroup={group}
            initialBalances={
                balances ?? {
                    groupId,
                    asOfDate: now.toISOString(),
                    dueBalances: [],
                    suggestedDueTransfers: [],
                    totalProjectedBalances: [],
                    suggestedTotalTransfers: [],
                    upcomingPeriods: [],
                }
            }
            initialDashboard={
                dashboard ?? {
                    groupId,
                    month: now.getMonth() + 1,
                    year: now.getFullYear(),
                    totalMonthExpensesCents: 0,
                    monthExpensesCount: 0,
                    jointAccountsCount: 0,
                    jointAccountsTotalBalanceCents: 0,
                    byCategory: [],
                    byMember: [],
                    monthlyEvolution: [],
                    budgets: [],
                    goals: [],
                    upcomingRecurrings: [],
                }
            }
            initialExpenses={expensesRes.items}
            initialSettlements={settlements}
            initialInvitations={invitations}
            initialJointAccounts={jointAccounts}
            initialRecurrings={recurrings}
            accounts={accounts}
        />
    );
}
