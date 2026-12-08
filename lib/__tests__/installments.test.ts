import { describe, expect, it } from "vitest";
import {
    calculateInstallmentBreakdown,
    formatInstallmentSummary,
} from "@/lib/installments";
import { formatCurrency } from "@/lib/utils";

describe("calculateInstallmentBreakdown", () => {
    it("splits total amount across installments assigning remainder to first installment", () => {
        expect(calculateInstallmentBreakdown(88000, 3, "total")).toEqual({
            installments: 3,
            totalAmountCents: 88000,
            baseInstallmentCents: 29333,
            firstInstallmentCents: 29334,
        });
    });

    it("multiplies per-installment amount by count to get exact total", () => {
        expect(calculateInstallmentBreakdown(51000, 10, "installment")).toEqual({
            installments: 10,
            totalAmountCents: 510000,
            baseInstallmentCents: 51000,
            firstInstallmentCents: 51000,
        });
    });

    it("treats single installment identically regardless of mode", () => {
        expect(calculateInstallmentBreakdown(51000, 1, "installment")).toEqual({
            installments: 1,
            totalAmountCents: 51000,
            baseInstallmentCents: 51000,
            firstInstallmentCents: 51000,
        });
    });

    it("formats clear Portuguese summary with optional starting invoice", () => {
        const even = calculateInstallmentBreakdown(51000, 10, "installment");
        const textEven = formatInstallmentSummary(
            even,
            formatCurrency,
            "dezembro de 2026"
        );
        expect(textEven).toContain("10 parcelas de");
        expect(textEven).toContain("510,00");
        expect(textEven).toContain("dezembro de 2026");
        expect(textEven).toContain("5.100,00");

        const uneven = calculateInstallmentBreakdown(88000, 3, "total");
        const textUneven = formatInstallmentSummary(uneven, formatCurrency);
        expect(textUneven).toContain("293,34");
        expect(textUneven).toContain("2x de");
        expect(textUneven).toContain("293,33");
        expect(textUneven).toContain("880,00");
    });
});
