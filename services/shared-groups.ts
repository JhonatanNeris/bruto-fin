import { redirect } from "next/navigation";
import { backendFetch } from "@/services/backend";
import type {
    Account,
    GroupBalances,
    GroupDashboard,
    GroupInvitation,
    InvitationPreview,
    PendingActions,
    RealCostReport,
    SharedAccount,
    SharedExpense,
    SharedGroupDetail,
    SharedGroupSummary,
    SharedOverview,
    SharedRecurringExpense,
    SharedSettlement,
} from "@/lib/types";

async function safeJson<T>(
    path: string,
    fallback: T,
    redirectOnUnauthorized = true
): Promise<T> {
    let unauthorized = false;
    try {
        const res = await backendFetch(path, { cache: "no-store" });
        if (res.status === 401 && redirectOnUnauthorized) {
            unauthorized = true;
        } else if (res.ok) {
            return (await res.json()) as T;
        }
    } catch {
        return fallback;
    }

    if (unauthorized) {
        redirect("/auth?reason=expired");
    }

    return fallback;
}

export async function fetchGroupsServer(includeArchived = false): Promise<SharedGroupSummary[]> {
    return safeJson<SharedGroupSummary[]>(
        `/Groups?includeArchived=${includeArchived}`,
        []
    );
}

export async function fetchGroupDetailServer(groupId: number): Promise<SharedGroupDetail | null> {
    return safeJson<SharedGroupDetail | null>(`/Groups/${groupId}`, null);
}

export async function fetchGroupBalancesServer(groupId: number): Promise<GroupBalances | null> {
    return safeJson<GroupBalances | null>(`/Groups/${groupId}/balances`, null);
}

export async function fetchGroupExpensesServer(
    groupId: number
): Promise<{ items: SharedExpense[]; total: number }> {
    return safeJson<{ items: SharedExpense[]; total: number }>(
        `/Groups/${groupId}/expenses?take=100`,
        { items: [], total: 0 }
    );
}

export async function fetchGroupSettlementsServer(groupId: number): Promise<SharedSettlement[]> {
    return safeJson<SharedSettlement[]>(`/Groups/${groupId}/settlements`, []);
}

export async function fetchGroupInvitationsServer(groupId: number): Promise<GroupInvitation[]> {
    return safeJson<GroupInvitation[]>(`/Groups/${groupId}/invitations`, []);
}

export async function fetchPendingActionsServer(): Promise<PendingActions> {
    return safeJson<PendingActions>("/Invitations/pending", {
        totalCount: 0,
        invitations: [],
        expenses: [],
        settlements: [],
    });
}

export async function fetchInvitationPreviewServer(token: string): Promise<InvitationPreview | null> {
    return safeJson<InvitationPreview | null>(
        `/Invitations/preview/${encodeURIComponent(token)}`,
        null,
        false
    );
}

export async function fetchAccountsServer(): Promise<Account[]> {
    return safeJson<Account[]>("/Accounts", []);
}

export async function fetchSharedOverviewServer(): Promise<SharedOverview | null> {
    return safeJson<SharedOverview | null>("/Reports/shared-overview", null);
}

export async function fetchRealCostReportServer(
    month?: number,
    year?: number
): Promise<RealCostReport | null> {
    const now = new Date();
    const m = month ?? now.getMonth() + 1;
    const y = year ?? now.getFullYear();
    return safeJson<RealCostReport | null>(
        `/Reports/real-cost?month=${m}&year=${y}`,
        null
    );
}

export async function fetchGroupDashboardServer(
    groupId: number,
    month?: number,
    year?: number
): Promise<GroupDashboard | null> {
    const now = new Date();
    const m = month ?? now.getMonth() + 1;
    const y = year ?? now.getFullYear();
    return safeJson<GroupDashboard | null>(
        `/Groups/${groupId}/dashboard?month=${m}&year=${y}&evolutionMonths=6`,
        null
    );
}

export async function fetchGroupJointAccountsServer(
    groupId: number
): Promise<SharedAccount[]> {
    return safeJson<SharedAccount[]>(
        `/Groups/${groupId}/accounts?includeArchived=true`,
        []
    );
}

export async function fetchGroupRecurringsServer(
    groupId: number
): Promise<SharedRecurringExpense[]> {
    return safeJson<SharedRecurringExpense[]>(
        `/Groups/${groupId}/recurrings`,
        []
    );
}
