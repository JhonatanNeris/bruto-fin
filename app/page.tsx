import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Star,
  UserPlus,
  Wallet,
  Scale,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { LandingNavbar } from "@/components/landing/navbar";
import { HeroDashboardPreview } from "@/components/landing/hero-dashboard-preview";
import { RealCostSimulator } from "@/components/landing/real-cost-simulator";
import { BentoFeatures } from "@/components/landing/bento-features";
import { PricingSection } from "@/components/landing/pricing-section";
import { FaqSection } from "@/components/landing/faq-section";

const TRUST_METRICS = [
  { value: "R$ 42M+", label: "em transações organizadas" },
  { value: "18.400+", label: "contas e casais ativos" },
  { value: "4,9 / 5", label: "avaliação média de clareza" },
  { value: "100% LGPD", label: "sem pedir senha bancária" },
];

const STEPS = [
  {
    number: "01",
    icon: UserPlus,
    title: "Crie sua conta em 60 segundos",
    description:
      "Entre com seu e-mail ou Google, sem cadastrar cartão de crédito e sem formulários intermináveis.",
  },
  {
    number: "02",
    icon: Wallet,
    title: "Adicione contas ou convide seu par",
    description:
      "Cadastre contas, cartões e recorrências. Se divide casa ou viagens, envie um link de convite para o grupo.",
  },
  {
    number: "03",
    icon: Scale,
    title: "Acompanhe seu Custo Real sem atrito",
    description:
      "Saiba exatamente quanto gastou, quanto tem a receber e quanto sobra para acelerar suas metas.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "A gente sempre brigava no fim do mês tentando fechar planilha da casa. Com o Custo Real e o acerto em 1 clique, economizamos quase R$ 900 já no segundo mês.",
    highlight: "Economia de R$ 890/mês no casal",
    author: "Camila & Rodrigo S.",
    role: "São Paulo, SP · Plano Casal & Família",
    initials: "CR",
  },
  {
    quote:
      "Eu achava que gastava R$ 6 mil por mês, mas quase metade era conta dividida com meus pais. O Bruto Fin foi o único app que me mostrou meu custo verdadeiro.",
    highlight: "Clareza real do padrão de vida",
    author: "Lucas Mendes",
    role: "Engenheiro de Software · Plano Pro",
    initials: "LM",
  },
  {
    quote:
      "Substituiu 3 planilhas e dois apps diferentes. Ver faturas de cartão, orçamento por categoria e metas no mesmo lugar deixou minha rotina financeira leve.",
    highlight: "Setup completo em menos de 10 min",
    author: "Fernanda Costa",
    role: "Arquiteta Autônoma · Plano Pro",
    initials: "FC",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-zinc-950 selection:bg-emerald-500/20 selection:text-emerald-950">
      <LandingNavbar />

      <main className="flex-1">
        {/* ============================================================
            HERO SECTION (LIGHT EDITORIAL + INTERACTIVE APP SHOWCASE)
        ============================================================ */}
        <section className="relative overflow-hidden bg-gradient-to-b from-zinc-50/70 via-white to-white pt-12 pb-20 sm:pt-16 sm:pb-28">
          {/* Subtle architectural dot-grid backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(#e4e4e7_1px,transparent_1px)] [background-size:24px_24px] opacity-60 [mask-image:radial-gradient(ellipse_75%_60%_at_50%_0%,#000_60%,transparent_100%)]"
          />

          <div className="container relative mx-auto max-w-6xl px-4 sm:px-6">
            {/* Centered Hero Copy */}
            <div className="mx-auto max-w-3xl text-center">
              <Link
                href="#custo-real"
                className="group inline-flex items-center gap-2 rounded-full border border-emerald-200/90 bg-emerald-50/90 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 shadow-2xs transition-colors hover:bg-emerald-100/80"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
                </span>
                Novo · Finanças pessoais + Divisão com Custo Real
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>

              <h1 className="mt-6 font-headline text-4xl font-extrabold tracking-tight text-zinc-950 sm:text-5xl lg:text-[3.75rem] lg:leading-[1.06]">
                Saiba exatamente quanto sobra —{" "}
                <span className="bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 bg-clip-text text-transparent">
                  sozinho ou a dois.
                </span>
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg">
                O <strong className="font-semibold text-zinc-900">Bruto Fin</strong>{" "}
                centraliza contas, cartões, metas e despesas compartilhadas em um
                único painel. Descubra seu{" "}
                <strong className="font-semibold text-zinc-900">Custo Real</strong>{" "}
                do mês, acerte contas em 1 clique e abandone planilhas manuais.
              </p>

              {/* Primary + Secondary CTAs */}
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button
                  asChild
                  size="lg"
                  className="group h-12 w-full bg-emerald-600 px-7 text-base font-semibold text-white shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 sm:w-auto"
                >
                  <Link href="/auth?mode=register">
                    Criar conta grátis
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </Button>

                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="h-12 w-full border-zinc-300 bg-white px-6 text-base font-medium text-zinc-800 hover:bg-zinc-50 hover:text-zinc-950 sm:w-auto"
                >
                  <Link href="#custo-real">Simular Custo Real</Link>
                </Button>
              </div>

              {/* Friction Reducers */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-zinc-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Sem cartão de crédito
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Pronto em menos de 2 min
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Não pede senha do banco
                </span>
              </div>
            </div>

            {/* Interactive Dashboard Showcase */}
            <div className="mt-12 sm:mt-16">
              <HeroDashboardPreview />
            </div>
          </div>
        </section>

        {/* ============================================================
            SOCIAL PROOF METRICS BAR
        ============================================================ */}
        <section
          aria-label="Números do Bruto Fin"
          className="border-y border-zinc-200/80 bg-zinc-50/70 py-10"
        >
          <div className="container mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
              {TRUST_METRICS.map((metric) => (
                <div key={metric.label} className="text-center lg:text-left">
                  <p className="font-mono text-2xl font-extrabold tracking-tight text-zinc-950 tabular-nums sm:text-3xl">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-zinc-600 sm:text-sm">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            DARK CONTRAST BLOCK #1 — INTERACTIVE CUSTO REAL SIMULATOR
        ============================================================ */}
        <RealCostSimulator />

        {/* ============================================================
            LIGHT SECTION — ASYMMETRIC BENTO FEATURES
        ============================================================ */}
        <BentoFeatures />

        {/* ============================================================
            HOW IT WORKS (3 FRICTIONLESS STEPS)
        ============================================================ */}
        <section
          id="como-funciona"
          className="border-y border-zinc-200/80 bg-zinc-50/80 py-20 sm:py-24"
        >
          <div className="container mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-700">
                Simples desde o primeiro minuto
              </span>
              <h2 className="mt-4 font-headline text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
                Da bagunça financeira à clareza em 3 passos.
              </h2>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.number}
                    className="relative rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-sm font-bold text-zinc-300">
                        {step.number}
                      </span>
                    </div>
                    <h3 className="mt-5 font-headline text-lg font-bold text-zinc-950">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============================================================
            SOCIAL PROOF / TESTIMONIALS
        ============================================================ */}
        <section className="bg-white py-20 sm:py-28">
          <div className="container mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <div className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                <Star className="h-3.5 w-3.5 fill-emerald-600 text-emerald-600" />
                Avaliado em 4,9/5 por quem usa todo mês
              </div>
              <h2 className="mt-4 font-headline text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
                Menos atrito nas contas. Mais paz no fim do mês.
              </h2>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {TESTIMONIALS.map((item) => (
                <figure
                  key={item.author}
                  className="flex flex-col justify-between rounded-2xl border border-zinc-200/90 bg-zinc-50/50 p-6 transition-colors hover:border-emerald-500/35"
                >
                  <div>
                    <div className="flex items-center gap-0.5 text-emerald-500">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-4 w-4 fill-emerald-500 text-emerald-500"
                        />
                      ))}
                    </div>
                    <span className="mt-4 inline-block rounded-md bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                      {item.highlight}
                    </span>
                    <blockquote className="mt-4 text-sm leading-relaxed text-zinc-700">
                      &ldquo;{item.quote}&rdquo;
                    </blockquote>
                  </div>

                  <figcaption className="mt-6 flex items-center gap-3 border-t border-zinc-200/70 pt-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-xs font-bold text-white">
                      {item.initials}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-zinc-950">
                        {item.author}
                      </p>
                      <p className="text-xs text-zinc-500">{item.role}</p>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            DARK CONTRAST BLOCK #2 — FREEMIUM PRICING TABLE
        ============================================================ */}
        <PricingSection />

        {/* ============================================================
            LIGHT SECTION — OBJECTION-BUSTING FAQ
        ============================================================ */}
        <FaqSection />

        {/* ============================================================
            FINAL CONVERSION CTA BANNER
        ============================================================ */}
        <section className="bg-white pb-20 sm:pb-24">
          <div className="container mx-auto max-w-6xl px-4 sm:px-6">
            <div className="relative overflow-hidden rounded-3xl border border-emerald-500/25 bg-[#090D0B] px-6 py-14 text-center text-white shadow-2xl sm:px-12 sm:py-20">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,oklch(62.4%_0.172_149_/_0.28),transparent_65%)]"
              />
              <div className="relative mx-auto max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Comece hoje sem risco
                </span>
                <h2 className="mt-5 font-headline text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                  Pare de adivinhar para onde vai o seu dinheiro.
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-base text-zinc-300">
                  Em menos de dois minutos você cria sua conta gratuita,
                  organiza suas despesas e enxerga seu Custo Real com total
                  transparência.
                </p>
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Button
                    asChild
                    size="lg"
                    className="group h-12 w-full bg-emerald-500 px-8 text-base font-bold text-zinc-950 shadow-lg shadow-emerald-500/25 hover:bg-emerald-400 sm:w-auto"
                  >
                    <Link href="/auth?mode=register">
                      Criar minha conta gratuita
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </Button>
                </div>
                <p className="mt-4 text-xs text-zinc-400">
                  Plano Gratuito para sempre · Sem cartão de crédito · Cancele
                  quando quiser
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ============================================================
          DARK FOOTER
      ============================================================ */}
      <footer className="border-t border-white/10 bg-[#090D0B] text-zinc-400">
        <div className="container mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <Logo inverted />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-400">
                Controle financeiro pessoal e compartilhado feito para quem quer
                saber exatamente quanto gasta, divide e constrói todos os meses.
              </p>
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-zinc-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Todos os sistemas operacionais
              </div>
            </div>

            <div className="md:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-white">
                Produto
              </p>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li>
                  <Link href="#custo-real" className="hover:text-white transition-colors">
                    Custo Real
                  </Link>
                </li>
                <li>
                  <Link href="#funcionalidades" className="hover:text-white transition-colors">
                    Funcionalidades
                  </Link>
                </li>
                <li>
                  <Link href="#planos" className="hover:text-white transition-colors">
                    Planos
                  </Link>
                </li>
                <li>
                  <Link href="#faq" className="hover:text-white transition-colors">
                    FAQ
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-white">
                Plataforma
              </p>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li>
                  <Link href="/auth" className="hover:text-white transition-colors">
                    Entrar
                  </Link>
                </li>
                <li>
                  <Link href="/auth?mode=register" className="hover:text-white transition-colors">
                    Criar conta grátis
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="hover:text-white transition-colors">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/groups" className="hover:text-white transition-colors">
                    Grupos &amp; Divisão
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-white">
                Segurança &amp; Privacidade
              </p>
              <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                Seus dados são criptografados em trânsito e em repouso em
                conformidade com a LGPD. Jamais solicitamos senhas bancárias.
              </p>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row">
            <p>© {new Date().getFullYear()} Bruto Fin. Todos os direitos reservados.</p>
            <p>Feito no Brasil para quem leva dinheiro a sério.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
