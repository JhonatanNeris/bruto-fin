"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowRight,
    Calendar,
    Landmark,
    Plus,
    Sparkles,
    Tag as TagIcon,
    TrendingDown,
    TrendingUp,
    Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { apiRequest } from "@/features/groups/lib/api-client";
import { parseQuickAddInput } from "@/lib/quick-add-parser";
import {
    CategoryType,
    TransactionType,
    type Account,
    type Category,
    type CategorySuggestion,
    type Transaction,
} from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";

const LAST_ACCOUNT_STORAGE_KEY = "bruto:last-account-id";

function getTodayIso(): string {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function getYesterdayIso(): string {
    const now = new Date();
    const yst = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const y = yst.getFullYear();
    const m = String(yst.getMonth() + 1).padStart(2, "0");
    const d = String(yst.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

export function QuickAddDialog() {
    const router = useRouter();
    const inputRef = useRef<HTMLInputElement>(null);

    const [open, setOpen] = useState(false);
    const [rawInput, setRawInput] = useState("");
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loaded, setLoaded] = useState(false);
    const [saving, setSaving] = useState(false);

    // Overrides manuais do usuário
    const [manualType, setManualType] = useState<TransactionType | null>(null);
    const [manualAccountId, setManualAccountId] = useState<string>("");
    const [manualCategoryId, setManualCategoryId] = useState<string | null>(null);
    const [manualDateIso, setManualDateIso] = useState<string | null>(null);
    const [suggestedCategory, setSuggestedCategory] =
        useState<CategorySuggestion | null>(null);

    const loadMetadata = useCallback(async () => {
        try {
            const [accList, catList] = await Promise.all([
                apiRequest<Account[]>("/api/accounts?includeArchived=false"),
                apiRequest<Category[]>("/api/categories?includeArchived=false"),
            ]);
            const activeAccounts = (accList ?? []).filter((a) => a.isActive);
            setAccounts(activeAccounts);
            setCategories((catList ?? []).filter((c) => c.isActive !== false));
            setLoaded(true);

            if (activeAccounts.length > 0) {
                const storedId =
                    typeof window !== "undefined"
                        ? window.localStorage.getItem(LAST_ACCOUNT_STORAGE_KEY)
                        : null;
                const foundStored = activeAccounts.find(
                    (a) => String(a.id) === storedId
                );
                setManualAccountId((prev) => {
                    if (prev && activeAccounts.some((a) => String(a.id) === prev)) {
                        return prev;
                    }
                    return foundStored
                        ? String(foundStored.id)
                        : String(activeAccounts[0].id);
                });
            }
        } catch {
            // Silencioso; usuário verá mensagem ao tentar salvar se sem contas
        }
    }, []);

    const resetDraft = useCallback(() => {
        setRawInput("");
        setManualType(null);
        setManualCategoryId(null);
        setManualDateIso(null);
        setSuggestedCategory(null);
    }, []);

    // Atalho global Ctrl+K / Cmd+K e evento customizado
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setOpen((prev) => !prev);
            }
        };

        const handleOpenEvent = () => {
            setOpen(true);
        };

        const handleFinanceUpdated = () => {
            setLoaded(false);
        };

        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("bruto:open-quick-add", handleOpenEvent);
        window.addEventListener("bruto:finance-updated", handleFinanceUpdated);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("bruto:open-quick-add", handleOpenEvent);
            window.removeEventListener(
                "bruto:finance-updated",
                handleFinanceUpdated
            );
        };
    }, []);

    useEffect(() => {
        if (!open) return;

        if (!loaded) {
            void loadMetadata();
        }
        const timer = window.setTimeout(() => {
            inputRef.current?.focus();
        }, 40);
        return () => window.clearTimeout(timer);
    }, [open, loaded, loadMetadata]);

    const parsed = useMemo(
        () => parseQuickAddInput(rawInput, accounts, categories),
        [rawInput, accounts, categories]
    );

    const effectiveType = manualType ?? parsed.type;
    const effectiveDateIso = manualDateIso ?? parsed.dateIso;

    const effectiveAccountId = useMemo(() => {
        if (parsed.matchedAccountId) return String(parsed.matchedAccountId);
        if (manualAccountId) return manualAccountId;
        return accounts[0] ? String(accounts[0].id) : "";
    }, [parsed.matchedAccountId, manualAccountId, accounts]);

    const eligibleCategories = useMemo(
        () =>
            categories.filter((c) =>
                effectiveType === TransactionType.Income
                    ? c.type === CategoryType.Income
                    : c.type === CategoryType.Expense
            ),
        [categories, effectiveType]
    );

    // Debounce da auto-categorização quando usuário não escolheu manualmente
    useEffect(() => {
        if (!open || manualCategoryId !== null || parsed.matchedCategoryId !== null) {
            return;
        }

        const desc = parsed.description.trim();
        if (desc.length < 3) {
            setSuggestedCategory(null);
            return;
        }

        const controller = new AbortController();
        const timer = window.setTimeout(async () => {
            try {
                const res = await fetch(
                    `/api/transactions/suggest-category?description=${encodeURIComponent(desc)}&type=${effectiveType}`,
                    { signal: controller.signal }
                );
                if (!res.ok) return;
                const data = (await res.json()) as CategorySuggestion;
                if (data.categoryId && data.confidence !== "none") {
                    setSuggestedCategory(data);
                } else {
                    setSuggestedCategory(null);
                }
            } catch {
                // Ignora abort / erro de rede
            }
        }, 250);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [
        open,
        parsed.description,
        parsed.matchedCategoryId,
        effectiveType,
        manualCategoryId,
    ]);

    const effectiveCategoryId = useMemo(() => {
        if (manualCategoryId !== null) return manualCategoryId;
        if (parsed.matchedCategoryId !== null) {
            return String(parsed.matchedCategoryId);
        }
        if (
            suggestedCategory?.categoryId &&
            eligibleCategories.some((c) => c.id === suggestedCategory.categoryId)
        ) {
            return String(suggestedCategory.categoryId);
        }
        return "none";
    }, [
        manualCategoryId,
        parsed.matchedCategoryId,
        suggestedCategory,
        eligibleCategories,
    ]);

    const isAutoSuggested =
        manualCategoryId === null &&
        parsed.matchedCategoryId === null &&
        suggestedCategory?.categoryId !== null &&
        effectiveCategoryId === String(suggestedCategory?.categoryId);

    const submitQuickAdd = async (keepOpenAfterSave: boolean) => {
        if (saving) return;

        if (parsed.amountCents <= 0) {
            toast.error('Informe um valor (ex.: "42,90 almoço").');
            inputRef.current?.focus();
            return;
        }

        const finalDescription = parsed.description.trim();
        if (!finalDescription) {
            toast.error("Informe uma descrição para a transação.");
            inputRef.current?.focus();
            return;
        }

        if (!effectiveAccountId) {
            toast.error("Cadastre uma conta antes de lançar transações.");
            return;
        }

        try {
            setSaving(true);
            const created = await apiRequest<Transaction>("/api/transactions", {
                method: "POST",
                body: JSON.stringify({
                    description: finalDescription.slice(0, 100),
                    accountId: Number(effectiveAccountId),
                    type: effectiveType,
                    categoryId:
                        effectiveCategoryId !== "none"
                            ? Number(effectiveCategoryId)
                            : null,
                    amountCents: parsed.amountCents,
                    date: effectiveDateIso,
                    tagIds: [],
                }),
            });

            if (typeof window !== "undefined") {
                window.localStorage.setItem(
                    LAST_ACCOUNT_STORAGE_KEY,
                    effectiveAccountId
                );
            }

            const baseLabel = `Lançado: ${finalDescription} (${formatCurrency(parsed.amountCents)})`;
            if (created.feedback?.message) {
                if (
                    created.feedback.level === "danger" ||
                    created.feedback.level === "warning"
                ) {
                    toast.warning(`${baseLabel} — ${created.feedback.message}`);
                } else {
                    toast.success(`${baseLabel} — ${created.feedback.message}`);
                }
            } else {
                toast.success(baseLabel);
            }

            window.dispatchEvent(new CustomEvent("bruto:finance-updated"));
            router.refresh();

            if (keepOpenAfterSave) {
                resetDraft();
                window.setTimeout(() => inputRef.current?.focus(), 20);
            } else {
                resetDraft();
                setOpen(false);
            }
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Erro ao registrar lançamento."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            void submitQuickAdd(e.shiftKey);
        }
    };

    const todayIso = getTodayIso();
    const yesterdayIso = getYesterdayIso();

    return (
        <>
            {/* FAB mobile */}
            <Button
                type="button"
                size="icon"
                aria-label="Lançar transação rápida"
                onClick={() => setOpen(true)}
                className="fixed right-5 bottom-5 z-40 h-14 w-14 rounded-full shadow-lg md:hidden"
            >
                <Plus className="h-6 w-6" />
            </Button>

            <Dialog
                open={open}
                onOpenChange={(next) => {
                    setOpen(next);
                    if (!next) resetDraft();
                }}
            >
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Zap className="h-4 w-4 text-amber-500" />
                            Lançamento Rápido
                            <Badge variant="outline" className="ml-auto font-mono text-[11px]">
                                Ctrl + K
                            </Badge>
                        </DialogTitle>
                        <DialogDescription>
                            Digite valor e descrição em 1 linha. Ex.:{" "}
                            <span className="font-medium text-foreground">
                                &quot;42,90 almoço nubank&quot;
                            </span>{" "}
                            ou{" "}
                            <span className="font-medium text-foreground">
                                &quot;+3500 salário ontem&quot;
                            </span>
                            .
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <Input
                            ref={inputRef}
                            value={rawInput}
                            onChange={(e) => setRawInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder='Ex.: "38,50 café nubank" ou "120 mercado ontem"'
                            className="h-12 text-base"
                            autoFocus
                        />

                        {/* Preview interativo em chips */}
                        <div className="rounded-lg border bg-muted/35 p-3 space-y-3">
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setManualType(
                                            effectiveType === TransactionType.Expense
                                                ? TransactionType.Income
                                                : TransactionType.Expense
                                        );
                                        setManualCategoryId(null);
                                    }}
                                    className={cn(
                                        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                                        effectiveType === TransactionType.Income
                                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                            : "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                                    )}
                                    title="Clique para alternar entre Despesa e Receita"
                                >
                                    {effectiveType === TransactionType.Income ? (
                                        <>
                                            <TrendingUp className="h-3.5 w-3.5" />
                                            Receita
                                        </>
                                    ) : (
                                        <>
                                            <TrendingDown className="h-3.5 w-3.5" />
                                            Despesa
                                        </>
                                    )}
                                </button>

                                <Badge
                                    variant={parsed.amountCents > 0 ? "default" : "secondary"}
                                    className="tabular-nums text-xs"
                                >
                                    {parsed.amountCents > 0
                                        ? formatCurrency(parsed.amountCents)
                                        : "R$ 0,00"}
                                </Badge>

                                <span className="text-sm font-medium truncate max-w-[240px]">
                                    {parsed.description || (
                                        <span className="text-muted-foreground font-normal">
                                            Descrição...
                                        </span>
                                    )}
                                </span>
                            </div>

                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                {/* Conta */}
                                <div className="space-y-1">
                                    <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                        <Landmark className="h-3 w-3" />
                                        Conta
                                    </span>
                                    <Select
                                        value={effectiveAccountId}
                                        onValueChange={(val) => setManualAccountId(val)}
                                    >
                                        <SelectTrigger className="h-8 text-xs">
                                            <SelectValue placeholder="Sem conta" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {accounts.map((acc) => (
                                                <SelectItem
                                                    key={acc.id}
                                                    value={String(acc.id)}
                                                >
                                                    {acc.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Categoria */}
                                <div className="space-y-1">
                                    <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                        <TagIcon className="h-3 w-3" />
                                        Categoria
                                        {isAutoSuggested && (
                                            <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-medium">
                                                <Sparkles className="h-3 w-3" />
                                                Sugerida
                                            </span>
                                        )}
                                    </span>
                                    <Select
                                        value={effectiveCategoryId}
                                        onValueChange={(val) => setManualCategoryId(val)}
                                    >
                                        <SelectTrigger className="h-8 text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">
                                                Sem categoria
                                            </SelectItem>
                                            {eligibleCategories.map((cat) => (
                                                <SelectItem
                                                    key={cat.id}
                                                    value={String(cat.id)}
                                                >
                                                    {cat.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Data */}
                                <div className="space-y-1">
                                    <span className="flex items-center justify-between text-[11px] text-muted-foreground">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="h-3 w-3" />
                                            Data
                                        </span>
                                        <span className="flex gap-1">
                                            <button
                                                type="button"
                                                onClick={() => setManualDateIso(todayIso)}
                                                className={cn(
                                                    "hover:underline cursor-pointer",
                                                    effectiveDateIso === todayIso &&
                                                        "font-semibold text-foreground"
                                                )}
                                            >
                                                Hoje
                                            </button>
                                            <span>·</span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setManualDateIso(yesterdayIso)
                                                }
                                                className={cn(
                                                    "hover:underline cursor-pointer",
                                                    effectiveDateIso === yesterdayIso &&
                                                        "font-semibold text-foreground"
                                                )}
                                            >
                                                Ontem
                                            </button>
                                        </span>
                                    </span>
                                    <Input
                                        type="date"
                                        value={effectiveDateIso}
                                        onChange={(e) => setManualDateIso(e.target.value)}
                                        className="h-8 text-xs"
                                    />
                                </div>
                            </div>
                        </div>

                        {accounts.length === 0 && loaded && (
                            <p className="text-xs text-amber-600 dark:text-amber-400">
                                Você ainda não tem uma conta cadastrada.{" "}
                                <Link
                                    href="/accounts"
                                    onClick={() => setOpen(false)}
                                    className="underline font-medium"
                                >
                                    Criar conta
                                </Link>
                            </p>
                        )}
                    </div>

                    <DialogFooter className="flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <Link
                            href="/transactions?new=1"
                            onClick={() => setOpen(false)}
                            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                        >
                            Parcelar ou transferir
                            <ArrowRight className="h-3 w-3" />
                        </Link>

                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={saving || accounts.length === 0}
                                onClick={() => void submitQuickAdd(true)}
                            >
                                Salvar e outro
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                disabled={saving || accounts.length === 0}
                                onClick={() => void submitQuickAdd(false)}
                            >
                                {saving ? "Salvando..." : "Salvar (Enter)"}
                            </Button>
                        </div>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
