"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type BillingCycle = "annual" | "monthly";

type Plan = {
  id: string;
  name: string;
  tagline: string;
  badge?: string;
  featured?: boolean;
  monthlyPrice: number;
  annualPrice: number;
  perMemberHint?: string;
  cta: string;
  features: string[];
};

const PLANS: Plan[] = [
  {
    id: "free",
    name: "Gratuito",
    tagline: "Para sair das planilhas e assumir o controle pessoal hoje.",
    monthlyPrice: 0,
    annualPrice: 0,
    cta: "Começar grátis",
    features: [
      "Até 3 contas bancárias e 2 cartões de crédito",
      "Lançamentos e categorias personalizadas ilimitadas",
      "Orçamentos mensais por categoria",
      "1 grupo compartilhado (até 2 membros)",
      "Dashboard de fluxo de caixa e saldo consolidado",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "Para quem quer clareza total, automação e Custo Real avançado.",
    badge: "Mais escolhido",
    featured: true,
    monthlyPrice: 28.9,
    annualPrice: 19.9,
    cta: "Testar 14 dias grátis",
    features: [
      "Contas, cartões de crédito e metas ilimitadas",
      "Relatórios completos de Custo Real e patrimônio",
      "Recorrências automáticas e projeção de faturas",
      "Tags ilimitadas + Importação e Exportação (CSV / OFX)",
      "Até 3 grupos compartilhados com acertos em 1 clique",
      "Suporte prioritário",
    ],
  },
  {
    id: "family",
    name: "Casal & Família",
    tagline: "Um espaço financeiro completo para até 5 pessoas sem atrito.",
    badge: "Melhor custo/pessoa",
    monthlyPrice: 49.9,
    annualPrice: 34.9,
    perMemberHint: "Menos de R$ 7 por pessoa no plano anual",
    cta: "Criar espaço da família",
    features: [
      "Tudo do plano Pro incluso para até 5 membros",
      "Grupos ilimitados (Casa, Viagens, Família, Projetos)",
      "Divisão proporcional à renda, percentual ou valor exato",
      "Painel de pendências, aprovações e histórico de acertos",
      "Metas conjuntas e planejamento mensal compartilhado",
      "Privacidade total: gastos individuais continuam privados",
    ],
  },
];

function formatPrice(value: number) {
  if (value === 0) return "0";
  return value.toFixed(2).replace(".", ",");
}

export function PricingSection() {
  const [billing, setBilling] = useState<BillingCycle>("annual");

  return (
    <section
      id="planos"
      className="relative overflow-hidden bg-[#090D0B] py-20 text-white sm:py-28"
    >
      {/* Ambient top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,oklch(62.4%_0.172_149_/_0.22),transparent_68%)]"
      />

      <div className="container relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            Planos transparentes · Sem letras miúdas
          </span>
          <h2 className="mt-4 font-headline text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Comece grátis. Evolua quando seu patrimônio pedir mais.
          </h2>
          <p className="mt-3 text-base text-zinc-400">
            Crie sua conta em segundos sem cadastrar cartão. Se quiser desbloquear
            o plano Pro ou Casal &amp; Família, teste grátis por 14 dias.
          </p>

          {/* Billing Cycle Toggle */}
          <div className="mt-8 inline-flex items-center rounded-full border border-white/12 bg-white/[0.04] p-1">
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={cn(
                "rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer sm:text-sm",
                billing === "monthly"
                  ? "bg-white text-zinc-950 shadow-xs"
                  : "text-zinc-300 hover:text-white"
              )}
            >
              Mensal
            </button>
            <button
              type="button"
              onClick={() => setBilling("annual")}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer sm:text-sm",
                billing === "annual"
                  ? "bg-emerald-500 text-zinc-950 shadow-xs"
                  : "text-zinc-300 hover:text-white"
              )}
            >
              Anual
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-bold",
                  billing === "annual"
                    ? "bg-zinc-950/15 text-zinc-950"
                    : "bg-emerald-500/20 text-emerald-300"
                )}
              >
                -30% OFF
              </span>
            </button>
          </div>
        </div>

        {/* 3 Pricing Tiers */}
        <div className="mt-12 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
          {PLANS.map((plan) => {
            const price =
              billing === "annual" ? plan.annualPrice : plan.monthlyPrice;
            const isFree = price === 0;

            return (
              <div
                key={plan.id}
                className={cn(
                  "relative flex flex-col justify-between rounded-2xl p-6 sm:p-7 transition-all",
                  plan.featured
                    ? "border-2 border-emerald-500/80 bg-gradient-to-b from-emerald-500/[0.12] via-zinc-900/95 to-zinc-950 shadow-[0_24px_60px_-20px_rgba(16,185,129,0.3)] lg:-translate-y-2"
                    : "border border-white/10 bg-zinc-900/65 hover:border-white/20"
                )}
              >
                {plan.badge && (
                  <div className="absolute -top-3.5 left-6">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold tracking-wide shadow-sm",
                        plan.featured
                          ? "bg-emerald-500 text-zinc-950"
                          : "border border-white/15 bg-zinc-800 text-zinc-100"
                      )}
                    >
                      {plan.id === "family" && <Users className="h-3 w-3" />}
                      {plan.badge}
                    </span>
                  </div>
                )}

                <div>
                  <h3 className="font-headline text-xl font-bold text-white">
                    {plan.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                    {plan.tagline}
                  </p>

                  {/* Price display */}
                  <div className="mt-6 border-b border-white/10 pb-6">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-sm font-medium text-zinc-400">
                        R$
                      </span>
                      <span className="font-mono text-4xl font-extrabold tracking-tight text-white tabular-nums">
                        {formatPrice(price)}
                      </span>
                      <span className="text-sm text-zinc-400">
                        {isFree ? "/para sempre" : "/mês"}
                      </span>
                    </div>
                    <p className="mt-2 min-h-[18px] text-xs text-zinc-400">
                      {isFree ? (
                        "Sem cartão de crédito. Sem prazo de expiração."
                      ) : billing === "annual" ? (
                        <>
                          Cobrado anualmente (
                          <span className="text-emerald-400 font-medium">
                            economize R${" "}
                            {formatPrice(
                              (plan.monthlyPrice - plan.annualPrice) * 12
                            )}
                            /ano
                          </span>
                          )
                        </>
                      ) : (
                        "Cobrança mensal · Cancele quando quiser"
                      )}
                    </p>
                    {plan.perMemberHint && billing === "annual" && (
                      <p className="mt-1 text-xs font-medium text-emerald-300">
                        {plan.perMemberHint}
                      </p>
                    )}
                  </div>

                  {/* Feature List */}
                  <ul className="mt-6 space-y-3">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-sm text-zinc-300"
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
                            plan.featured
                              ? "bg-emerald-500/20 text-emerald-400"
                              : "bg-white/10 text-zinc-300"
                          )}
                        >
                          <Check className="h-3 w-3" />
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Plan CTA */}
                <div className="mt-8">
                  <Button
                    asChild
                    size="lg"
                    className={cn(
                      "group w-full font-semibold",
                      plan.featured
                        ? "bg-emerald-500 text-zinc-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20"
                        : "border border-white/15 bg-white/[0.06] text-white hover:bg-white/12"
                    )}
                  >
                    <Link href="/auth?mode=register">
                      {plan.cta}
                      <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Risk Reversal Trust Bar */}
        <div className="mt-12 grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400" />
            <div>
              <p className="text-xs font-semibold text-white">
                Garantia de 14 dias sem risco
              </p>
              <p className="text-xs text-zinc-400">
                Não gostou? Devolvemos 100% sem burocracia.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Lock className="h-5 w-5 shrink-0 text-emerald-400" />
            <div>
              <p className="text-xs font-semibold text-white">
                Nunca pedimos senha bancária
              </p>
              <p className="text-xs text-zinc-400">
                Dados criptografados e protegidos conforme LGPD.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <RefreshCw className="h-5 w-5 shrink-0 text-emerald-400" />
            <div>
              <p className="text-xs font-semibold text-white">
                Cancele em 2 cliques
              </p>
              <p className="text-xs text-zinc-400">
                Sem fidelidade e com exportação total dos seus dados.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
