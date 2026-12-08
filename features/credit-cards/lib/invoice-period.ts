import { CreditCardInvoiceStatus, type CreditCardInvoice } from "@/lib/types";

export interface InvoicePeriod {
    month: number;
    year: number;
}

/**
 * Calcula o período (mês/ano) da 1ª fatura para uma compra no cartão.
 * Regra padrão (padrão Nubank e maioria dos bancos BR):
 * compras feitas a partir do dia de fechamento entram na fatura do mês seguinte.
 */
export function calculateSuggestedInvoicePeriod(
    purchaseDateIso: string,
    closingDay: number
): InvoicePeriod {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(purchaseDateIso.trim());
    let year: number;
    let month: number;
    let day: number;

    if (match) {
        year = Number(match[1]);
        month = Number(match[2]);
        day = Number(match[3]);
    } else {
        const now = new Date();
        year = now.getFullYear();
        month = now.getMonth() + 1;
        day = now.getDate();
    }

    if (day >= closingDay) {
        month += 1;
        if (month > 12) {
            month = 1;
            year += 1;
        }
    }

    return { month, year };
}

export function formatInvoicePeriodKey(period: InvoicePeriod): string {
    return `${period.year}-${String(period.month).padStart(2, "0")}`;
}

export function parseInvoicePeriodKey(key: string): InvoicePeriod | null {
    const match = /^(\d{4})-(\d{2})$/.exec(key.trim());
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    if (month < 1 || month > 12 || year < 2000 || year > 2100) return null;
    return { month, year };
}

export function buildInvoicePeriodOptions(
    center: InvoicePeriod,
    monthsBefore = 2,
    monthsAfter = 6
): InvoicePeriod[] {
    const options: InvoicePeriod[] = [];
    const baseTotalMonths = center.year * 12 + (center.month - 1);

    for (let offset = -monthsBefore; offset <= monthsAfter; offset++) {
        const total = baseTotalMonths + offset;
        const year = Math.floor(total / 12);
        const month = (total % 12) + 1;
        if (year >= 2000 && year <= 2100) {
            options.push({ month, year });
        }
    }

    return options;
}

/**
 * Ordena faturas para exibição:
 * 1) Em aberto / fechadas primeiro em ordem cronológica crescente (atual -> futuras);
 * 2) Pagas abaixo em ordem cronológica decrescente (mais recente -> mais antiga).
 */
export function sortInvoicesForDisplay<
    T extends Pick<CreditCardInvoice, "status" | "year" | "month">,
>(invoices: readonly T[]): T[] {
    return [...invoices].sort((a, b) => {
        const aPaid = a.status === CreditCardInvoiceStatus.Paid ? 1 : 0;
        const bPaid = b.status === CreditCardInvoiceStatus.Paid ? 1 : 0;
        if (aPaid !== bPaid) return aPaid - bPaid;

        const aKey = a.year * 12 + a.month;
        const bKey = b.year * 12 + b.month;
        return aPaid === 1 ? bKey - aKey : aKey - bKey;
    });
}

