import {
    GoalStatus,
    GroupApprovalPolicy,
    GroupRole,
    GroupType,
    InvitationStatus,
    RecurrenceFrequency,
    SettlementStatus,
    SharedExpenseStatus,
    SplitConfirmationStatus,
    SplitType,
} from "@/lib/types";

export const GROUP_TYPE_LABELS: Record<GroupType, string> = {
    [GroupType.Couple]: "Casal",
    [GroupType.Family]: "Família",
    [GroupType.House]: "Casa / Moradia",
    [GroupType.Trip]: "Viagem",
    [GroupType.Custom]: "Personalizado",
};

export const GROUP_ROLE_LABELS: Record<GroupRole, string> = {
    [GroupRole.Owner]: "Proprietário",
    [GroupRole.Admin]: "Administrador",
    [GroupRole.Member]: "Membro",
};

export const APPROVAL_POLICY_LABELS: Record<GroupApprovalPolicy, string> = {
    [GroupApprovalPolicy.None]: "Automática (sem aprovação prévia)",
    [GroupApprovalPolicy.RequiredForAll]: "Aprovar todas as despesas",
    [GroupApprovalPolicy.RequiredAboveThreshold]: "Aprovar acima de um valor",
};

export const SPLIT_TYPE_LABELS: Record<SplitType, string> = {
    [SplitType.Equal]: "Partes iguais",
    [SplitType.Percentage]: "Percentual (%)",
    [SplitType.ExactAmount]: "Valor exato (R$)",
    [SplitType.Shares]: "Cotas / Pesos",
};

export const EXPENSE_STATUS_META: Record<
    SharedExpenseStatus,
    { label: string; className: string }
> = {
    [SharedExpenseStatus.Approved]: {
        label: "Aprovada",
        className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
    },
    [SharedExpenseStatus.PendingApproval]: {
        label: "Aguardando aprovação",
        className: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
    },
    [SharedExpenseStatus.Disputed]: {
        label: "Contestada",
        className: "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300",
    },
    [SharedExpenseStatus.Cancelled]: {
        label: "Cancelada",
        className: "bg-muted text-muted-foreground",
    },
};

export const SPLIT_CONFIRMATION_LABELS: Record<SplitConfirmationStatus, string> = {
    [SplitConfirmationStatus.Pending]: "Pendente",
    [SplitConfirmationStatus.Accepted]: "Aprovado",
    [SplitConfirmationStatus.AutoAccepted]: "Auto-aprovado",
    [SplitConfirmationStatus.Disputed]: "Contestado",
};

export const SETTLEMENT_STATUS_META: Record<
    SettlementStatus,
    { label: string; className: string }
> = {
    [SettlementStatus.PendingConfirmation]: {
        label: "Aguardando confirmação",
        className: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
    },
    [SettlementStatus.Confirmed]: {
        label: "Confirmado",
        className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
    },
    [SettlementStatus.Rejected]: {
        label: "Rejeitado",
        className: "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300",
    },
    [SettlementStatus.Cancelled]: {
        label: "Cancelado",
        className: "bg-muted text-muted-foreground",
    },
};

export const INVITATION_STATUS_LABELS: Record<InvitationStatus, string> = {
    [InvitationStatus.Pending]: "Pendente",
    [InvitationStatus.Accepted]: "Aceito",
    [InvitationStatus.Declined]: "Recusado",
    [InvitationStatus.Revoked]: "Revogado",
    [InvitationStatus.Expired]: "Expirado",
};

export const RECURRENCE_FREQUENCY_LABELS: Record<RecurrenceFrequency, string> = {
    [RecurrenceFrequency.Weekly]: "Semanal",
    [RecurrenceFrequency.Monthly]: "Mensal",
    [RecurrenceFrequency.Yearly]: "Anual",
};

export const GOAL_STATUS_META: Record<
    GoalStatus,
    { label: string; className: string }
> = {
    [GoalStatus.InProgress]: {
        label: "Em andamento",
        className: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300",
    },
    [GoalStatus.Completed]: {
        label: "Concluída",
        className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
    },
    [GoalStatus.Cancelled]: {
        label: "Cancelada",
        className: "bg-muted text-muted-foreground",
    },
};

export const BUDGET_ALERT_META: Record<
    string,
    { label: string; barClass: string; badgeClass: string }
> = {
    Ok: {
        label: "Dentro do limite",
        barClass: "bg-emerald-500",
        badgeClass: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
    },
    Warning: {
        label: "Atenção (>= 80%)",
        barClass: "bg-amber-500",
        badgeClass: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
    },
    Exceeded: {
        label: "Estourado",
        barClass: "bg-rose-500",
        badgeClass: "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300",
    },
};

export function formatShortDate(dateValue: string | Date): string {
    const d = typeof dateValue === "string" ? new Date(dateValue) : dateValue;
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
}

export function formatMonthYear(month: number, year: number): string {
    const d = new Date(year, month - 1, 1);
    const formatted = d.toLocaleDateString("pt-BR", {
        month: "long",
        year: "numeric",
    });
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}
