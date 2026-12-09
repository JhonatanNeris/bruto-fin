import { CategoryType, TransactionType, type Account, type Category } from "@/lib/types";

export interface ParsedQuickAdd {
    amountCents: number;
    description: string;
    type: TransactionType;
    dateIso: string;
    matchedAccountId: number | null;
    matchedCategoryId: number | null;
}

const INCOME_KEYWORDS = new Set([
    "receita",
    "recebi",
    "ganhei",
    "salario",
    "reembolso",
    "freela",
    "freelance",
    "dividendo",
    "rendimento",
]);

function normalizeText(value: string): string {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function toIsoDate(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function parseBrazilianAmountToCents(rawToken: string): number {
    const cleaned = rawToken.replace(/r\$/gi, "").replace(/[+\s]/g, "");
    if (!cleaned) return 0;

    // 1.250,50 -> 1250.50 | 42,90 -> 42.90 | 42.90 -> 42.90 | 1.250 -> 1250
    let normalized = cleaned;
    if (cleaned.includes(",") && cleaned.includes(".")) {
        normalized = cleaned.replace(/\./g, "").replace(",", ".");
    } else if (cleaned.includes(",")) {
        normalized = cleaned.replace(",", ".");
    } else if (/^\d{1,3}(\.\d{3})+$/.test(cleaned)) {
        normalized = cleaned.replace(/\./g, "");
    }

    const parsed = Number(normalized);
    if (!Number.isFinite(parsed) || parsed <= 0) return 0;
    return Math.round(parsed * 100);
}

function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function capitalizeFirst(value: string): string {
    const trimmed = value.trim();
    if (!trimmed) return "";
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export function parseQuickAddInput(
    raw: string,
    accounts: Account[],
    categories: Category[],
    referenceDate: Date = new Date()
): ParsedQuickAdd {
    const baseDate = new Date(
        referenceDate.getFullYear(),
        referenceDate.getMonth(),
        referenceDate.getDate()
    );
    let working = raw.trim();

    // 1. Detectar sinal + explícito para receita
    let explicitIncome = false;
    if (/^\s*\+/.test(working) || /\s\+\d/.test(working)) {
        explicitIncome = true;
    }

    // 2. Extrair valor monetário (com R$, sinal +/-, vírgula ou ponto)
    let amountCents = 0;
    const amountRegex = /(?:^|\s)([+-]?\s*(?:r\$\s*)?\d{1,3}(?:\.\d{3})*(?:,\d{1,2})|[+-]?\s*(?:r\$\s*)?\d+(?:[.,]\d{1,2})?)(?=\s|$)/gi;
    const matches = Array.from(working.matchAll(amountRegex));

    if (matches.length > 0) {
        // Prioriza o primeiro número com cara de valor monetário (ou início/fim)
        const chosen = matches[0];
        const token = chosen[1] ?? "";
        if (token.trim().startsWith("+")) explicitIncome = true;
        amountCents = parseBrazilianAmountToCents(token);

        if (amountCents > 0 && chosen.index !== undefined) {
            const fullMatch = chosen[0];
            const start = chosen.index;
            const end = start + fullMatch.length;
            working = `${working.slice(0, start)} ${working.slice(end)}`.trim();
        }
    }

    // 3. Extrair data natural (hoje, ontem, anteontem, dd/mm)
    let resolvedDate = baseDate;
    const dateWordRegex = /\b(anteontem|ontem|hoje)\b/i;
    const dateWordMatch = working.match(dateWordRegex);
    if (dateWordMatch) {
        const word = normalizeText(dateWordMatch[1]);
        if (word === "ontem") {
            resolvedDate = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() - 1);
        } else if (word === "anteontem") {
            resolvedDate = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() - 2);
        }
        working = working.replace(dateWordRegex, " ").trim();
    } else {
        const ddmmRegex = /\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/;
        const ddmmMatch = working.match(ddmmRegex);
        if (ddmmMatch) {
            const day = Number(ddmmMatch[1]);
            const month = Number(ddmmMatch[2]);
            let year = ddmmMatch[3] ? Number(ddmmMatch[3]) : baseDate.getFullYear();
            if (year < 100) year += 2000;
            const candidate = new Date(year, month - 1, day);
            if (
                candidate.getFullYear() === year &&
                candidate.getMonth() === month - 1 &&
                candidate.getDate() === day
            ) {
                resolvedDate = candidate;
                working = working.replace(ddmmRegex, " ").trim();
            }
        }
    }

    // 4. Detectar tipo (Receita vs Despesa)
    const normalizedWorking = normalizeText(working);
    const words = normalizedWorking.split(/\s+/).filter(Boolean);
    const hasIncomeKeyword = words.some((w) => INCOME_KEYWORDS.has(w));
    const type = explicitIncome || hasIncomeKeyword ? TransactionType.Income : TransactionType.Expense;

    // 5. Reconhecer conta pelo nome (ex.: "nubank", "itau", "carteira")
    let matchedAccountId: number | null = null;
    const activeAccounts = accounts.filter((a) => a.isActive);
    const sortedAccounts = [...activeAccounts].sort((a, b) => b.name.length - a.name.length);

    for (const acc of sortedAccounts) {
        const accNorm = normalizeText(acc.name);
        if (!accNorm || accNorm.length < 3) continue;

        const accPattern = new RegExp(`(?:^|\\s)${escapeRegex(accNorm)}(?=\\s|$)`, "i");
        if (accPattern.test(normalizedWorking)) {
            matchedAccountId = acc.id;

            // Remove o nome da conta da descrição se ainda sobrarem palavras úteis
            const rawWords = working.split(/\s+/).filter(Boolean);
            const accParts = accNorm.split(/\s+/).filter(Boolean);
            if (rawWords.length > accParts.length) {
                const remainingWords: string[] = [];
                let skipUntil = -1;
                for (let i = 0; i < rawWords.length; i++) {
                    if (i <= skipUntil) continue;
                    const sliceNorm = rawWords
                        .slice(i, i + accParts.length)
                        .map(normalizeText)
                        .join(" ");
                    if (sliceNorm === accNorm) {
                        skipUntil = i + accParts.length - 1;
                        continue;
                    }
                    remainingWords.push(rawWords[i]);
                }
                if (remainingWords.length > 0) {
                    working = remainingWords.join(" ");
                }
            }
            break;
        }
    }

    // 6. Reconhecer categoria explícita pelo nome
    let matchedCategoryId: number | null = null;
    const expectedCategoryType =
        type === TransactionType.Income ? CategoryType.Income : CategoryType.Expense;
    const eligibleCategories = categories
        .filter((c) => c.isActive !== false && c.type === expectedCategoryType)
        .sort((a, b) => b.name.length - a.name.length);

    const postAccountNorm = normalizeText(working);
    for (const cat of eligibleCategories) {
        const catNorm = normalizeText(cat.name);
        if (!catNorm || catNorm.length < 3) continue;
        const catPattern = new RegExp(`(?:^|\\s)${escapeRegex(catNorm)}(?=\\s|$)`, "i");
        if (catPattern.test(postAccountNorm)) {
            matchedCategoryId = cat.id;
            break;
        }
    }

    // Remove conectores isolados no começo/fim ("no", "na", "em", "de")
    const cleanedDescription = working
        .replace(/^(?:no|na|em|de|do|da|pro|pra)\s+/i, "")
        .replace(/\s+(?:no|na|em|de|do|da|pro|pra)$/i, "")
        .replace(/\s{2,}/g, " ")
        .trim();

    return {
        amountCents,
        description: capitalizeFirst(cleanedDescription),
        type,
        dateIso: toIsoDate(resolvedDate),
        matchedAccountId,
        matchedCategoryId,
    };
}
