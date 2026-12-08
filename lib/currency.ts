export const DEFAULT_MAX_CENTS = 99_999_999_999; // R$ 999.999.999,99

export function formatCentsDisplay(cents: number): string {
    const isNegative = cents < 0;
    const absCents = Math.abs(Math.trunc(cents));
    const formatted = new Intl.NumberFormat("pt-BR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(absCents / 100);
    return isNegative && absCents > 0 ? `-${formatted}` : formatted;
}

export function parsePastedCurrency(
    raw: string,
    allowNegative = false
): number | null {
    const trimmed = raw.trim().replace(/[R$\s]/g, "");
    if (!trimmed) return 0;

    const isNegative = allowNegative && trimmed.startsWith("-");
    const unsigned = trimmed.replace(/^[+-]/, "");

    let normalized = unsigned;
    if (unsigned.includes(",") && unsigned.includes(".")) {
        const lastComma = unsigned.lastIndexOf(",");
        const lastDot = unsigned.lastIndexOf(".");
        if (lastComma > lastDot) {
            normalized = unsigned.replace(/\./g, "").replace(",", ".");
        } else {
            normalized = unsigned.replace(/,/g, "");
        }
    } else if (unsigned.includes(",")) {
        normalized = unsigned.replace(",", ".");
    } else if (/^\d{1,3}(\.\d{3})+$/.test(unsigned)) {
        normalized = unsigned.replace(/\./g, "");
    }

    const parsed = Number(normalized);
    if (!Number.isFinite(parsed)) return null;
    const cents = Math.round(Math.abs(parsed) * 100);
    return isNegative ? -cents : cents;
}
