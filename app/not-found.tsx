import Link from "next/link";
import { ArrowLeft, LayoutDashboard } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6 text-center">
      <Link href="/" className="mb-8">
        <Logo />
      </Link>
      <p className="font-mono text-6xl font-extrabold tracking-tight text-primary">
        404
      </p>
      <h1 className="mt-3 font-headline text-2xl font-bold tracking-tight sm:text-3xl">
        Página não encontrada
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        O endereço que você acessou não existe ou foi movido. Volte para o seu
        painel financeiro ou para a página inicial.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild>
          <Link href="/dashboard">
            <LayoutDashboard className="mr-2 h-4 w-4" />
            Abrir Dashboard
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Página inicial
          </Link>
        </Button>
      </div>
    </div>
  );
}
