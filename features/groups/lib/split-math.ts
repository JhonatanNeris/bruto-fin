import { parsePastedCurrency } from "@/lib/currency";
import { SplitType } from "@/lib/types";

export type ClientSplitRow = {
    memberId: number;
    included: boolean;
    exactCents?: number;
    exactReais: string;
    percentage: string;
    shares: string;
};

export type SplitPreviewResult = {
    valid: boolean;
    error: string | null;
    amountsByMember: Record<number, number>;
    totalAssignedCents: number;
};

export function parseReaisToCents(raw: string): number {
    if (!raw || !raw.trim()) return 0;
    const parsed = parsePastedCurrency(raw, true);
    if (parsed === null || parsed <= 0) return 0;
    return parsed;
}

export function formatCentsToInput(cents: number): string {
    return (cents / 100).toFixed(2).replace(".", ",");
}

export function calculateSplitPreview(
    totalCents: number,
    splitType: SplitType,
    rows: ClientSplitRow[],
    priorityMemberId?: number
): SplitPreviewResult {
    const active = rows.filter((r) => r.included);

    if (totalCents <= 0) {
        return {
            valid: false,
            error: "Informe um valor total maior que zero.",
            amountsByMember: {},
            totalAssignedCents: 0,
        };
    }

    if (active.length === 0) {
        return {
            valid: false,
            error: "Selecione pelo menos um participante.",
            amountsByMember: {},
            totalAssignedCents: 0,
        };
    }

    const amountsByMember: Record<number, number> = {};

    if (splitType === SplitType.Equal) {
        if (totalCents < active.length) {
            return {
                valid: false,
                error: "O valor em centavos deve ser maior ou igual ao número de participantes.",
                amountsByMember,
                totalAssignedCents: 0,
            };
        }

        const base = Math.floor(totalCents / active.length);
        const rem = totalCents % active.length;
        const ordered = [...active].sort((a, b) => {
            const aPrio = a.memberId === priorityMemberId ? 1 : 0;
            const bPrio = b.memberId === priorityMemberId ? 1 : 0;
            if (bPrio !== aPrio) return bPrio - aPrio;
            return a.memberId - b.memberId;
        });

        const bonusIds = new Set(ordered.slice(0, rem).map((r) => r.memberId));
        for (const r of active) {
            amountsByMember[r.memberId] = base + (bonusIds.has(r.memberId) ? 1 : 0);
        }

        return { valid: true, error: null, amountsByMember, totalAssignedCents: totalCents };
    }

    if (splitType === SplitType.ExactAmount) {
        let sum = 0;
        for (const r of active) {
            const c =
                typeof r.exactCents === "number"
                    ? r.exactCents
                    : parseReaisToCents(r.exactReais);
            if (c <= 0) {
                return {
                    valid: false,
                    error: "Todos os participantes selecionados devem ter valor maior que zero.",
                    amountsByMember,
                    totalAssignedCents: sum,
                };
            }
            amountsByMember[r.memberId] = c;
            sum += c;
        }

        if (sum !== totalCents) {
            const diff = totalCents - sum;
            const sign = diff > 0 ? "Faltam" : "Passou";
            return {
                valid: false,
                error: `${sign} R$ ${(Math.abs(diff) / 100).toFixed(2).replace(".", ",")} para fechar o valor total.`,
                amountsByMember,
                totalAssignedCents: sum,
            };
        }

        return { valid: true, error: null, amountsByMember, totalAssignedCents: sum };
    }

    if (splitType === SplitType.Percentage) {
        let totalBp = 0;
        const parsed = active.map((r) => {
            const pct = Number(r.percentage.replace(",", "."));
            const bp = Number.isFinite(pct) ? Math.round(pct * 100) : 0;
            totalBp += bp;
            return { memberId: r.memberId, bp };
        });

        if (parsed.some((p) => p.bp <= 0)) {
            return {
                valid: false,
                error: "Todos os participantes devem ter percentual maior que zero.",
                amountsByMember,
                totalAssignedCents: 0,
            };
        }

        if (totalBp !== 10000) {
            return {
                valid: false,
                error: `A soma dos percentuais está em ${(totalBp / 100).toFixed(2).replace(".", ",")}% (precisa ser 100%).`,
                amountsByMember,
                totalAssignedCents: 0,
            };
        }

        const prelim = parsed.map((p) => {
            const numerator = totalCents * p.bp;
            const floor = Math.floor(numerator / 10000);
            const rem = numerator % 10000;
            return { memberId: p.memberId, floor, rem };
        });

        const leftover = totalCents - prelim.reduce((acc, x) => acc + x.floor, 0);
        const ordered = [...prelim].sort((a, b) => {
            if (b.rem !== a.rem) return b.rem - a.rem;
            const aPrio = a.memberId === priorityMemberId ? 1 : 0;
            const bPrio = b.memberId === priorityMemberId ? 1 : 0;
            if (bPrio !== aPrio) return bPrio - aPrio;
            return a.memberId - b.memberId;
        });

        const bonusIds = new Set(ordered.slice(0, leftover).map((x) => x.memberId));
        for (const p of prelim) {
            amountsByMember[p.memberId] = p.floor + (bonusIds.has(p.memberId) ? 1 : 0);
        }

        if (Object.values(amountsByMember).some((v) => v <= 0)) {
            return {
                valid: false,
                error: "Algum participante ficou com R$ 0,00 após arredondamento.",
                amountsByMember,
                totalAssignedCents: totalCents,
            };
        }

        return { valid: true, error: null, amountsByMember, totalAssignedCents: totalCents };
    }

    // SplitType.Shares
    const parsed = active.map((r) => ({
        memberId: r.memberId,
        shares: Number(r.shares.replace(",", ".")),
    }));

    if (parsed.some((p) => !Number.isFinite(p.shares) || p.shares <= 0)) {
        return {
            valid: false,
            error: "Todos os participantes devem ter peso/cota maior que zero.",
            amountsByMember,
            totalAssignedCents: 0,
        };
    }

    const totalShares = parsed.reduce((acc, p) => acc + p.shares, 0);
    const prelim = parsed.map((p) => {
        const exact = (totalCents * p.shares) / totalShares;
        const floor = Math.floor(exact);
        const frac = exact - floor;
        return { memberId: p.memberId, floor, frac };
    });

    const leftover = totalCents - prelim.reduce((acc, x) => acc + x.floor, 0);
    const ordered = [...prelim].sort((a, b) => {
        if (Math.abs(b.frac - a.frac) > 1e-12) return b.frac - a.frac;
        const aPrio = a.memberId === priorityMemberId ? 1 : 0;
        const bPrio = b.memberId === priorityMemberId ? 1 : 0;
        if (bPrio !== aPrio) return bPrio - aPrio;
        return a.memberId - b.memberId;
    });

    const bonusIds = new Set(ordered.slice(0, leftover).map((x) => x.memberId));
    for (const p of prelim) {
        amountsByMember[p.memberId] = p.floor + (bonusIds.has(p.memberId) ? 1 : 0);
    }

    if (Object.values(amountsByMember).some((v) => v <= 0)) {
        return {
            valid: false,
            error: "Algum participante ficou com R$ 0,00 após arredondamento.",
            amountsByMember,
            totalAssignedCents: totalCents,
        };
    }

    return { valid: true, error: null, amountsByMember, totalAssignedCents: totalCents };
}
