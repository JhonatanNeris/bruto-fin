"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import {
    Archive,
    ArchiveRestore,
    Pencil,
    Plus,
    Tag as TagIcon,
    Tags,
    Trash2,
    TrendingDown,
    TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
} from "@/components/ui/card";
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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { CategoryType, type Category, type Tag } from "@/lib/types";
import { cn } from "@/lib/utils";
import { apiRequest } from "@/features/groups/lib/api-client";

const COLOR_PRESETS = [
    "#ef4444",
    "#f97316",
    "#eab308",
    "#10b981",
    "#06b6d4",
    "#3b82f6",
    "#6366f1",
    "#a855f7",
    "#ec4899",
    "#64748b",
];

interface CategoriesTagsClientProps {
    initialCategories: Category[];
    initialTags: Tag[];
}

export function CategoriesTagsClient({
    initialCategories,
    initialTags,
}: CategoriesTagsClientProps) {
    const router = useRouter();
    const [tab, setTab] = useState<"categories" | "tags">("categories");

    const [categories, setCategories] = useState<Category[]>(initialCategories);
    const [showArchived, setShowArchived] = useState(false);
    const [tags, setTags] = useState<Tag[]>(initialTags);

    // Modal Categoria
    const [catOpen, setCatOpen] = useState(false);
    const [editingCat, setEditingCat] = useState<Category | null>(null);
    const [catName, setCatName] = useState("");
    const [catType, setCatType] = useState<CategoryType>(CategoryType.Expense);
    const [catColor, setCatColor] = useState("#3b82f6");
    const [savingCat, setSavingCat] = useState(false);

    // Modal Tag
    const [tagOpen, setTagOpen] = useState(false);
    const [editingTag, setEditingTag] = useState<Tag | null>(null);
    const [tagName, setTagName] = useState("");
    const [tagColor, setTagColor] = useState("#6366f1");
    const [savingTag, setSavingTag] = useState(false);

    const refreshCategories = useCallback(
        async (includeArchived = showArchived) => {
            try {
                const list = await apiRequest<Category[]>(
                    `/api/categories?includeArchived=${includeArchived}`
                );
                setCategories(list);
                router.refresh();
            } catch (err) {
                toast.error(
                    err instanceof Error
                        ? err.message
                        : "Erro ao carregar categorias."
                );
            }
        },
        [showArchived, router]
    );

    const refreshTags = useCallback(async () => {
        try {
            const list = await apiRequest<Tag[]>("/api/tags");
            setTags(list);
            router.refresh();
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Erro ao carregar tags."
            );
        }
    }, [router]);

    const openCreateCat = () => {
        setEditingCat(null);
        setCatName("");
        setCatType(CategoryType.Expense);
        setCatColor("#3b82f6");
        setCatOpen(true);
    };

    const openEditCat = (cat: Category) => {
        setEditingCat(cat);
        setCatName(cat.name);
        setCatType(cat.type);
        setCatColor(cat.color || "#808080");
        setCatOpen(true);
    };

    const handleSaveCat = async (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            name: catName.trim(),
            type: catType,
            color: catColor,
        };
        try {
            setSavingCat(true);
            if (editingCat) {
                await apiRequest(`/api/categories/${editingCat.id}`, {
                    method: "PUT",
                    body: JSON.stringify(payload),
                });
                toast.success("Categoria atualizada!");
            } else {
                await apiRequest("/api/categories", {
                    method: "POST",
                    body: JSON.stringify(payload),
                });
                toast.success("Categoria criada!");
            }
            setCatOpen(false);
            await refreshCategories();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao salvar.");
        } finally {
            setSavingCat(false);
        }
    };

    const handleArchiveCat = async (cat: Category) => {
        try {
            const action = cat.isActive === false ? "restore" : "archive";
            await apiRequest(`/api/categories/${cat.id}/${action}`, {
                method: "PATCH",
            });
            toast.info(
                cat.isActive === false
                    ? "Categoria restaurada."
                    : "Categoria arquivada."
            );
            await refreshCategories();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao alterar.");
        }
    };

    const handleDeleteCat = async (id: number) => {
        try {
            await apiRequest(`/api/categories/${id}`, { method: "DELETE" });
            toast.info("Categoria excluída.");
            await refreshCategories();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao excluir.");
        }
    };

    const openCreateTag = () => {
        setEditingTag(null);
        setTagName("");
        setTagColor("#6366f1");
        setTagOpen(true);
    };

    const openEditTag = (tag: Tag) => {
        setEditingTag(tag);
        setTagName(tag.name);
        setTagColor(tag.color || "#6B7280");
        setTagOpen(true);
    };

    const handleSaveTag = async (e: React.FormEvent) => {
        e.preventDefault();
        const payload = { name: tagName.trim(), color: tagColor };
        try {
            setSavingTag(true);
            if (editingTag) {
                await apiRequest(`/api/tags/${editingTag.id}`, {
                    method: "PUT",
                    body: JSON.stringify(payload),
                });
                toast.success("Tag atualizada!");
            } else {
                await apiRequest("/api/tags", {
                    method: "POST",
                    body: JSON.stringify(payload),
                });
                toast.success("Tag criada!");
            }
            setTagOpen(false);
            await refreshTags();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao salvar tag.");
        } finally {
            setSavingTag(false);
        }
    };

    const handleDeleteTag = async (id: number) => {
        try {
            await apiRequest(`/api/tags/${id}`, { method: "DELETE" });
            toast.info("Tag excluída.");
            await refreshTags();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao excluir tag.");
        }
    };

    return (
        <div className="flex flex-col gap-6 p-4 md:p-6">
            <PageHeader
                title="Categorias & Tags"
                actions={
                    tab === "categories" ? (
                        <div className="flex items-center gap-2">
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                    const next = !showArchived;
                                    setShowArchived(next);
                                    refreshCategories(next);
                                }}
                            >
                                {showArchived
                                    ? "Ocultar arquivadas"
                                    : "Ver arquivadas"}
                            </Button>
                            <Button onClick={openCreateCat}>
                                <Plus className="mr-2 h-4 w-4" />
                                Nova Categoria
                            </Button>
                        </div>
                    ) : (
                        <Button onClick={openCreateTag}>
                            <Plus className="mr-2 h-4 w-4" />
                            Nova Tag
                        </Button>
                    )
                }
            />

            <div className="flex gap-2 border-b pb-3">
                <Button
                    size="sm"
                    variant={tab === "categories" ? "default" : "ghost"}
                    onClick={() => setTab("categories")}
                >
                    <TagIcon className="mr-1.5 h-4 w-4" />
                    Categorias ({categories.length})
                </Button>
                <Button
                    size="sm"
                    variant={tab === "tags" ? "default" : "ghost"}
                    onClick={() => setTab("tags")}
                >
                    <Tags className="mr-1.5 h-4 w-4" />
                    Tags ({tags.length})
                </Button>
            </div>

            {tab === "categories" ? (
                categories.length === 0 ? (
                    <Card className="border-dashed">
                        <CardContent className="py-10 text-center text-sm text-muted-foreground">
                            Nenhuma categoria cadastrada. Clique em &ldquo;Nova Categoria&rdquo; para começar.
                        </CardContent>
                    </Card>
                ) : (
                    <div className="w-full overflow-hidden rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[70px] text-center">
                                        Tipo
                                    </TableHead>
                                    <TableHead>Nome</TableHead>
                                    <TableHead>Etiqueta</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Ações</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {categories.map((cat) => (
                                    <TableRow
                                        key={cat.id}
                                        className={cn(
                                            cat.isActive === false && "opacity-60"
                                        )}
                                    >
                                        <TableCell className="flex justify-center">
                                            <div
                                                className={cn(
                                                    "p-2 rounded-full",
                                                    cat.type === CategoryType.Income
                                                        ? "bg-emerald-100 dark:bg-emerald-900"
                                                        : "bg-rose-100 dark:bg-rose-900"
                                                )}
                                            >
                                                {cat.type === CategoryType.Income ? (
                                                    <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                                ) : (
                                                    <TrendingDown className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            {cat.name}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                style={{
                                                    backgroundColor: cat.color,
                                                    color: "white",
                                                    borderColor: cat.color,
                                                }}
                                            >
                                                {cat.type === CategoryType.Income
                                                    ? "Receita"
                                                    : "Despesa"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    cat.isActive === false
                                                        ? "secondary"
                                                        : "outline"
                                                }
                                            >
                                                {cat.isActive === false
                                                    ? "Arquivada"
                                                    : "Ativa"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-1">
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    aria-label={`Editar categoria ${cat.name}`}
                                                    className="h-8 w-8"
                                                    onClick={() => openEditCat(cat)}
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    aria-label={
                                                        cat.isActive === false
                                                            ? `Restaurar categoria ${cat.name}`
                                                            : `Arquivar categoria ${cat.name}`
                                                    }
                                                    className="h-8 w-8"
                                                    onClick={() => handleArchiveCat(cat)}
                                                    title={
                                                        cat.isActive === false
                                                            ? "Restaurar"
                                                            : "Arquivar"
                                                    }
                                                >
                                                    {cat.isActive === false ? (
                                                        <ArchiveRestore className="h-4 w-4" />
                                                    ) : (
                                                        <Archive className="h-4 w-4" />
                                                    )}
                                                </Button>
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    aria-label={`Excluir categoria ${cat.name}`}
                                                    className="h-8 w-8 text-destructive"
                                                    onClick={() => handleDeleteCat(cat.id)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )
            ) : tags.length === 0 ? (
                <Card className="border-dashed">
                    <CardContent className="py-10 text-center text-sm text-muted-foreground">
                        Nenhuma tag cadastrada ainda. Use tags (ex.: #viagem, #trabalho, #reembolsavel) para cruzar filtros nas transações.
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {tags.map((tag) => (
                        <Card key={tag.id}>
                            <CardContent className="p-4 flex items-center justify-between gap-2">
                                <Badge
                                    style={{
                                        backgroundColor: tag.color || "#6B7280",
                                        color: "white",
                                    }}
                                >
                                    #{tag.name}
                                </Badge>
                                <div className="flex gap-1">
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        aria-label={`Editar tag ${tag.name}`}
                                        className="h-8 w-8"
                                        onClick={() => openEditTag(tag)}
                                    >
                                        <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        aria-label={`Excluir tag ${tag.name}`}
                                        className="h-8 w-8 text-destructive"
                                        onClick={() => handleDeleteTag(tag.id)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Modal Categoria */}
            <Dialog open={catOpen} onOpenChange={setCatOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {editingCat ? "Editar Categoria" : "Nova Categoria"}
                        </DialogTitle>
                        <DialogDescription>
                            Organize receitas e despesas por cor e tipo.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSaveCat} className="space-y-4">
                        <div className="space-y-2">
                            <Label>Nome</Label>
                            <Input
                                placeholder="Ex.: Alimentação, Salário"
                                value={catName}
                                onChange={(e) => setCatName(e.target.value)}
                                required
                                maxLength={50}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Tipo</Label>
                            <Select
                                value={String(catType)}
                                onValueChange={(v) =>
                                    setCatType(Number(v) as CategoryType)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value={String(CategoryType.Expense)}>
                                        Despesa
                                    </SelectItem>
                                    <SelectItem value={String(CategoryType.Income)}>
                                        Receita
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Cor</Label>
                            <div className="flex flex-wrap items-center gap-2">
                                {COLOR_PRESETS.map((c) => (
                                    <button
                                        key={c}
                                        type="button"
                                        aria-label={`Selecionar cor ${c}`}
                                        onClick={() => setCatColor(c)}
                                        className={cn(
                                            "h-7 w-7 rounded-full border-2 transition-transform",
                                            catColor === c
                                                ? "scale-110 border-foreground"
                                                : "border-transparent"
                                        )}
                                        style={{ backgroundColor: c }}
                                    />
                                ))}
                                <Input
                                    type="color"
                                    value={catColor}
                                    onChange={(e) => setCatColor(e.target.value)}
                                    className="h-8 w-12 p-0.5 cursor-pointer"
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setCatOpen(false)}
                            >
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={savingCat}>
                                {savingCat ? "Salvando..." : "Salvar"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Tag */}
            <Dialog open={tagOpen} onOpenChange={setTagOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {editingTag ? "Editar Tag" : "Nova Tag"}
                        </DialogTitle>
                        <DialogDescription>
                            Tags ajudam a agrupar lançamentos de diferentes categorias.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSaveTag} className="space-y-4">
                        <div className="space-y-2">
                            <Label>Nome da tag</Label>
                            <Input
                                placeholder="Ex.: viagem, reembolsavel"
                                value={tagName}
                                onChange={(e) => setTagName(e.target.value)}
                                required
                                maxLength={40}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Cor</Label>
                            <div className="flex flex-wrap items-center gap-2">
                                {COLOR_PRESETS.map((c) => (
                                    <button
                                        key={c}
                                        type="button"
                                        aria-label={`Selecionar cor ${c}`}
                                        onClick={() => setTagColor(c)}
                                        className={cn(
                                            "h-7 w-7 rounded-full border-2 transition-transform",
                                            tagColor === c
                                                ? "scale-110 border-foreground"
                                                : "border-transparent"
                                        )}
                                        style={{ backgroundColor: c }}
                                    />
                                ))}
                                <Input
                                    type="color"
                                    value={tagColor}
                                    onChange={(e) => setTagColor(e.target.value)}
                                    className="h-8 w-12 p-0.5 cursor-pointer"
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setTagOpen(false)}
                            >
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={savingTag}>
                                {savingTag ? "Salvando..." : "Salvar"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
