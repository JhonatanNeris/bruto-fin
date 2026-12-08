import { describe, expect, it } from "vitest";
import { SplitType } from "@/lib/types";
import {
    calculateSplitPreview,
    formatCentsToInput,
    parseReaisToCents,
    type ClientSplitRow,
} from "@/features/groups/lib/split-math";

function makeRow(
    memberId: number,
    overrides: Partial<ClientSplitRow> = {}
): ClientSplitRow {
    return {
        memberId,
        included: true,
        exactReais: "",
        percentage: "",
        shares: "1",
        ...overrides,
    };
}

describe("parseReaisToCents & formatCentsToInput", () => {
    it("parses Brazilian formatted reais strings accurately", () => {
        expect(parseReaisToCents("1.234,56")).toBe(123456);
        expect(parseReaisToCents("1.500")).toBe(150000);
        expect(parseReaisToCents("510.50")).toBe(51050);
        expect(parseReaisToCents("100")).toBe(10000);
        expect(parseReaisToCents("0,01")).toBe(1);
        expect(parseReaisToCents("-10,00")).toBe(0);
        expect(parseReaisToCents("")).toBe(0);
    });

    it("formats integer cents back to Brazilian decimal input string", () => {
        expect(formatCentsToInput(123456)).toBe("1234,56");
        expect(formatCentsToInput(5)).toBe("0,05");
    });
});

describe("calculateSplitPreview", () => {
    it("rejects zero total or no active members", () => {
        const noTotal = calculateSplitPreview(0, SplitType.Equal, [makeRow(1)]);
        expect(noTotal.valid).toBe(false);

        const noMembers = calculateSplitPreview(1000, SplitType.Equal, [
            makeRow(1, { included: false }),
        ]);
        expect(noMembers.valid).toBe(false);
    });

    it("splits equally and assigns remainder cent to priorityMemberId", () => {
        const res = calculateSplitPreview(
            1000, // R$ 10,00 / 3 -> 334, 333, 333
            SplitType.Equal,
            [makeRow(1), makeRow(2), makeRow(3)],
            2
        );
        expect(res.valid).toBe(true);
        expect(res.totalAssignedCents).toBe(1000);
        expect(res.amountsByMember).toEqual({ 1: 333, 2: 334, 3: 333 });
    });

    it("validates exact amounts sum equals total", () => {
        const exactOk = calculateSplitPreview(10000, SplitType.ExactAmount, [
            makeRow(1, { exactReais: "60,00" }),
            makeRow(2, { exactReais: "40,00" }),
        ]);
        expect(exactOk.valid).toBe(true);
        expect(exactOk.amountsByMember).toEqual({ 1: 6000, 2: 4000 });

        const exactCentsOk = calculateSplitPreview(51000, SplitType.ExactAmount, [
            makeRow(1, { exactCents: 30000 }),
            makeRow(2, { exactCents: 21000 }),
        ]);
        expect(exactCentsOk.valid).toBe(true);
        expect(exactCentsOk.amountsByMember).toEqual({ 1: 30000, 2: 21000 });

        const exactMismatch = calculateSplitPreview(10000, SplitType.ExactAmount, [
            makeRow(1, { exactReais: "60,00" }),
            makeRow(2, { exactReais: "35,00" }),
        ]);
        expect(exactMismatch.valid).toBe(false);
        expect(exactMismatch.error).toContain("5,00");
    });

    it("calculates percentage splits with exact cent reconciliation", () => {
        const res = calculateSplitPreview(10000, SplitType.Percentage, [
            makeRow(1, { percentage: "33,33" }),
            makeRow(2, { percentage: "33,33" }),
            makeRow(3, { percentage: "33,34" }),
        ]);
        expect(res.valid).toBe(true);
        expect(
            res.amountsByMember[1] +
                res.amountsByMember[2] +
                res.amountsByMember[3]
        ).toBe(10000);
        expect(res.amountsByMember).toEqual({ 1: 3333, 2: 3333, 3: 3334 });

        const badPct = calculateSplitPreview(10000, SplitType.Percentage, [
            makeRow(1, { percentage: "60" }),
            makeRow(2, { percentage: "30" }),
        ]);
        expect(badPct.valid).toBe(false);
        expect(badPct.error).toContain("90,00%");
    });

    it("calculates share-based splits preserving total cents", () => {
        const res = calculateSplitPreview(1000, SplitType.Shares, [
            makeRow(1, { shares: "2" }),
            makeRow(2, { shares: "1" }),
        ]);
        expect(res.valid).toBe(true);
        expect(res.amountsByMember[1] + res.amountsByMember[2]).toBe(1000);
        expect(res.amountsByMember).toEqual({ 1: 667, 2: 333 });
    });
});
