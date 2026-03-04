import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, TrendingDown, TrendingUp } from "lucide-react";
import { Category, CategoryType, } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CategoriesTableProps {
    data: Category[];
}

export function CategoriesTable({ data }: CategoriesTableProps) {
    return (
        <div className="w-full overflow-hidden rounded-lg border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[50px] text-center">Tipo</TableHead>
                        <TableHead>Nome</TableHead>
                        <TableHead>Cor</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.map((category) => (
                        <TableRow key={category.id}>
                            <TableCell className="flex justify-center">
                                <div
                                    className={cn(
                                        "p-2 rounded-full",
                                        category.type === CategoryType.Income
                                            ? "bg-emerald-100 dark:bg-emerald-900"
                                            : "bg-rose-100 dark:bg-rose-900"
                                    )}
                                >
                                    {category.type === CategoryType.Income ? (
                                        <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                    ) : (
                                        <TrendingDown className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                                    )}
                                </div>
                            </TableCell>
                            <TableCell className="font-medium">
                                {category.name}
                            </TableCell>
                            <TableCell>
                                <Badge variant="outline" style={{ backgroundColor: category.color, color: 'white' }}>
                                    {category.name}
                                </Badge>
                            </TableCell>
                           
                            <TableCell>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                            <span className="sr-only">Open menu</span>
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem>Edit</DropdownMenuItem>
                                        <DropdownMenuItem>Duplicate</DropdownMenuItem>
                                        <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
