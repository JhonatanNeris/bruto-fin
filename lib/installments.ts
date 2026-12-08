export type InstallmentAmountMode = "total" | "installment";

export interface InstallmentBreakdown {
    installments: number;
    totalAmountCents: number;
    baseInstallmentCents: number;
    firstInstallmentCents: number;
}

export function calculateInstallmentBreakdown(
    inputCents: number,
    installments: number,
    mode: InstallmentAmountMode
): InstallmentBreakdown {
    const safeInstallments = Math.max(1, Math.trunc(installments) || 1);
    const safeInput = Math.max(0, Math.trunc(inputCents) || 0);

    if (safeInstallments === 1) {
        return {
            installments: 1,
            totalAmountCents: safeInput,
            baseInstallmentCents: safeInput,
            firstInstallmentCents: safeInput,
        };
    }

    if (mode === "installment") {
        const totalAmountCents = safeInput * safeInstallments;
        return {
            installments: safeInstallments,
            totalAmountCents,
            baseInstallmentCents: safeInput,
            firstInstallmentCents: safeInput,
        };
    }

    const baseInstallmentCents = Math.floor(safeInput / safeInstallments);
    const firstInstallmentCents =
        baseInstallmentCents + (safeInput % safeInstallments);

    return {
        installments: safeInstallments,
        totalAmountCents: safeInput,
        baseInstallmentCents,
        firstInstallmentCents,
    };
}

export function formatInstallmentSummary(
    breakdown: InstallmentBreakdown,
    formatCurrencyFn: (cents: number) => string,
    startingInvoiceLabel?: string
): string {
    const fromPart = startingInvoiceLabel ? ` a partir de ${startingInvoiceLabel}` : "";

    if (breakdown.firstInstallmentCents === breakdown.baseInstallmentCents) {
        return `Serão lançadas ${breakdown.installments} parcelas de ${formatCurrencyFn(breakdown.baseInstallmentCents)}${fromPart} (total ${formatCurrencyFn(breakdown.totalAmountCents)}).`;
    }

    return `1ª parcela de ${formatCurrencyFn(breakdown.firstInstallmentCents)} + ${breakdown.installments - 1}x de ${formatCurrencyFn(breakdown.baseInstallmentCents)}${fromPart} (total ${formatCurrencyFn(breakdown.totalAmountCents)}).`;
}
