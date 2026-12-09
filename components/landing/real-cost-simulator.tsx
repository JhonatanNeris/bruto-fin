"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Scale,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Preset = {
  id: string;
  label: string;
  sharedPaid: number;
  mySharePct: number;
  personalExpenses: number;
};

const PRESETS: Preset[] = [
  {
    id: "couple-50",
    label: "Casal 50/50",
    sharedPaid: 3400,
    mySharePct: 50,
    personalExpenses: 1250,
  },
  {
    id: "proportional",
    label: "Proporcional 60/40",
    sharedPaid: 4200,
    mySharePct: 60,
    personalExpenses: 1400,
  },
  {
    id: "trip",
    label: "Viagem (4 amigos)",
    sharedPaid: 4800,
    mySharePct: 25,
    personalExpenses: 950,
  },
];

function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
}

export function RealCostSimulator() {
  const [activePreset, setActivePreset] = useState<string>("couple-50");
  const [sharedPaid, setSharedPaid] = useState<number>(3400);
  const [mySharePct, setMySharePct] = useState<number>(50);
  const [personalExpenses, setPersonalExpenses] = useState<number>(1250);

  const applyPreset = (preset: Preset) => {
    setActivePreset(preset.id);
    setSharedPaid(preset.sharedPaid);
    setMySharePct(preset.mySharePct);
    setPersonalExpenses(preset.personalExpenses);
  };

  const rawOutflow = sharedPaid + personalExpenses;
  const mySharedQuota = Math.round((sharedPaid * mySharePct) / 100);
  const receivableFromGroup = sharedPaid - mySharedQuota;
  const realTotalCost = mySharedQuota + personalExpenses;
  const distortionPct =
    realTotalCost > 0
      ? Math.round(((rawOutflow - realTotalCost) / realTotalCost) * 100)
      : 0;

  const personalBarPct = Math.round((personalExpenses / rawOutflow) * 100);
  const myQuotaBarPct = Math.round((mySharedQuota / rawOutflow) * 100);
  const receivableBarPct = Math.max(0, 100 - personalBarPct - myQuotaBarPct);

  return (
    <section
      id="custo-real"
      className="relative overflow-hidden bg-[#090D0B] py-20 text-white sm:py-28"
    >
      {/* Ambient emerald glow & subtle grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,oklch(62.4%_0.172_149_/_0.18),transparent_55%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:48px_48px]"
      />

      <div className="container relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Narrative — Pain vs Solution */}
          <div className="space-y-6 lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <Scale className="h-3.5 w-3.5" />
              Exclusivo do Bruto Fin
            </div>

            <h2 className="font-headline text-3xl font-bold tracking-tight text-white sm:text-4xl lg:leading-[1.12]">
              Outros apps confundem o que você pagou com o que{" "}
              <span className="text-emerald-400">realmente gastou.</span>
            </h2>

            <p className="text-base leading-relaxed text-zinc-400">
              Quando você passa o aluguel, o mercado ou uma viagem no seu cartão
              para dividir depois, apps tradicionais inflam suas despesas e
              destroem seu orçamento.
            </p>

            {/* Quick Contrast Cards */}
            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 rounded-xl border border-white/8 bg-white/[0.03] p-4">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                <div>
                  <p className="text-sm font-semibold text-zinc-100">
                    Apps comuns &amp; planilhas
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                    Somam 100% da compra no seu gasto mensal. Você perde a noção
                    do seu padrão de vida real e ainda precisa cobrar no WhatsApp.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.07] p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Custo Real do Bruto Fin
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-zinc-300">
                    Separa automaticamente sua cota real do valor a receber do
                    grupo — seu fluxo de caixa, metas e acertos ficam 100% precisos.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Interactive Simulator */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-white/12 bg-zinc-900/75 p-5 shadow-2xl backdrop-blur-xl sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                    <SlidersHorizontal className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Simulador de Custo Real
                    </p>
                    <p className="text-xs text-zinc-400">
                      Arraste os controles e veja a diferença na hora
                    </p>
                  </div>
                </div>

                {/* Preset Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer",
                        activePreset === preset.id
                          ? "bg-emerald-500 text-zinc-950"
                          : "border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/10"
                      )}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sliders */}
              <div className="mt-5 space-y-5">
                <div>
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <label htmlFor="sim-shared" className="text-zinc-300">
                      Contas compartilhadas que você pagou
                    </label>
                    <span className="font-mono font-bold text-white tabular-nums">
                      {formatBRL(sharedPaid)}
                    </span>
                  </div>
                  <input
                    id="sim-shared"
                    type="range"
                    min={500}
                    max={10000}
                    step={100}
                    value={sharedPaid}
                    onChange={(e) => {
                      setActivePreset("custom");
                      setSharedPaid(Number(e.target.value));
                    }}
                    className="mt-2.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-white/10 accent-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <label htmlFor="sim-pct" className="text-zinc-300">
                        Sua parte na divisão
                      </label>
                      <span className="font-mono font-bold text-emerald-400 tabular-nums">
                        {mySharePct}%
                      </span>
                    </div>
                    <input
                      id="sim-pct"
                      type="range"
                      min={20}
                      max={80}
                      step={5}
                      value={mySharePct}
                      onChange={(e) => {
                        setActivePreset("custom");
                        setMySharePct(Number(e.target.value));
                      }}
                      className="mt-2.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-white/10 accent-emerald-500"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <label htmlFor="sim-personal" className="text-zinc-300">
                        Seus gastos pessoais
                      </label>
                      <span className="font-mono font-bold text-white tabular-nums">
                        {formatBRL(personalExpenses)}
                      </span>
                    </div>
                    <input
                      id="sim-personal"
                      type="range"
                      min={200}
                      max={6000}
                      step={50}
                      value={personalExpenses}
                      onChange={(e) => {
                        setActivePreset("custom");
                        setPersonalExpenses(Number(e.target.value));
                      }}
                      className="mt-2.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-white/10 accent-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Result Breakdown */}
              <div className="mt-6 rounded-xl border border-white/10 bg-[#090D0B]/90 p-4 sm:p-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border border-white/8 bg-white/[0.03] p-3">
                    <p className="text-[11px] text-zinc-400">
                      Saiu da sua conta
                    </p>
                    <p className="mt-1 font-mono text-lg font-bold text-zinc-300 line-through decoration-rose-400/70 tabular-nums">
                      {formatBRL(rawOutflow)}
                    </p>
                  </div>

                  <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/[0.06] p-3">
                    <p className="text-[11px] text-emerald-300">
                      A receber do grupo
                    </p>
                    <p className="mt-1 font-mono text-lg font-bold text-emerald-400 tabular-nums">
                      +{formatBRL(receivableFromGroup)}
                    </p>
                  </div>

                  <div className="rounded-lg border border-emerald-400/50 bg-emerald-500/15 p-3 ring-1 ring-emerald-400/20">
                    <p className="text-[11px] font-medium text-emerald-200">
                      Seu Custo Real
                    </p>
                    <p className="mt-1 font-mono text-xl font-extrabold text-white tabular-nums">
                      {formatBRL(realTotalCost)}
                    </p>
                  </div>
                </div>

                {/* Stacked Composition Bar */}
                <div className="mt-4">
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      style={{ width: `${personalBarPct}%` }}
                      className="bg-zinc-200 transition-all duration-300"
                      title="Gastos pessoais"
                    />
                    <div
                      style={{ width: `${myQuotaBarPct}%` }}
                      className="bg-emerald-500 transition-all duration-300"
                      title="Sua cota nas compartilhadas"
                    />
                    <div
                      style={{ width: `${receivableBarPct}%` }}
                      className="bg-emerald-500/25 transition-all duration-300"
                      title="A receber do grupo"
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-zinc-200" />
                        Pessoal ({formatBRL(personalExpenses)})
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        Sua cota ({formatBRL(mySharedQuota)})
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-emerald-500/35" />
                        Reembolsável ({formatBRL(receivableFromGroup)})
                      </span>
                    </div>
                  </div>
                </div>

                {/* Aha-moment Insight + CTA */}
                <div className="mt-4 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center">
                  <p className="flex items-center gap-2 text-xs text-zinc-300">
                    <Sparkles className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>
                      Sem o Bruto Fin, seu gasto pareceria{" "}
                      <strong className="text-white">
                        {distortionPct}% maior
                      </strong>{" "}
                      do que realmente é.
                    </span>
                  </p>
                  <Button
                    asChild
                    size="sm"
                    className="shrink-0 bg-emerald-500 font-semibold text-zinc-950 hover:bg-emerald-400"
                  >
                    <Link href="/auth?mode=register">
                      Usar no meu mês
                      <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
