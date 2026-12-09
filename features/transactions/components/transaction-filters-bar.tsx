"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    TransactionType,
    type Account,
    type Category,
    type Tag,
} from "@/lib/types";

export type TransactionFilters = {
    search: string;
    accountId: string;
    categoryId: string;
    tagId: string;
    type: string;
    from: string;
    to: string;
};

export const INITIAL_TRANSACTION_FILTERS: TransactionFilters = {
    search: "",
    accountId: "all",
    categoryId: "all",
    tagId: "all",
    type: "all",
    from: "",
    to: "",
};

interface TransactionFiltersBarProps {
    filters: TransactionFilters;
    onChange: (next: TransactionFilters) => void;
    onApply: () => void;
    onReset: () => void;
    loading: boolean;
    accounts: Account[];
    categories: Category[];
    tags: Tag[];
}

export function TransactionFiltersBar({
    filters,
    onChange,
    onApply,
    onReset,
    loading,
    accounts,
    categories,
    tags,
}: TransactionFiltersBarProps) {
    const hasActiveFilters =
        filters.search.trim().length > 0 ||
        filters.accountId !== "all" ||
        filters.categoryId !== "all" ||
        filters.tagId !== "all" ||
        filters.type !== "all" ||
        Boolean(filters.from) ||
        Boolean(filters.to);

    const update = <K extends keyof TransactionFilters>(
        key: K,
        value: TransactionFilters[K]
    ) => {
        onChange({ ...filters, [key]: value });
    };

    return (
        <Card>
            <CardContent className="p-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
                    <Input
                        placeholder="Buscar descrição..."
                        value={filters.search}
                        onChange={(e) => update("search", e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                onApply();
                            }
                        }}
                        className="lg:col-span-2"
                    />
                    <Select
                        value={filters.accountId}
                        onValueChange={(v) => update("accountId", v)}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Conta" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todas as contas</SelectItem>
                            {accounts.map((a) => (
                                <SelectItem key={a.id} value={String(a.id)}>
                                    {a.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select
                        value={filters.categoryId}
                        onValueChange={(v) => update("categoryId", v)}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Categoria" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todas categorias</SelectItem>
                            {categories.map((c) => (
                                <SelectItem key={c.id} value={String(c.id)}>
                                    {c.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select
                        value={filters.tagId}
                        onValueChange={(v) => update("tagId", v)}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Tag" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todas as tags</SelectItem>
                            {tags.map((t) => (
                                <SelectItem key={t.id} value={String(t.id)}>
                                    #{t.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select
                        value={filters.type}
                        onValueChange={(v) => update("type", v)}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Tipo" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos os tipos</SelectItem>
                            <SelectItem value={String(TransactionType.Expense)}>
                                Despesa
                            </SelectItem>
                            <SelectItem value={String(TransactionType.Income)}>
                                Receita
                            </SelectItem>
                            <SelectItem value={String(TransactionType.TransferOut)}>
                                Transf. Saída
                            </SelectItem>
                            <SelectItem value={String(TransactionType.TransferIn)}>
                                Transf. Entrada
                            </SelectItem>
                            <SelectItem value={String(TransactionType.SettlementOut)}>
                                Acerto Pago
                            </SelectItem>
                            <SelectItem value={String(TransactionType.SettlementIn)}>
                                Acerto Recebido
                            </SelectItem>
                        </SelectContent>
                    </Select>
                    <Button onClick={onApply} disabled={loading}>
                        {loading ? "Filtrando..." : "Filtrar"}
                    </Button>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-1.5">
                            <span className="text-muted-foreground">De:</span>
                            <Input
                                type="date"
                                value={filters.from}
                                onChange={(e) => update("from", e.target.value)}
                                className="h-8 w-36"
                            />
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="text-muted-foreground">Até:</span>
                            <Input
                                type="date"
                                value={filters.to}
                                onChange={(e) => update("to", e.target.value)}
                                className="h-8 w-36"
                            />
                        </div>
                    </div>

                    {hasActiveFilters && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={onReset}
                            className="h-8 text-xs text-muted-foreground"
                        >
                            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                            Limpar filtros
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
