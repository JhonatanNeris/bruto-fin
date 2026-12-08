"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type AuthMode = "login" | "register";

async function extractErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const text = await res.text();
    if (!text) return fallback;
    try {
      const data = JSON.parse(text) as {
        detail?: unknown;
        message?: unknown;
        title?: unknown;
        errors?: Record<string, string[]>;
      };
      if (data.errors && typeof data.errors === "object") {
        const firstFieldErrors = Object.values(data.errors).flat().filter(Boolean);
        if (firstFieldErrors.length > 0) return firstFieldErrors[0];
      }
      if (typeof data.detail === "string" && data.detail.trim()) return data.detail;
      if (typeof data.message === "string" && data.message.trim()) return data.message;
      if (typeof data.title === "string" && data.title.trim()) return data.title;
    } catch {
      if (text.trim().length > 0 && text.trim().length < 240) return text.trim();
    }
  } catch {
    // ignore parse failures
  }
  return fallback;
}

function getSafeNextPath(nextParam: string | null): string {
  if (nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")) {
    return nextParam;
  }
  return "/dashboard";
}

function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialMode: AuthMode =
    searchParams.get("mode") === "register" ? "register" : "login";
  const reason = searchParams.get("reason");
  const nextPath = getSafeNextPath(searchParams.get("next"));

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setMode(searchParams.get("mode") === "register" ? "register" : "login");
  }, [searchParams]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setFormError(null);
    setPassword("");
    setConfirmPassword("");
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    setFormError(null);

    try {
      setLoading(true);

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      if (!res.ok) {
        const msg = await extractErrorMessage(
          res,
          "E-mail ou senha inválidos. Verifique seus dados."
        );
        setFormError(msg);
        toast.error(msg);
        return;
      }

      toast.success("Login realizado com sucesso!");
      router.replace(nextPath);
      router.refresh();
    } catch {
      const msg = "Não foi possível conectar ao servidor.";
      setFormError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    setFormError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      const msg = "Informe seu nome (mínimo de 2 caracteres).";
      setFormError(msg);
      return;
    }

    if (password.length < 6) {
      const msg = "A senha deve ter pelo menos 6 caracteres.";
      setFormError(msg);
      return;
    }

    if (password !== confirmPassword) {
      const msg = "As senhas não coincidem.";
      setFormError(msg);
      return;
    }

    try {
      setLoading(true);

      const registerRes = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          password,
          confirmPassword,
        }),
      });

      if (!registerRes.ok) {
        const msg = await extractErrorMessage(
          registerRes,
          "Não foi possível criar sua conta. Tente novamente."
        );
        setFormError(msg);
        toast.error(msg);
        return;
      }

      // Auto-login right after signup for zero-friction onboarding
      const loginRes = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          password,
        }),
      });

      if (loginRes.ok) {
        toast.success("Conta criada! Bem-vindo ao Bruto Fin.");
        router.replace(nextPath);
        router.refresh();
        return;
      }

      toast.success("Conta criada com sucesso! Faça login para continuar.");
      setMode("login");
      setPassword("");
      setConfirmPassword("");
    } catch {
      const msg = "Não foi possível conectar ao servidor.";
      setFormError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const isRegister = mode === "register";

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-muted/30 p-4">
      <div className="absolute top-6 left-4 sm:top-8 sm:left-8">
        <Button variant="ghost" asChild>
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para Home
          </Link>
        </Button>
      </div>

      <Card className="mt-12 w-full max-w-md border-t-4 border-t-primary shadow-xl sm:mt-0">
        <CardHeader className="flex flex-col items-center space-y-2 pb-5 text-center">
          <div className="mb-2">
            <Logo />
          </div>

          {/* Mode Tabs */}
          <div
            role="tablist"
            aria-label="Modo de autenticação"
            className="grid w-full grid-cols-2 rounded-lg border bg-muted/60 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isRegister}
              onClick={() => switchMode("login")}
              className={cn(
                "rounded-md py-1.5 text-sm font-medium transition-all cursor-pointer",
                !isRegister
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Entrar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              onClick={() => switchMode("register")}
              className={cn(
                "rounded-md py-1.5 text-sm font-medium transition-all cursor-pointer",
                isRegister
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Criar conta
            </button>
          </div>

          <CardTitle className="pt-2 text-2xl font-bold">
            {isRegister ? "Crie sua conta grátis" : "Bem-vindo de volta"}
          </CardTitle>
          <CardDescription>
            {isRegister
              ? "Comece a organizar suas finanças e seu Custo Real em menos de 2 minutos"
              : "Entre na sua conta para gerenciar suas finanças"}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {reason === "expired" && !isRegister && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                Sua sessão expirou por segurança. Faça login novamente para
                continuar.
              </span>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form
            onSubmit={isRegister ? handleRegister : handleLogin}
            className="space-y-4"
          >
            {isRegister && (
              <div className="space-y-1.5">
                <Label htmlFor="name">Nome completo</Label>
                <Input
                  id="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Seu nome"
                  required
                  minLength={2}
                  disabled={loading}
                  className="h-11"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="nome@exemplo.com"
                required
                disabled={loading}
                className="h-11"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  placeholder={isRegister ? "Mínimo de 6 caracteres" : "••••••••"}
                  required
                  minLength={isRegister ? 6 : undefined}
                  disabled={loading}
                  className="h-11 pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {isRegister && (
              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword">Confirmar senha</Label>
                <Input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Repita sua senha"
                  required
                  minLength={6}
                  disabled={loading}
                  className="h-11"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="mt-2 h-11 w-full text-base font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isRegister ? "Criando conta..." : "Entrando..."}
                </>
              ) : isRegister ? (
                "Criar conta grátis"
              ) : (
                "Entrar"
              )}
            </Button>
          </form>

          <div className="flex items-center justify-center gap-1.5 pt-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            <span>Dados protegidos · Não pedimos senha do seu banco</span>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col items-center pb-6">
          <p className="text-sm text-muted-foreground">
            {isRegister ? "Já tem uma conta?" : "Não tem uma conta?"}{" "}
            <Button
              type="button"
              variant="link"
              className="h-auto p-0 font-bold text-primary cursor-pointer"
              onClick={() => switchMode(isRegister ? "login" : "register")}
            >
              {isRegister ? "Entrar agora" : "Criar conta grátis"}
            </Button>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-muted/30">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      }
    >
      <AuthForm />
    </Suspense>
  );
}
