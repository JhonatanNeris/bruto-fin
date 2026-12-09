import { describe, expect, it } from "vitest";
import { formatMonthYear } from "@/features/groups/lib/formatters";
import { formatCentsDisplay, parsePastedCurrency } from "@/lib/currency";
import { formatCurrency } from "@/lib/utils";

describe("formatCurrency", () => {
    it("formats positive, zero, and negative cent values in BRL", () => {
        expect(formatCurrency(0)).toMatch(/R\$\s*0,00/);
        expect(formatCurrency(123456)).toMatch(/R\$\s*1\.234,56/);
        expect(formatCurrency(-5099)).toMatch(/-R\$\s*50,99/);
    });

    it("supports compact notation for chart axes", () => {
        expect(formatCurrency(150000, true)).toMatch(/R\$\s*1,5\s*mil/i);
    });
});

describe("formatCentsDisplay", () => {
    it("formats integer cents without currency symbol", () => {
        expect(formatCentsDisplay(0)).toBe("0,00");
        expect(formatCentsDisplay(5)).toBe("0,05");
        expect(formatCentsDisplay(150050)).toBe("1.500,50");
        expect(formatCentsDisplay(-25000)).toBe("-250,00");
        expect(formatCentsDisplay(-0)).toBe("0,00");
    });
});

describe("parsePastedCurrency", () => {
    it("parses pt-BR formatted values", () => {
        expect(parsePastedCurrency("R$ 1.250,50")).toBe(125050);
        expect(parsePastedCurrency("89,90")).toBe(8990);
        expect(parsePastedCurrency("1500")).toBe(150000);
        expect(parsePastedCurrency("1.500")).toBe(150000);
        expect(parsePastedCurrency("10.000")).toBe(1000000);
    });

    it("parses en-US formatted values", () => {
        expect(parsePastedCurrency("1,250.50")).toBe(125050);
        expect(parsePastedCurrency("42.75")).toBe(4275);
    });

    it("respects allowNegative flag", () => {
        expect(parsePastedCurrency("-300,25", true)).toBe(-30025);
        expect(parsePastedCurrency("-300,25", false)).toBe(30025);
    });

    it("returns null for non-numeric garbage and 0 for empty", () => {
        expect(parsePastedCurrency("   ")).toBe(0);
        expect(parsePastedCurrency("abc")).toBeNull();
    });
});

describe("formatMonthYear", () => {
    it("capitalizes only the month name and preserves lowercase pt-BR preposition 'de'", () => {
        expect(formatMonthYear(12, 2026)).toBe("Dezembro de 2026");
        expect(formatMonthYear(1, 2027)).toBe("Janeiro de 2027");
    });
});
