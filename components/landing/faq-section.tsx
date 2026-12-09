"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    q: "O plano gratuito expira ou exige cartão de crédito?",
    a: "Não. O plano Gratuito é para sempre e não pede cartão de crédito no cadastro. Você pode gerenciar até 3 contas, 2 cartões, lançamentos ilimitados e 1 grupo compartilhado com até 2 pessoas sem pagar nada.",
  },
  {
    q: "Como funciona o cálculo de Custo Real nas despesas compartilhadas?",
    a: "Quando você lança uma despesa no grupo (por exemplo, R$ 1.000 de mercado dividido 50/50), o Bruto Fin contabiliza R$ 500 como o seu Custo Real do mês e R$ 500 em 'A receber do grupo'. Assim seus relatórios refletem seu gasto verdadeiro e não um valor inflado.",
  },
  {
    q: "Quem eu convidar para um grupo vê meus gastos pessoais?",
    a: "Nunca. Sua privacidade é total: membros do grupo enxergam apenas as despesas, metas e saldos pertencentes àquele grupo específico. Suas contas pessoais, salários e gastos individuais permanecem visíveis somente para você.",
  },
  {
    q: "No plano Casal & Família, cada pessoa precisa assinar separadamente?",
    a: "Não! Uma única assinatura do plano Casal & Família libera todos os recursos Pro para até 5 contas individuais diferentes — perfeito para casal, familiares ou quem divide casa.",
  },
  {
    q: "O Bruto Fin pede a senha do meu banco?",
    a: "Jamais. Você tem controle total sobre o que lança e importa via arquivos CSV/OFX, sem precisar expor credenciais bancárias. Todos os seus dados trafegam criptografados em conformidade com a LGPD.",
  },
  {
    q: "Se eu cancelar, consigo levar meu histórico financeiro comigo?",
    a: "Sim. Seus dados são sempre seus. Você pode exportar transações e relatórios a qualquer momento em formatos abertos, e mesmo voltando para o plano Gratuito seu histórico continua acessível.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-white py-20 sm:py-28">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Sticky Header */}
          <div className="lg:col-span-4">
            <span className="inline-flex items-center rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-semibold text-zinc-700">
              Dúvidas frequentes
            </span>
            <h2 className="mt-4 font-headline text-3xl font-bold tracking-tight text-zinc-950">
              Tudo esclarecido antes de começar.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600">
              Sem pegadinhas, sem taxas ocultas. Ainda tem alguma dúvida sobre
              como organizar suas contas ou dividir com alguém?
            </p>
            <div className="mt-6">
              <Button
                asChild
                variant="outline"
                className="group border-zinc-300 text-zinc-900 hover:bg-zinc-50"
              >
                <Link href="/auth?mode=register">
                  Criar conta e testar agora
                  <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Right Accordion */}
          <div className="divide-y divide-zinc-200 border-y border-zinc-200 lg:col-span-8">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              const panelId = `faq-panel-${idx}`;
              const triggerId = `faq-trigger-${idx}`;
              return (
                <div key={item.q} className="py-1">
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:text-emerald-700 cursor-pointer"
                  >
                    <span className="font-headline text-base font-semibold text-zinc-950">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-5 w-5 shrink-0 text-zinc-500 transition-transform duration-200",
                        isOpen && "rotate-180 text-emerald-600"
                      )}
                    />
                  </button>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className={cn(
                      "grid transition-all duration-200 ease-out",
                      isOpen
                        ? "grid-rows-[1fr] pb-4 opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="pr-8 text-sm leading-relaxed text-zinc-600">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
