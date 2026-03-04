"use client"

import { Logo } from "@/components/logo"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

const Auth = () => {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (loading) return;

        try {
            setLoading(true);

            const res = await fetch(`/api/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            if (!res.ok) throw new Error("Falha no login");

            toast.success("Login realizado");

            router.push("/dashboard");

        } catch (error) {
            console.error("Login error:", error);
            toast.error("Falha no login");
        } finally {
            setLoading(false);
        }
    };
    return (
        <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
            <div className="absolute top-8 left-8">
                <Button variant="ghost" asChild>
                    <Link href="/">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Voltar para Home
                    </Link>
                </Button>
            </div>
            <Card className="w-full max-w-md shadow-xl border-t-4 border-t-primary">
                <CardHeader className="flex flex-col items-center space-y-2 text-center pb-8">
                    <div className="mb-4">
                        <Logo />
                    </div>
                    <CardTitle className="text-3xl font-bold">Bem-vindo</CardTitle>
                    <CardDescription>
                        Entre na sua conta para gerenciar suas finanças
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="nome@exemplo.com"
                                required
                                className="h-11"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="password">Senha</Label>
                                <Button variant="link" className="p-0 h-auto text-xs">Esqueceu a senha?</Button>
                            </div>
                            <Input id="password" type="password" required className="h-11" value={password} onChange={(e) => setPassword(e.target.value)} />
                        </div>
                        <Button type="submit" className="w-full h-11 text-lg font-semibold mt-6">
                            Entrar
                        </Button>
                    </form>
                    <div className="relative my-8">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-card px-2 text-muted-foreground font-medium">
                                Ou continue com
                            </span>
                        </div>
                    </div>
                    <Button variant="outline" className="w-full h-11" onClick={() => router.push("/dashboard")}>
                        <svg className="mr-2 h-5 w-5" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                            <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
                        </svg>
                        Entrar com Google
                    </Button>
                </CardContent>
                <CardFooter className="flex flex-col items-center pb-8">
                    <p className="text-sm text-muted-foreground">
                        Não tem uma conta?{" "}
                        <Button variant="link" className="p-0 h-auto font-bold text-primary">
                            Criar conta grátis
                        </Button>
                    </p>
                </CardFooter>
            </Card>


        </div>
    )
}

export default Auth