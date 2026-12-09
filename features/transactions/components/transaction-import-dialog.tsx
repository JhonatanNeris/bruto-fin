"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { toast } from "sonner";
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
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import type { Account, ImportResult } from "@/lib/types";

interface TransactionImportDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    accounts: Account[];
    onImported: () => Promise<void>;
}

export function TransactionImportDialog({
    open,
    onOpenChange,
    accounts,
    onImported,
}: TransactionImportDialogProps) {
    const [format, setFormat] = useState<"csv" | "ofx">("csv");
    const [accountId, setAccountId] = useState(
        accounts[0] ? String(accounts[0].id) : ""
    );
    const [file, setFile] = useState<File | null>(null);
    const [importing, setImporting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file || !accountId) {
            toast.error("Selecione a conta e o arquivo.");
            return;
        }
        try {
            setImporting(true);
            const fd = new FormData();
            fd.append("file", file);
            const res = await fetch(
                `/api/transactions/import/${format}?accountId=${accountId}`,
                {
                    method: "POST",
                    body: fd,
                }
            );
            const data = (await res.json().catch(() => null)) as
                | ImportResult
                | { detail?: string }
                | null;
            if (!res.ok) {
                throw new Error(
                    (data && "detail" in data && data.detail) ||
                        "Erro na importação."
                );
            }
            const result = data as ImportResult;
            const autoCatText =
                result.autoCategorizedCount && result.autoCategorizedCount > 0
                    ? ` (${result.autoCategorizedCount} categorizada(s) automaticamente)`
                    : "";
            toast.success(
                `Importado: ${result.importedCount} transação(ões)${autoCatText}. Duplicadas ignoradas: ${result.skippedDuplicatesCount}.`
            );
            onOpenChange(false);
            setFile(null);
            await onImported();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao importar.");
        } finally {
            setImporting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Importar Extrato (CSV / OFX)</DialogTitle>
                    <DialogDescription>
                        Envie um extrato bancário para importar transações automaticamente com proteção contra duplicatas.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                            <Label>Formato</Label>
                            <Select
                                value={format}
                                onValueChange={(v) => setFormat(v as "csv" | "ofx")}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="csv">CSV</SelectItem>
                                    <SelectItem value="ofx">OFX (Banco)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Conta destino</Label>
                            <Select value={accountId} onValueChange={setAccountId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                    {accounts.map((a) => (
                                        <SelectItem key={a.id} value={String(a.id)}>
                                            {a.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label>Arquivo</Label>
                        <Input
                            type="file"
                            accept={format === "csv" ? ".csv,text/csv" : ".ofx"}
                            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                            required
                        />
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            disabled={importing || !file || !accountId}
                        >
                            <Upload className="mr-1.5 h-4 w-4" />
                            {importing ? "Importando..." : "Importar"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
