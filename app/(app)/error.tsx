"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, LayoutDashboard, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App route error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center p-4 md:p-6">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="flex flex-col items-center space-y-2">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertTriangle className="h-6 w-6" />
          </span>
          <CardTitle className="text-xl">Algo deu errado ao carregar</CardTitle>
          <CardDescription>
            Não conseguimos carregar esta tela agora. Isso costuma ser
            temporário — tente atualizar ou voltar ao Dashboard.
          </CardDescription>
        </CardHeader>
        {error.digest && (
          <CardContent className="pt-0">
            <p className="font-mono text-xs text-muted-foreground">
              Código: {error.digest}
            </p>
          </CardContent>
        )}
        <CardFooter className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button onClick={reset} className="w-full sm:w-auto cursor-pointer">
            <RefreshCw className="mr-2 h-4 w-4" />
            Tentar novamente
          </Button>
          <Button variant="outline" asChild className="w-full sm:w-auto">
            <Link href="/dashboard">
              <LayoutDashboard className="mr-2 h-4 w-4" />
              Ir para o Dashboard
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
