import { describe, expect, it } from "vitest";
import { parseQuickAddInput } from "../quick-add-parser";
import { CategoryType, TransactionType, type Account, type Category } from "../types";

const ACCOUNTS: Account[] = [
    {
        id: 1,
        name: "Nubank",
        type: "Conta Corrente",
        initialBalanceCents: 0,
        currentBalanceCents: 100000,
        isActive: true,
    },
    {
        id: 2,
        name: "Carteira",
        type: "Carteira",
        initialBalanceCents: 0,
        currentBalanceCents: 20000,
        isActive: true,
    },
];

const CATEGORIES: Category[] = [
    { id: 10, name: "Alimentação", type: CategoryType.Expense, color: "#f97316", isActive: true },
    { id: 11, name: "Transporte", type: CategoryType.Expense, color: "#3b82f6", isActive: true },
    { id: 20, name: "Salário", type: CategoryType.Income, color: "#10b981", isActive: true },
];

describe("parseQuickAddInput", () => {
    const refDate = new Date(2026, 11, 9); // 2026-12-09

    it("parses Brazilian currency, description, and account name", () => {
        const res = parseQuickAddInput("42,90 almoço nubank", ACCOUNTS, CATEGORIES, refDate);
        expect(res.amountCents).toBe(4290);
        expect(res.description).toBe("Almoço");
        expect(res.type).toBe(TransactionType.Expense);
        expect(res.matchedAccountId).toBe(1);
        expect(res.dateIso).toBe("2026-12-09");
    });

    it("parses thousands separator and trailing value with R$", () => {
        const res = parseQuickAddInput("Aluguel apartamento R$ 1.850,00", ACCOUNTS, CATEGORIES, refDate);
        expect(res.amountCents).toBe(185000);
        expect(res.description).toBe("Aluguel apartamento");
        expect(res.type).toBe(TransactionType.Expense);
    });

    it("parses income when prefixed with + or income keyword", () => {
        const res = parseQuickAddInput("+3500 salário nubank", ACCOUNTS, CATEGORIES, refDate);
        expect(res.amountCents).toBe(350000);
        expect(res.type).toBe(TransactionType.Income);
        expect(res.matchedAccountId).toBe(1);
        expect(res.matchedCategoryId).toBe(20);
        expect(res.description).toBe("Salário");
    });

    it("parses natural dates like ontem and dd/mm", () => {
        const yesterday = parseQuickAddInput("25 uber ontem", ACCOUNTS, CATEGORIES, refDate);
        expect(yesterday.amountCents).toBe(2500);
        expect(yesterday.dateIso).toBe("2026-12-08");
        expect(yesterday.description).toBe("Uber");

        const specific = parseQuickAddInput("89,50 mercado 02/12", ACCOUNTS, CATEGORIES, refDate);
        expect(specific.amountCents).toBe(8950);
        expect(specific.dateIso).toBe("2026-12-02");
        expect(specific.description).toBe("Mercado");
    });

    it("matches explicit category name insensitively", () => {
        const res = parseQuickAddInput("18,00 cafe alimentacao carteira", ACCOUNTS, CATEGORIES, refDate);
        expect(res.matchedAccountId).toBe(2);
        expect(res.matchedCategoryId).toBe(10);
        expect(res.description).toBe("Cafe alimentacao");
    });

    it("handles incomplete input gracefully", () => {
        const res = parseQuickAddInput("padaria", ACCOUNTS, CATEGORIES, refDate);
        expect(res.amountCents).toBe(0);
        expect(res.description).toBe("Padaria");
        expect(res.matchedAccountId).toBeNull();
    });
});
