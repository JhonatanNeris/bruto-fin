"use client";

import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Transaction, TransactionAttachment } from "@/lib/types";
import { apiRequest } from "@/features/groups/lib/api-client";

interface TransactionAttachmentsDialogProps {
    transaction: Transaction | null;
    onClose: () => void;
}

export function TransactionAttachmentsDialog({
    transaction,
    onClose,
}: TransactionAttachmentsDialogProps) {
    const [attachments, setAttachments] = useState<TransactionAttachment[]>([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);

    const loadAttachments = useCallback(async (txId: number) => {
        try {
            setLoading(true);
            const list = await apiRequest<TransactionAttachment[]>(
                `/api/transactions/${txId}/attachments`
            );
            setAttachments(list);
        } catch {
            setAttachments([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (transaction) {
            void loadAttachments(transaction.id);
        } else {
            setAttachments([]);
        }
    }, [transaction, loadAttachments]);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !transaction) return;
        try {
            setUploading(true);
            const fd = new FormData();
            fd.append("file", file);
            const res = await fetch(
                `/api/transactions/${transaction.id}/attachments`,
                { method: "POST", body: fd }
            );
            if (!res.ok) {
                const err = await res.json().catch(() => null);
                throw new Error(err?.detail || "Falha ao enviar anexo.");
            }
            toast.success("Comprovante anexado!");
            await loadAttachments(transaction.id);
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao anexar.");
        } finally {
            setUploading(false);
            e.target.value = "";
        }
    };

    const handleDelete = async (attId: number) => {
        if (!transaction) return;
        try {
            await apiRequest(
                `/api/transactions/${transaction.id}/attachments/${attId}`,
                { method: "DELETE" }
            );
            toast.info("Anexo removido.");
            await loadAttachments(transaction.id);
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Erro ao remover anexo."
            );
        }
    };

    return (
        <Dialog
            open={Boolean(transaction)}
            onOpenChange={(open) => !open && onClose()}
        >
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Comprovantes &amp; Anexos</DialogTitle>
                    <DialogDescription>
                        {transaction?.description} — JPG, PNG, WEBP ou PDF (máx. 5 MB).
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Adicionar comprovante</Label>
                        <Input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,application/pdf"
                            disabled={uploading}
                            onChange={handleUpload}
                        />
                    </div>

                    <div className="space-y-2">
                        {loading ? (
                            <p className="py-4 text-center text-sm text-muted-foreground">
                                Carregando anexos...
                            </p>
                        ) : attachments.length === 0 ? (
                            <p className="py-4 text-center text-sm text-muted-foreground">
                                Nenhum anexo vinculado a esta transação.
                            </p>
                        ) : (
                            attachments.map((att) => (
                                <div
                                    key={att.id}
                                    className="flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-xs"
                                >
                                    <a
                                        href={`/api/transactions/${att.transactionId}/attachments/${att.id}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="truncate font-medium hover:underline"
                                    >
                                        {att.fileName} (
                                        {Math.max(1, Math.round(att.sizeBytes / 1024))}{" "}
                                        KB)
                                    </a>
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        className="h-7 w-7 shrink-0 text-destructive"
                                        onClick={() => handleDelete(att.id)}
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
