import {
  BellRing,
  CreditCard,
  Download,
  Link2,
  PieChart,
  Repeat,
  Tag,
  Target,
  Users,
  Wallet,
} from "lucide-react";

export function BentoFeatures() {
  return (
    <section
      id="funcionalidades"
      className="relative bg-white py-20 sm:py-28"
    >
      <div className="container mx-auto max-w-6xl px-4 sm:px-6">
        {/* Section Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            Tudo em um só ecossistema
          </span>
          <h2 className="mt-4 font-headline text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
            Construído para quem quer controle de verdade — sem virar contador.
          </h2>
          <p className="mt-3 text-base text-zinc-600">
            Cada módulo do Bruto Fin conversa entre si para eliminar retrabalho
            e transformar números soltos em decisões tranquilas.
          </p>
        </div>

        {/* Asymmetric 6-Col Bento Grid */}
        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-6">
          {/* Card 1: Contas & Cartões (4 cols) */}
          <div className="group relative overflow-hidden rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-6 transition-all hover:border-emerald-500/40 hover:shadow-lg hover:shadow-emerald-500/[0.04] md:col-span-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
              <Wallet className="h-4 w-4" />
              Contas &amp; Cartões
            </div>
            <h3 className="mt-2 font-headline text-xl font-bold text-zinc-950">
              Todas as contas, carteiras e faturas em uma única linha do tempo
            </h3>
            <p className="mt-1.5 max-w-xl text-sm text-zinc-600">
              Acompanhe saldos bancários, limites comprometidos e datas de
              fechamento sem abrir cinco aplicativos diferentes.
            </p>

            {/* Mini UI Preview */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                {
                  name: "Conta Corrente",
                  bank: "Nubank",
                  value: "R$ 8.420,00",
                  tag: "Disponível",
                },
                {
                  name: "Reserva Liquidez",
                  bank: "Itaú",
                  value: "R$ 6.400,50",
                  tag: "CDI 100%",
                },
                {
                  name: "Fatura Aberta",
                  bank: "Cartão Black",
                  value: "R$ 2.140,00",
                  tag: "27% do limite",
                  highlight: true,
                },
              ].map((acc) => (
                <div
                  key={acc.name}
                  className="rounded-xl border border-zinc-200/80 bg-white p-3.5 shadow-2xs transition-transform duration-300 group-hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between text-[11px] text-zinc-500">
                    <span>{acc.bank}</span>
                    {acc.highlight && (
                      <CreditCard className="h-3.5 w-3.5 text-emerald-600" />
                    )}
                  </div>
                  <p className="mt-2 font-mono text-base font-bold text-zinc-950 tabular-nums">
                    {acc.value}
                  </p>
                  <span className="mt-1.5 inline-block rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600">
                    {acc.tag}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Card 2: Grupos & Convite (2 cols) */}
          <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-900 bg-[#0B110E] p-6 text-white md:col-span-2">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                <Users className="h-4 w-4" />
                Grupos &amp; Convites
              </div>
              <h3 className="mt-2 font-headline text-xl font-bold">
                Convide em 1 link. Acerte em 1 clique.
              </h3>
              <p className="mt-1.5 text-sm text-zinc-400">
                Ideal para casais, famílias, repúblicas ou viagens. Zero planilhas
                quebradas.
              </p>
            </div>

            <div className="mt-6 space-y-2.5">
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2.5 text-xs">
                <span className="inline-flex items-center gap-2 truncate text-zinc-300">
                  <Link2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  brutofin.app/invite/casa-26
                </span>
                <span className="shrink-0 rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  Ativo
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs">
                <span className="text-zinc-200">Divisão justa</span>
                <span className="font-mono font-semibold text-emerald-300">
                  Igual · % · Valor exato
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Orçamentos Inteligentes (2 cols) */}
          <div className="group rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-6 transition-all hover:border-emerald-500/40 md:col-span-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
              <BellRing className="h-4 w-4" />
              Orçamentos
            </div>
            <h3 className="mt-2 font-headline text-lg font-bold text-zinc-950">
              Limites por categoria com aviso visual
            </h3>
            <p className="mt-1 text-sm text-zinc-600">
              Veja onde o mês está apertando antes da fatura fechar.
            </p>

            <div className="mt-5 space-y-3 rounded-xl border border-zinc-200/80 bg-white p-3.5">
              {[
                { cat: "Alimentação", pct: 74, color: "bg-emerald-500" },
                { cat: "Delivery & Lazer", pct: 92, color: "bg-amber-500" },
                { cat: "Transporte", pct: 41, color: "bg-zinc-900" },
              ].map((b) => (
                <div key={b.cat}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-zinc-800">{b.cat}</span>
                    <span className="font-mono text-[11px] font-semibold text-zinc-600">
                      {b.pct}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div
                      style={{ width: `${b.pct}%` }}
                      className={`h-full rounded-full ${b.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Card 4: Recorrências Automáticas (2 cols) */}
          <div className="group rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-6 transition-all hover:border-emerald-500/40 md:col-span-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
              <Repeat className="h-4 w-4" />
              Recorrências
            </div>
            <h3 className="mt-2 font-headline text-lg font-bold text-zinc-950">
              Contas fixas no piloto automático
            </h3>
            <p className="mt-1 text-sm text-zinc-600">
              Cadastre uma vez e projete seus próximos meses com precisão.
            </p>

            <div className="mt-5 space-y-2">
              {[
                { name: "Salário", day: "Todo dia 05", value: "+R$ 7.800", pos: true },
                { name: "Aluguel (50%)", day: "Todo dia 10", value: "-R$ 1.400", pos: false },
                { name: "Academia & Apps", day: "Todo dia 18", value: "-R$ 189", pos: false },
              ].map((rec) => (
                <div
                  key={rec.name}
                  className="flex items-center justify-between rounded-lg border border-zinc-200/80 bg-white px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-zinc-900">{rec.name}</p>
                    <p className="text-[11px] text-zinc-500">{rec.day}</p>
                  </div>
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      rec.pos ? "text-emerald-600" : "text-zinc-900"
                    }`}
                  >
                    {rec.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Card 5: Categorias, Tags & Exportação (2 cols) */}
          <div className="group flex flex-col justify-between rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-6 transition-all hover:border-emerald-500/40 md:col-span-2">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                <Tag className="h-4 w-4" />
                Organização &amp; Liberdade
              </div>
              <h3 className="mt-2 font-headline text-lg font-bold text-zinc-950">
                Tags flexíveis e dados sempre seus
              </h3>
              <p className="mt-1 text-sm text-zinc-600">
                Filtre viagens, projetos ou gastos reembolsáveis e exporte tudo
                quando quiser.
              </p>
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  "#casa",
                  "#viagem-2026",
                  "#reembolso",
                  "#fixo",
                  "#impostos",
                  "#reserva",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-zinc-200 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-zinc-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="flex items-center justify-between rounded-lg border border-emerald-200/70 bg-emerald-50/80 px-3 py-2 text-xs text-emerald-900">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Download className="h-3.5 w-3.5 text-emerald-600" />
                  Importar &amp; Exportar
                </span>
                <span className="font-mono text-[11px] font-semibold">
                  CSV · OFX
                </span>
              </div>
            </div>
          </div>

          {/* Card 6: Wide Metas & Relatórios (6 cols) */}
          <div className="relative overflow-hidden rounded-2xl border border-zinc-200/90 bg-gradient-to-br from-zinc-50 via-white to-emerald-50/50 p-6 sm:p-8 md:col-span-6">
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  <PieChart className="h-4 w-4" />
                  Metas &amp; Relatórios
                </div>
                <h3 className="mt-2 font-headline text-2xl font-bold text-zinc-950">
                  Transforme sobra mensal em patrimônio real
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                  Acompanhe sua taxa de poupança, evolução patrimonial e metas
                  individuais ou do casal em gráficos diretos ao ponto.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-7">
                <div className="rounded-xl border border-zinc-200/80 bg-white p-4 shadow-2xs">
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span>Taxa de Poupança</span>
                    <Target className="h-3.5 w-3.5 text-emerald-600" />
                  </div>
                  <p className="mt-2 font-mono text-2xl font-extrabold text-emerald-600 tabular-nums">
                    28,4%
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-500">
                    +6,2 p.p. acima da média
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-200/80 bg-white p-4 shadow-2xs">
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span>Reserva</span>
                    <span className="font-mono font-bold text-zinc-900">84%</span>
                  </div>
                  <p className="mt-2 font-mono text-lg font-bold text-zinc-950 tabular-nums">
                    R$ 25.200
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div className="h-full w-[84%] rounded-full bg-emerald-500" />
                  </div>
                </div>

                <div className="rounded-xl border border-zinc-200/80 bg-white p-4 shadow-2xs">
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span>Entrada Imóvel</span>
                    <span className="font-mono font-bold text-zinc-900">42%</span>
                  </div>
                  <p className="mt-2 font-mono text-lg font-bold text-zinc-950 tabular-nums">
                    R$ 33.600
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div className="h-full w-[42%] rounded-full bg-zinc-950" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
