"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    ArrowRight,
    Check,
    FileUp,
    Landmark,
    Rocket,
    Sparkles,
    Users,
    Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { apiRequest } from "@/features/groups/lib/api-client";
import type { OnboardingSetupResult, OnboardingStatus } from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";

interface OnboardingWizardProps {
    status: OnboardingStatus;
    userId?: string;
    userName?: string;
}

const ACCOUNT_PRESETS = [
    { name: "Nubank", type: "Conta Corrente" },
    { name: "Itaú", type: "Conta Corrente" },
    { name: "Inter", type: "Conta Corrente" },
    { name: "Bradesco", type: "Conta Corrente" },
    { name: "Santander", type: "Conta Corrente" },
    { name: "Carteira", type: "Carteira" },
];

const ACCOUNT_TYPES = [
    "Conta Corrente",
    "Poupança",
    "Carteira",
    "Investimentos",
    "Vale / Benefício",
    "Outro",
];

interface FixedTemplateItem {
    key: string;
    description: string;
    categoryName: string;
    dayOfMonth: number;
    amountCents: number;
}

const INITIAL_FIXED_TEMPLATES: FixedTemplateItem[] = [
    {
        key: "aluguel",
        description: "Aluguel / Moradia",
        categoryName: "Moradia",
        dayOfMonth: 10,
        amountCents: 0,
    },
    {
        key: "internet",
        description: "Internet / Celular",
        categoryName: "Moradia",
        dayOfMonth: 15,
        amountCents: 0,
    },
    {
        key: "energia",
        description: "Energia / Água",
        categoryName: "Moradia",
        dayOfMonth: 12,
        amountCents: 0,
    },
    {
        key: "streaming",
        description: "Streaming / Assinaturas",
        categoryName: "Assinaturas",
        dayOfMonth: 8,
        amountCents: 0,
    },
    {
        key: "academia",
        description: "Academia",
        categoryName: "Assinaturas",
        dayOfMonth: 5,
        amountCents: 0,
    },
];

export function OnboardingWizard({
    status,
    userId,
    userName,
}: OnboardingWizardProps) {
    const router = useRouter();
    const dismissKey = `bruto:onboarding-dismissed:${userId ?? "default"}`;

    const [dismissed, setDismissed] = useState(false);
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [saving, setSaving] = useState(false);

    // Passo 1: Conta principal & categorias BR
    const [accountName, setAccountName] = useState("Nubank");
    const [accountType, setAccountType] = useState("Conta Corrente");
    const [initialBalanceCents, setInitialBalanceCents] = useState(0);
    const [createDefaultCategories, setCreateDefaultCategories] =
        useState(true);

    // Passo 2: Renda + fixos (opcionais)
    const [incomeDescription, setIncomeDescription] = useState("Salário");
    const [incomeAmountCents, setIncomeAmountCents] = useState(0);
    const [incomeDay, setIncomeDay] = useState("5");
    const [recordIncomeThisMonth, setRecordIncomeThisMonth] = useState(false);
    const [fixedTemplates, setFixedTemplates] = useState<FixedTemplateItem[]>(
        INITIAL_FIXED_TEMPLATES
    );

    // Passo 3: Primeiro gasto hoje (opcional)
    const [firstExpenseDescription, setFirstExpenseDescription] = useState("");
    const [firstExpenseAmountCents, setFirstExpenseAmountCents] = useState(0);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const stored = window.localStorage.getItem(dismissKey);
        if (stored === "1") {
            setDismissed(true);
        }
    }, [dismissKey]);

    const handleDismiss = () => {
        setDismissed(true);
        if (typeof window !== "undefined") {
            window.localStorage.setItem(dismissKey, "1");
        }
    };

    const updateFixedAmount = (key: string, amountCents: number) => {
        setFixedTemplates((prev) =>
            prev.map((item) =>
                item.key === key ? { ...item, amountCents } : item
            )
        );
    };

    const handleComplete = async () => {
        if (saving) return;

        if (!accountName.trim()) {
            toast.error("Informe o nome da sua conta principal.");
            setStep(1);
            return;
        }

        const parsedDay = Math.max(
            1,
            Math.min(31, Math.trunc(Number(incomeDay) || 5))
        );

        const activeFixedExpenses = fixedTemplates
            .filter((f) => f.amountCents > 0)
            .map((f) => ({
                description: f.description,
                amountCents: f.amountCents,
                dayOfMonth: f.dayOfMonth,
                categoryName: f.categoryName,
            }));

        try {
            setSaving(true);
            const result = await apiRequest<OnboardingSetupResult>(
                "/api/onboarding/setup",
                {
                    method: "POST",
                    body: JSON.stringify({
                        createDefaultCategories,
                        primaryAccount: {
                            name: accountName.trim(),
                            type: accountType,
                            initialBalanceCents,
                        },
                        monthlyIncome:
                            incomeAmountCents > 0
                                ? {
                                      description:
                                          incomeDescription.trim() || "Salário",
                                      amountCents: incomeAmountCents,
                                      dayOfMonth: parsedDay,
                                      recordThisMonth: recordIncomeThisMonth,
                                  }
                                : null,
                        fixedExpenses: activeFixedExpenses,
                        firstExpense:
                            firstExpenseAmountCents > 0 &&
                            firstExpenseDescription.trim()
                                ? {
                                      description:
                                          firstExpenseDescription.trim(),
                                      amountCents: firstExpenseAmountCents,
                                  }
                                : null,
                    }),
                }
            );

            toast.success(
                `Painel ativado! ${result.categoriesCreatedCount} categoria(s), ${result.recurringsCreatedCount} recorrência(s) e ${result.transactionsCreatedCount} lançamento(s) configurados.`
            );
            window.dispatchEvent(new CustomEvent("bruto:finance-updated"));
            router.refresh();
        } catch (err) {
            toast.error(
                err instanceof Error
                    ? err.message
                    : "Erro ao configurar seu painel."
            );
        } finally {
            setSaving(false);
        }
    };

    // Caso 1: Usuário já criou conta, mas ainda tem 0 transações -> banner compacto acionável
    if (!status.needsOnboarding) {
        if (status.hasTransactions || dismissed) {
            return null;
        }

        return (
            <Card className="border-primary/30 bg-primary/5">
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 pb-3">
                    <div>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Sparkles className="h-4 w-4 text-primary" />
                            Seu painel está quase pronto — dê o primeiro passo
                        </CardTitle>
                        <CardDescription>
                            Lance seu primeiro gasto, importe seu extrato do banco em 30s ou divida contas com alguém.
                        </CardDescription>
                    </div>
                    <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={handleDismiss}
                    >
                        Dispensar
                    </Button>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                    <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                            window.dispatchEvent(
                                new CustomEvent("bruto:open-quick-add")
                            )
                        }
                    >
                        <Zap className="mr-1.5 h-3.5 w-3.5" />
                        Lançar 1º gasto (Ctrl+K)
                    </Button>
                    <Button asChild size="sm" variant="outline">
                        <Link href="/transactions">
                            <FileUp className="mr-1.5 h-3.5 w-3.5" />
                            Importar extrato CSV/OFX
                        </Link>
                    </Button>
                    <Button asChild size="sm" variant="outline">
                        <Link href="/groups">
                            <Users className="mr-1.5 h-3.5 w-3.5" />
                            Convidar casal / família
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        );
    }

    if (dismissed) return null;

    const firstName = userName?.split(" ")[0];
    const filledFixedCount = fixedTemplates.filter(
        (f) => f.amountCents > 0
    ).length;

    return (
        <Card className="border-primary/40 shadow-sm">
            <CardHeader className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <Badge variant="outline" className="mb-2">
                            Configuração inicial · Passo {step} de 3
                        </Badge>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Rocket className="h-5 w-5 text-primary" />
                            {firstName
                                ? `Olá, ${firstName}! Vamos deixar seu painel pronto em 1 minuto`
                                : "Vamos deixar seu painel pronto em 1 minuto"}
                        </CardTitle>
                        <CardDescription>
                            Com sua conta principal e gastos fixos cadastrados, você já vê quanto tem livre para gastar hoje.
                        </CardDescription>
                    </div>

                    <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={handleDismiss}
                    >
                        Pular por agora
                    </Button>
                </div>

                {/* Barra de progresso dos 3 passos */}
                <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3].map((idx) => (
                        <div
                            key={idx}
                            className={cn(
                                "h-1.5 rounded-full transition-colors",
                                idx <= step ? "bg-primary" : "bg-muted"
                            )}
                        />
                    ))}
                </div>
            </CardHeader>

            <CardContent className="space-y-5">
                {step === 1 && (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Escolha um banco ou carteira principal</Label>
                            <div className="flex flex-wrap gap-2">
                                {ACCOUNT_PRESETS.map((preset) => {
                                    const active =
                                        accountName.trim().toLowerCase() ===
                                        preset.name.toLowerCase();
                                    return (
                                        <Button
                                            key={preset.name}
                                            type="button"
                                            size="sm"
                                            variant={
                                                active ? "default" : "outline"
                                            }
                                            onClick={() => {
                                                setAccountName(preset.name);
                                                setAccountType(preset.type);
                                            }}
                                        >
                                            <Landmark className="mr-1.5 h-3.5 w-3.5" />
                                            {preset.name}
                                        </Button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div className="space-y-2">
                                <Label htmlFor="onb-acc-name">
                                    Nome da conta
                                </Label>
                                <Input
                                    id="onb-acc-name"
                                    value={accountName}
                                    onChange={(e) =>
                                        setAccountName(e.target.value)
                                    }
                                    placeholder="Ex.: Nubank"
                                    maxLength={100}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Tipo</Label>
                                <Select
                                    value={accountType}
                                    onValueChange={setAccountType}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {ACCOUNT_TYPES.map((t) => (
                                            <SelectItem key={t} value={t}>
                                                {t}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="onb-acc-balance">
                                    Saldo atual hoje
                                </Label>
                                <CurrencyInput
                                    id="onb-acc-balance"
                                    valueCents={initialBalanceCents}
                                    onValueChange={setInitialBalanceCents}
                                    allowNegative
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-between rounded-lg border bg-muted/35 p-3">
                            <div>
                                <p className="text-sm font-medium">
                                    Criar categorias padrão brasileiras
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Alimentação, Mercado, Transporte, Moradia, Saúde, Lazer, Assinaturas, Salário e mais.
                                </p>
                            </div>
                            <Switch
                                checked={createDefaultCategories}
                                onCheckedChange={setCreateDefaultCategories}
                            />
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-5">
                        <div className="rounded-lg border p-4 space-y-3">
                            <div className="flex items-center justify-between">
                                <h4 className="text-sm font-semibold">
                                    Renda mensal estimada (opcional)
                                </h4>
                                <Badge variant="secondary">Recorrente</Badge>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <div className="space-y-1.5">
                                    <Label htmlFor="onb-inc-desc">
                                        Descrição
                                    </Label>
                                    <Input
                                        id="onb-inc-desc"
                                        value={incomeDescription}
                                        onChange={(e) =>
                                            setIncomeDescription(e.target.value)
                                        }
                                        maxLength={100}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="onb-inc-amt">Valor</Label>
                                    <CurrencyInput
                                        id="onb-inc-amt"
                                        valueCents={incomeAmountCents}
                                        onValueChange={setIncomeAmountCents}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="onb-inc-day">
                                        Dia do recebimento
                                    </Label>
                                    <Input
                                        id="onb-inc-day"
                                        type="number"
                                        min={1}
                                        max={31}
                                        value={incomeDay}
                                        onChange={(e) =>
                                            setIncomeDay(e.target.value)
                                        }
                                    />
                                </div>
                            </div>

                            {incomeAmountCents > 0 && (
                                <div className="flex items-center justify-between pt-1">
                                    <span className="text-xs text-muted-foreground">
                                        Marque se este valor ainda não está no saldo atual informado no passo 1 e você já quer registrá-lo neste mês.
                                    </span>
                                    <div className="flex items-center gap-2 shrink-0 ml-3">
                                        <Label
                                            htmlFor="onb-inc-this-month"
                                            className="text-xs"
                                        >
                                            Lançar neste mês
                                        </Label>
                                        <Switch
                                            id="onb-inc-this-month"
                                            checked={recordIncomeThisMonth}
                                            onCheckedChange={
                                                setRecordIncomeThisMonth
                                            }
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="space-y-2.5">
                            <div>
                                <h4 className="text-sm font-semibold">
                                    Contas fixas do mês (opcional)
                                </h4>
                                <p className="text-xs text-muted-foreground">
                                    Preencha apenas as que você paga todo mês para descontarmos automaticamente do seu &quot;Livre para gastar&quot;.
                                </p>
                            </div>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {fixedTemplates.map((item) => (
                                    <div
                                        key={item.key}
                                        className="flex items-center justify-between gap-3 rounded-lg border p-2.5"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium truncate">
                                                {item.description}
                                            </p>
                                            <p className="text-[11px] text-muted-foreground">
                                                Todo dia {item.dayOfMonth}
                                            </p>
                                        </div>
                                        <div className="w-36 shrink-0">
                                            <CurrencyInput
                                                valueCents={item.amountCents}
                                                onValueChange={(val) =>
                                                    updateFixedAmount(
                                                        item.key,
                                                        val
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-4">
                        <div className="rounded-lg border p-4 space-y-3">
                            <div>
                                <h4 className="text-sm font-semibold">
                                    Quer lançar um gasto de hoje agora? (opcional)
                                </h4>
                                <p className="text-xs text-muted-foreground">
                                    Depois você também pode lançar em 1 linha de qualquer tela pressionando{" "}
                                    <kbd className="rounded border px-1 py-0.5 text-[10px] font-mono">
                                        Ctrl+K
                                    </kbd>
                                    .
                                </p>
                            </div>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="onb-first-desc">
                                        Descrição
                                    </Label>
                                    <Input
                                        id="onb-first-desc"
                                        placeholder="Ex.: Almoço, Café, Uber"
                                        value={firstExpenseDescription}
                                        onChange={(e) =>
                                            setFirstExpenseDescription(
                                                e.target.value
                                            )
                                        }
                                        maxLength={100}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="onb-first-amt">Valor</Label>
                                    <CurrencyInput
                                        id="onb-first-amt"
                                        valueCents={firstExpenseAmountCents}
                                        onValueChange={
                                            setFirstExpenseAmountCents
                                        }
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="rounded-lg border bg-muted/35 p-4 space-y-2 text-sm">
                            <p className="font-semibold">
                                Resumo da configuração:
                            </p>
                            <ul className="space-y-1 text-xs text-muted-foreground">
                                <li>
                                    • Conta principal:{" "}
                                    <strong className="text-foreground">
                                        {accountName || "Conta Principal"}
                                    </strong>{" "}
                                    ({formatCurrency(initialBalanceCents)})
                                </li>
                                <li>
                                    • Categorias padrão brasileiras:{" "}
                                    <strong className="text-foreground">
                                        {createDefaultCategories
                                            ? "Sim (14 categorias)"
                                            : "Não"}
                                    </strong>
                                </li>
                                <li>
                                    • Renda mensal:{" "}
                                    <strong className="text-foreground">
                                        {incomeAmountCents > 0
                                            ? `${incomeDescription} (${formatCurrency(incomeAmountCents)})`
                                            : "Não informada"}
                                    </strong>
                                </li>
                                <li>
                                    • Contas fixas:{" "}
                                    <strong className="text-foreground">
                                        {filledFixedCount} cadastrada(s)
                                    </strong>
                                </li>
                            </ul>
                        </div>
                    </div>
                )}
            </CardContent>

            <CardFooter className="flex items-center justify-between border-t pt-4">
                <div>
                    {step > 1 && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                                setStep((prev) => (prev === 3 ? 2 : 1))
                            }
                        >
                            <ArrowLeft className="mr-1.5 h-4 w-4" />
                            Voltar
                        </Button>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    {step < 3 ? (
                        <Button
                            type="button"
                            onClick={() => {
                                if (step === 1 && !accountName.trim()) {
                                    toast.error(
                                        "Informe o nome da conta principal."
                                    );
                                    return;
                                }
                                setStep((prev) => (prev === 1 ? 2 : 3));
                            }}
                        >
                            Continuar
                            <ArrowRight className="ml-1.5 h-4 w-4" />
                        </Button>
                    ) : (
                        <Button
                            type="button"
                            disabled={saving}
                            onClick={() => void handleComplete()}
                        >
                            <Check className="mr-1.5 h-4 w-4" />
                            {saving ? "Ativando..." : "Ativar meu painel"}
                        </Button>
                    )}
                </div>
            </CardFooter>
        </Card>
    );
}
