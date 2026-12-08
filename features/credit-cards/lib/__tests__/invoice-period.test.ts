import { describe, expect, it } from "vitest";
import { CreditCardInvoiceStatus } from "@/lib/types";
import {
    buildInvoicePeriodOptions,
    calculateSuggestedInvoicePeriod,
    formatInvoicePeriodKey,
    parseInvoicePeriodKey,
    sortInvoicesForDisplay,
} from "@/features/credit-cards/lib/invoice-period";

describe("calculateSuggestedInvoicePeriod", () => {
    it("places purchases before closing day in the current month invoice", () => {
        expect(calculateSuggestedInvoicePeriod("2026-11-11", 12)).toEqual({
            month: 11,
            year: 2026,
        });
    });

    it("places purchases on the closing day in the next month invoice", () => {
        expect(calculateSuggestedInvoicePeriod("2026-11-12", 12)).toEqual({
            month: 12,
            year: 2026,
        });
    });

    it("rolls over December closing-day purchases to January of next year", () => {
        expect(calculateSuggestedInvoicePeriod("2026-12-25", 25)).toEqual({
            month: 1,
            year: 2027,
        });
        expect(calculateSuggestedInvoicePeriod("2026-12-26", 25)).toEqual({
            month: 1,
            year: 2027,
        });
    });
});

describe("invoice period keys and options", () => {
    it("formats and parses YYYY-MM period keys cleanly", () => {
        const key = formatInvoicePeriodKey({ month: 3, year: 2026 });
        expect(key).toBe("2026-03");
        expect(parseInvoicePeriodKey(key)).toEqual({ month: 3, year: 2026 });
        expect(parseInvoicePeriodKey("invalid")).toBeNull();
    });

    it("builds continuous monthly options across year boundaries", () => {
        const options = buildInvoicePeriodOptions({ month: 12, year: 2026 }, 1, 2);
        expect(options).toEqual([
            { month: 11, year: 2026 },
            { month: 12, year: 2026 },
            { month: 1, year: 2027 },
            { month: 2, year: 2027 },
        ]);
    });
});

describe("sortInvoicesForDisplay", () => {
    it("places unpaid invoices ascending first and paid invoices descending below", () => {
        const input = [
            { id: 1, month: 9, year: 2027, status: CreditCardInvoiceStatus.Open },
            { id: 2, month: 10, year: 2026, status: CreditCardInvoiceStatus.Paid },
            { id: 3, month: 1, year: 2027, status: CreditCardInvoiceStatus.Open },
            { id: 4, month: 11, year: 2026, status: CreditCardInvoiceStatus.Paid },
            { id: 5, month: 12, year: 2026, status: CreditCardInvoiceStatus.Closed },
        ];

        const sorted = sortInvoicesForDisplay(input);

        expect(sorted.map((i) => `${i.year}-${i.month}`)).toEqual([
            "2026-12",
            "2027-1",
            "2027-9",
            "2026-11",
            "2026-10",
        ]);
    });
});
