import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";


export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
       {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Logo />
          <nav className="hidden md:flex gap-6">
            <Link href="#features" className="text-sm font-medium hover:text-primary">Funcionalidades</Link>
            <Link href="#about" className="text-sm font-medium hover:text-primary">Sobre</Link>
          </nav>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild className="hidden sm:inline-flex">
              <Link href="/auth">Entrar</Link>
            </Button>
            <Button asChild>
              <Link href="/login">Começar Grátis</Link>
            </Button>
          </div>
        </div>
      </header>
      
    </div>
  );
}
