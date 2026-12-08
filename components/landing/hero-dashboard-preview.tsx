"use client";

import { useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  CreditCard,
  Scale,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";

type TabId = "overview" | "groups" | "goals";

const CASHFLOW_MONTHS = [
  { month: "Jul", income: 8800, rawExpense: 6200, realCost: 4350 },
  { month: "Ago", income: 9100, rawExpense: 5900, realCost: 4120 },
  { month: "Set", income: 9000, rawExpense: 6450, realCost: 4480 },
  { month: "Out", income: 9350, rawExpense: 5600, realCost: 3920 },
  { month: "Nov", income: 9200, rawExpense: 5850, realCost: 4050 },
  { month: "Dez", income: 9400, rawExpense: 5180, realCost: 3640 },
];

const RECENT_ITEMS = [
  {
    title: "Aluguel Apartamento",
    meta: "Grupo Casa · Dividido 50/50",
    amount: "-R$ 1.400,00",
    raw: "Total R$ 2.800",
    type: "shared" as const,
  },
  {
    title: "Salário Mensal",
    meta: "Conta Nubank · Recorrente",
    amount: "+R$ 7.800,00",
    raw: "Confirmado",
    type: "income" as const,
  },
  {
    title: "Supermercado Hortifruti",
    meta: "Grupo Casa · Sua cota 50%",
    amount: "-R$ 342,50",
    raw: "Total R$ 685",
    type: "shared" as const,
  },
];

const MAX_BAR = 10000;

function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
}

export function HeroDashboardPreview() {
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [hoveredIndex, setHoveredIndex] = useState<number>(5);
  const [settled, setSettled] = useState(false);

  const activeMonth = CASHFLOW_MONTHS[hoveredIndex];

  return (
    <div className="relative mx-auto w-full max-w-5xl">
      {/* Subtle emerald aura behind app window */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-6 -top-8 bottom-6 rounded-[2.5rem] bg-[radial-gradient(ellipse_at_top,oklch(62.4%_0.172_149_/_0.18),transparent_68%)] blur-2xl"
      />

      {/* Main Window Shell */}
      <div className="relative overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-[0_24px_80px_-24px_rgba(9,13,11,0.22)] ring-1 ring-black/[0.03]">
        {/* Browser / App Top Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 bg-zinc-50/90 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
            <span className="ml-2 hidden rounded-md border border-zinc-200/80 bg-white px-2.5 py-0.5 font-mono text-[11px] text-zinc-500 sm:inline-block">
              app.brutofin.com.br/dashboard
            </span>
          </div>

          {/* Interactive View Switcher */}
          <div
            role="tablist"
            aria-label="Visualizações do Bruto Fin"
            className="inline-flex items-center rounded-lg border border-zinc-200/80 bg-white p-0.5 shadow-2xs"
          >
            {(
              [
                { id: "overview", label: "Visão Geral", icon: Wallet },
                { id: "groups", label: "Casal & Grupos", icon: Users },
                { id: "goals", label: "Metas & Cartões", icon: Target },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all cursor-pointer",
                    isActive
                      ? "bg-zinc-950 text-white shadow-xs"
                      : "text-zinc-600 hover:text-zinc-950"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 md:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Custo Real ativo
          </div>
        </div>

        {/* Window Body */}
        <div className="p-4 sm:p-6">
          {activeTab === "overview" && (
            <div className="space-y-5">
              {/* 4 KPI Cards */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3.5 text-left">
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span>Saldo Consolidado</span>
                    <Wallet className="h-3.5 w-3.5 text-zinc-400" />
                  </div>
                  <p className="mt-2 font-mono text-lg font-bold tracking-tight text-zinc-950 tabular-nums sm:text-xl">
                    R$ 14.820
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                    <ArrowUpRight className="h-3 w-3" />
                    +12,4% este mês
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3.5 text-left">
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span>Receitas</span>
                    <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                  </div>
                  <p className="mt-2 font-mono text-lg font-bold tracking-tight text-zinc-950 tabular-nums sm:text-xl">
                    R$ 9.400
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-500">
                    2 fontes recorrentes
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3.5 text-left">
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span>Saídas Brutas</span>
                    <TrendingDown className="h-3.5 w-3.5 text-rose-500" />
                  </div>
                  <p className="mt-2 font-mono text-lg font-bold tracking-tight text-zinc-950 tabular-nums sm:text-xl">
                    R$ 5.180
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-zinc-500">
                    <ArrowDownRight className="h-3 w-3 text-rose-500" />
                    R$ 1.540 a receber
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/[0.06] p-3.5 text-left ring-1 ring-emerald-500/15">
                  <div className="flex items-center justify-between text-xs font-medium text-emerald-800">
                    <span>Custo Real (mês)</span>
                    <Scale className="h-3.5 w-3.5 text-emerald-600" />
                  </div>
                  <p className="mt-2 font-mono text-lg font-bold tracking-tight text-emerald-950 tabular-nums sm:text-xl">
                    R$ 3.640
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-emerald-700">
                    Sua cota real nas despesas
                  </p>
                </div>
              </div>

              {/* Lower Grid: Cashflow Chart + Shared Overview & Recent */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                {/* Interactive Bar Chart */}
                <div className="rounded-xl border border-zinc-200/80 bg-white p-4 text-left lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-zinc-950">
                        Receitas vs. Custo Real
                      </p>
                      <p className="text-xs text-zinc-500">
                        Passe o mouse nos meses para comparar sua sobra líquida
                      </p>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-zinc-500">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-xs bg-emerald-500" />
                        Receita
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-xs bg-zinc-900" />
                        Custo Real
                      </span>
                    </div>
                  </div>

                  {/* Active Month Readout */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-100 bg-zinc-50/80 px-3 py-2 text-xs">
                    <span className="font-semibold text-zinc-800">
                      {activeMonth.month}/2026
                    </span>
                    <div className="flex items-center gap-4 font-mono tabular-nums">
                      <span className="text-emerald-700">
                        +{formatBRL(activeMonth.income)}
                      </span>
                      <span className="text-zinc-900">
                        -{formatBRL(activeMonth.realCost)}
                      </span>
                      <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 font-semibold text-emerald-800">
                        Sobra {formatBRL(activeMonth.income - activeMonth.realCost)}
                      </span>
                    </div>
                  </div>

                  {/* Bars */}
                  <div className="mt-4 grid h-40 grid-cols-6 items-end gap-2 sm:gap-3">
                    {CASHFLOW_MONTHS.map((item, idx) => {
                      const incomePct = Math.round((item.income / MAX_BAR) * 100);
                      const realPct = Math.round((item.realCost / MAX_BAR) * 100);
                      const isHovered = idx === hoveredIndex;
                      return (
                        <button
                          key={item.month}
                          type="button"
                          onMouseEnter={() => setHoveredIndex(idx)}
                          onFocus={() => setHoveredIndex(idx)}
                          onClick={() => setHoveredIndex(idx)}
                          className={cn(
                            "group flex h-full flex-col items-center justify-end gap-2 rounded-lg px-1 pt-2 pb-1 transition-colors cursor-pointer",
                            isHovered ? "bg-zinc-100/90" : "hover:bg-zinc-50"
                          )}
                        >
                          <div className="flex h-28 w-full items-end justify-center gap-1.5">
                            <div
                              style={{ height: `${incomePct}%` }}
                              className={cn(
                                "w-3 rounded-t-md transition-all duration-300 sm:w-4",
                                isHovered
                                  ? "bg-emerald-500 shadow-xs"
                                  : "bg-emerald-500/70"
                              )}
                            />
                            <div
                              style={{ height: `${realPct}%` }}
                              className={cn(
                                "w-3 rounded-t-md transition-all duration-300 sm:w-4",
                                isHovered ? "bg-zinc-950" : "bg-zinc-800/65"
                              )}
                            />
                          </div>
                          <span
                            className={cn(
                              "text-[11px] font-medium",
                              isHovered ? "text-zinc-950 font-semibold" : "text-zinc-500"
                            )}
                          >
                            {item.month}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right Column: Shared Group + Recent */}
                <div className="flex flex-col gap-3 text-left lg:col-span-5">
                  <div className="rounded-xl border border-zinc-200/80 bg-zinc-950 p-3.5 text-white">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                        <Users className="h-3.5 w-3.5 text-emerald-400" />
                        Contas Compartilhadas
                      </span>
                      <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                        Grupo Casa
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2.5">
                      <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2.5">
                        <p className="text-[11px] text-zinc-400">A receber</p>
                        <p className="mt-0.5 font-mono text-sm font-bold text-emerald-400 tabular-nums">
                          +R$ 1.540,00
                        </p>
                      </div>
                      <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2.5">
                        <p className="text-[11px] text-zinc-400">Sua cota mês</p>
                        <p className="mt-0.5 font-mono text-sm font-bold text-white tabular-nums">
                          R$ 1.742,50
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 rounded-xl border border-zinc-200/80 bg-white p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Últimos lançamentos
                    </p>
                    <div className="mt-2.5 divide-y divide-zinc-100">
                      {RECENT_ITEMS.map((tx) => (
                        <div
                          key={tx.title}
                          className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-zinc-900">
                              {tx.title}
                            </p>
                            <p className="truncate text-[11px] text-zinc-500">
                              {tx.meta}
                            </p>
                          </div>
                          <div className="shrink-0 text-right font-mono tabular-nums">
                            <p
                              className={cn(
                                "text-xs font-bold",
                                tx.type === "income"
                                  ? "text-emerald-600"
                                  : "text-zinc-900"
                              )}
                            >
                              {tx.amount}
                            </p>
                            <p className="text-[10px] text-zinc-400">{tx.raw}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "groups" && (
            <div className="grid grid-cols-1 gap-4 text-left lg:grid-cols-12">
              <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 lg:col-span-7">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-zinc-950">
                      Grupo Casa · Dezembro 2026
                    </p>
                    <p className="text-xs text-zinc-500">
                      Divisão automática proporcional · 2 membros ativos
                    </p>
                  </div>
                  <div className="flex -space-x-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-zinc-900 text-[11px] font-bold text-white">
                      VC
                    </span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-emerald-600 text-[11px] font-bold text-white">
                      AC
                    </span>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5">
                  {[
                    {
                      name: "Aluguel + Condomínio",
                      paidBy: "Você pagou R$ 2.800",
                      split: "50% / 50%",
                      yourShare: "R$ 1.400",
                    },
                    {
                      name: "Mercado & Hortifruti",
                      paidBy: "Você pagou R$ 685",
                      split: "50% / 50%",
                      yourShare: "R$ 342,50",
                    },
                    {
                      name: "Energia + Fibra 500Mb",
                      paidBy: "Ana Clara pagou R$ 410",
                      split: "50% / 50%",
                      yourShare: "R$ 205",
                    },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-200/80 bg-white px-3.5 py-2.5"
                    >
                      <div>
                        <p className="text-xs font-semibold text-zinc-900">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-zinc-500">{item.paidBy}</p>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600">
                          {item.split}
                        </span>
                        <span className="font-mono text-xs font-bold text-zinc-950 tabular-nums">
                          Cota {item.yourShare}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-5 text-white lg:col-span-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                    <Sparkles className="h-3 w-3" />
                    Acerto simplificado
                  </span>
                  <h4 className="mt-3 text-base font-semibold">
                    {settled
                      ? "Tudo quitado neste mês!"
                      : "Ana Clara deve R$ 1.537,50 a você"}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {settled
                      ? "O saldo do grupo foi zerado e seu Custo Real permanece exato em R$ 1.947,50 sem distorcer seus relatórios."
                      : "O Bruto Fin compensou automaticamente o que cada um pagou. Basta 1 transferência para zerar o mês."}
                  </p>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs">
                    <span className="text-zinc-400">Status do acerto</span>
                    <span
                      className={cn(
                        "font-semibold",
                        settled ? "text-emerald-400" : "text-amber-300"
                      )}
                    >
                      {settled ? "Liquidado ✓" : "1 pendência aberta"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSettled((prev) => !prev)}
                    className={cn(
                      "flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer",
                      settled
                        ? "border border-white/15 bg-white/10 text-white hover:bg-white/15"
                        : "bg-emerald-500 text-zinc-950 hover:bg-emerald-400"
                    )}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {settled
                      ? "Reabrir simulação de acerto"
                      : "Simular liquidação em 1 clique"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "goals" && (
            <div className="grid grid-cols-1 gap-4 text-left lg:grid-cols-2">
              {/* Credit Cards */}
              <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-zinc-950">
                    Cartões &amp; Faturas
                  </p>
                  <CreditCard className="h-4 w-4 text-zinc-400" />
                </div>
                <div className="mt-3.5 space-y-3">
                  {[
                    {
                      bank: "Cartão Principal Black",
                      due: "Vence dia 10",
                      used: 2140,
                      limit: 8000,
                      pct: 27,
                    },
                    {
                      bank: "Cartão Casa Compartilhado",
                      due: "Vence dia 15",
                      used: 3485,
                      limit: 6000,
                      pct: 58,
                    },
                  ].map((card) => (
                    <div
                      key={card.bank}
                      className="rounded-lg border border-zinc-200/80 bg-white p-3"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-zinc-900">
                          {card.bank}
                        </span>
                        <span className="text-zinc-500">{card.due}</span>
                      </div>
                      <div className="mt-2 flex items-baseline justify-between font-mono tabular-nums">
                        <span className="text-sm font-bold text-zinc-950">
                          {formatBRL(card.used)}
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          de {formatBRL(card.limit)}
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                        <div
                          style={{ width: `${card.pct}%` }}
                          className="h-full rounded-full bg-emerald-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial Goals */}
              <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-zinc-950">
                    Metas em Andamento
                  </p>
                  <Target className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="mt-3.5 space-y-3">
                  {[
                    {
                      title: "Reserva de Emergência",
                      current: "R$ 25.200",
                      target: "R$ 30.000",
                      pct: 84,
                      eta: "Previsão: Mar/2027",
                    },
                    {
                      title: "Viagem a Dois · Europa",
                      current: "R$ 8.700",
                      target: "R$ 15.000",
                      pct: 58,
                      eta: "Meta compartilhada",
                    },
                  ].map((goal) => (
                    <div
                      key={goal.title}
                      className="rounded-lg border border-zinc-200/80 bg-white p-3"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-zinc-900">
                          {goal.title}
                        </span>
                        <span className="font-mono font-bold text-emerald-600">
                          {goal.pct}%
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                        <div
                          style={{ width: `${goal.pct}%` }}
                          className="h-full rounded-full bg-zinc-950"
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-500">
                        <span className="font-mono tabular-nums">
                          {goal.current} / {goal.target}
                        </span>
                        <span>{goal.eta}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Subtle Floating Micro-Proof Toast (Desktop only) */}
      <div className="pointer-events-none hidden lg:flex items-center gap-2.5 rounded-xl border border-zinc-200/90 bg-white/95 px-3.5 py-2.5 shadow-lg backdrop-blur-md absolute -bottom-5 right-6 animate-float-slow">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
          <CheckCircle2 className="h-4 w-4" />
        </span>
        <div className="text-left">
          <p className="text-xs font-semibold text-zinc-950">
            Custo Real recalculado
          </p>
          <p className="text-[11px] text-zinc-500">
            Você economizou <span className="font-semibold text-emerald-600">29,7%</span> de distorção no orçamento
          </p>
        </div>
      </div>
    </div>
  );
}
