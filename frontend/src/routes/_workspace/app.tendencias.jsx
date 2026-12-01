import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, ChevronDown, Info, Minus, Sparkles, TrendingDown, TrendingUp, X } from "lucide-react";
import { useWorkspace } from "@/hooks/useWorkspace";
import {
  TREND_CATALOG,
  currentMonthKey,
  monthLongOf,
  previousMonthKey,
  salesInMonth,
  variation,
} from "@/lib/analytics";
import { brl, lastMonthKeys, pctLabel } from "@/lib/format";
import AiInsights from "@/components/app/AiInsights";
import PageHeader from "@/components/app/PageHeader";
import PeriodSelector from "@/components/app/PeriodSelector";
import TrendCard from "@/components/app/TrendCard";
import TrendSpark from "@/components/app/TrendSpark";
import { Image } from "@/components/ui/image";

export const Route = createFileRoute("/_workspace/app/tendencias")({
  head: () => ({ meta: [{ title: "Tendências · TRAMA" }] }),
  component: TrendsPage,
});

const FILTERS = [
  { id: "todas", label: "Tudo" },
  { id: "alta", label: "Em alta" },
  { id: "estavel", label: "Estável" },
  { id: "queda", label: "Em queda" },
];

const TABS = [
  { id: "negocio", label: "Seu negócio" },
  { id: "mercado", label: "Mercado" },
];

function TrendsPage() {
  const { sales, products } = useWorkspace();
  const [month, setMonth] = useState(currentMonthKey());
  const [filter, setFilter] = useState("todas");
  const [tab, setTab] = useState("negocio");
  const [showDetails, setShowDetails] = useState(false);
  const [highlightOpen, setHighlightOpen] = useState(true);


  const monthSales = useMemo(() => salesInMonth(sales, month), [sales, month]);
  const prevKey = previousMonthKey(month);
  const prevSales = useMemo(() => salesInMonth(sales, prevKey), [sales, prevKey]);

  const ownRows = useMemo(() => {
    const sum = (rows, productId) => rows.filter((sale) => sale.product_id === productId).reduce((acc, sale) => acc + (Number(sale.total) || 0), 0);
    const keys = lastMonthKeys(6);
    return products
      .map((product) => {
        const current = sum(monthSales, product.id);
        const previous = sum(prevSales, product.id);
        return {
          id: product.id,
          name: product.name,
          category: product.category,
          photo: product.photos?.[0],
          current,
          previous,
          growth: variation(current, previous),
          series: keys.map((key) => sum(salesInMonth(sales, key), product.id)),
        };
      })
      .filter((row) => row.current > 0 || row.previous > 0)
      .sort((a, b) => b.current - a.current);
  }, [products, sales, monthSales, prevSales]);

  const rising = ownRows.filter((row) => row.growth > 0).sort((a, b) => b.growth - a.growth);
  const falling = ownRows.filter((row) => row.growth < 0).sort((a, b) => a.growth - b.growth);

  const topTrend = TREND_CATALOG[0];
  const match = products.find((product) => product.category?.toLowerCase() === topTrend.category.toLowerCase());

  const visible = TREND_CATALOG.filter((trend) => filter === "todas" || trend.status === filter);

  const askAssistant = () =>
    window.dispatchEvent(new CustomEvent("trama:assistant", { detail: { intent: "produce" } }));

  return (
    <div>
      <PageHeader
        title="Tendências"
        subtitle="O que sobe dentro da sua confecção e o que o mercado do Agreste está pedindo."
      />

      <div className="mb-4 inline-flex w-full max-w-[280px] rounded-xl border border-border bg-card p-1" role="tablist" aria-label="Ver tendências">
        {TABS.map((item) => (
          <button
            key={item.id}
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`min-h-[38px] flex-1 rounded-lg px-3 text-[12.5px] font-semibold transition-colors ${
              tab === item.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Oportunidade para você */}
      <section
        className={
          highlightOpen
            ? "relative overflow-hidden rounded-3xl bg-primary text-primary-foreground"
            : "hidden"
        }
      >
        <div className="pointer-events-none absolute inset-0 thread-field-light" />
        <button
          onClick={() => setHighlightOpen(false)}
          aria-label="Fechar destaque"
          className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full bg-primary-foreground/10 text-primary-foreground/70 transition-colors hover:bg-primary-foreground/20 hover:text-primary-foreground"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="relative grid gap-4 p-5 sm:grid-cols-[1.35fr_1fr] sm:items-center sm:p-6">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold">
              <Sparkles className="h-3.5 w-3.5" /> Oportunidade para você
            </p>
            <h2 className="mt-3 font-heading text-[clamp(1.25rem,2.4vw,1.7rem)] font-semibold leading-tight">
              {topTrend.name} está em alta. Sua confecção pode surfar essa onda.
            </h2>
            <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-primary-foreground/75">
              {topTrend.note} {match ? `Você já vende ${match.name.toLowerCase()} e tem foto pronta no catálogo.` : "Vale incluir a peça no próximo lote de produção."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={() => setShowDetails((prev) => !prev)}
                aria-expanded={showDetails}
                className="press inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-accent px-4 text-[13px] font-semibold text-accent-foreground hover:bg-accent/90"
              >
                {showDetails ? "Ver menos" : "Ver mais detalhes"}
                <ChevronDown className={`h-4 w-4 transition-transform ${showDetails ? "rotate-180" : ""}`} />
              </button>
              <button
                onClick={askAssistant}
                className="press inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-primary-foreground/25 px-4 text-[13px] font-semibold text-primary-foreground hover:bg-primary-foreground/10"
              >
                Perguntar ao assistente
              </button>
            </div>

            {showDetails && (
              <ul className="mt-3 space-y-2 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/5 p-3.5 text-[12.5px] leading-relaxed text-primary-foreground/85">
                <li className="flex gap-2">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-gold" />
                  Peças listradas em azul-marinho estão em alta nas feiras da região.
                </li>
                <li className="flex gap-2">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-gold" />
                  Biquínis e maiôs de cintura alta cresceram {pctLabel(topTrend.growth)} nas buscas do Observatório.
                </li>
                <li className="flex gap-2">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-gold" />
                  Saídas de praia em tricô aparecem entre as peças mais procuradas para o verão.
                </li>
              </ul>
            )}
          </div>
          <div className="relative mx-auto w-full max-w-[220px] overflow-hidden rounded-2xl border border-primary-foreground/15 sm:max-w-none">
            <Image src={topTrend.photo} alt={topTrend.name} className="aspect-[4/5] w-full object-cover" />
            <span className="absolute left-2 top-2 rounded-full bg-gold px-2 py-0.5 text-[10px] font-semibold text-[#3B2D23]">
              {pctLabel(topTrend.growth)} no mercado
            </span>
          </div>
        </div>
      </section>

      <AiInsights />

      {/* Mercado: só abre pela aba "Mercado" */}
      {tab === "mercado" && (
      <section className="mt-2">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-[17px] font-semibold text-foreground">Tendências de mercado</h2>
            <p className="text-[12.5px] text-muted-foreground">
              O que sobe nas feiras e nas lojas do Agreste. Você não precisa caçar em outros sites.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-border bg-card p-1">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                onClick={() => setFilter(item.id)}
                aria-pressed={filter === item.id}
                className={`min-h-[36px] rounded-lg px-3 text-[12px] font-semibold transition-colors ${
                  filter === item.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-3">
          {visible.map((trend) => (
            <TrendCard key={trend.id} trend={trend} />
          ))}
        </div>

        <p className="mt-3 flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
          <Info className="h-3.5 w-3.5" /> Fonte: Observatório TRAMA do Agreste · últimos 30 dias · números de exemplo.
        </p>
      </section>
      )}

      {/* No seu negócio */}
      {tab === "negocio" && (
      <section className="mt-2">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-heading text-[17px] font-semibold text-foreground">Tendências do seu negócio</h2>
            <p className="text-[12.5px] text-muted-foreground">
              Comparação de {monthLongOf(month).split(" de ")[0]} com {monthLongOf(prevKey).split(" de ")[0]}.
            </p>
          </div>
          <PeriodSelector value={month} onChange={setMonth} />
        </div>

        {ownRows.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-border bg-card/60 px-5 py-10 text-center">
            <TrendingUp className="mx-auto h-6 w-6 text-muted-foreground" />
            <p className="mt-3 text-[14px] font-semibold text-foreground">Ainda sem histórico suficiente</p>
            <p className="mt-1 text-[13px] text-muted-foreground">
              Cadastre vendas de dois meses para comparar o que sobe e o que cai.
            </p>
          </div>
        ) : (
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-4">
              <h3 className="flex items-center gap-1.5 font-heading text-[14px] font-semibold text-foreground">
                <TrendingUp className="h-4 w-4 text-success" /> Em alta
              </h3>
              <p className="mb-3 text-[12px] text-muted-foreground">Peças que venderam mais que no mês passado.</p>
              {rising.length ? (
                <ul className="space-y-2">
                  {rising.slice(0, 4).map((row) => (
                    <li key={row.id} className="flex items-center gap-3 rounded-xl border border-border bg-background/60 px-3 py-2">
                      <span className="h-11 w-9 shrink-0 overflow-hidden rounded-lg bg-secondary">
                        {row.photo ? <Image src={row.photo} alt="" className="h-full w-full object-cover" /> : null}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-foreground">{row.name}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {brl(row.current)} · {row.category}
                        </p>
                      </div>
                      <div className="w-16 shrink-0">
                        <TrendSpark series={row.series} tone="up" />
                      </div>
                      <span className="shrink-0 text-[12px] font-semibold text-success">{pctLabel(row.growth)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-4 text-[13px] text-muted-foreground">Nenhuma peça em alta neste mês.</p>
              )}
            </div>

            <div className="rounded-2xl border border-border bg-card p-4">
              <h3 className="flex items-center gap-1.5 font-heading text-[14px] font-semibold text-foreground">
                <TrendingDown className="h-4 w-4 text-destructive" /> Em queda
              </h3>
              <p className="mb-3 text-[12px] text-muted-foreground">Peças que venderam menos que no mês passado.</p>
              {falling.length ? (
                <ul className="space-y-2">
                  {falling.slice(0, 4).map((row) => (
                    <li key={row.id} className="flex items-center gap-3 rounded-xl border border-border bg-background/60 px-3 py-2">
                      <span className="h-11 w-9 shrink-0 overflow-hidden rounded-lg bg-secondary">
                        {row.photo ? <Image src={row.photo} alt="" className="h-full w-full object-cover" /> : null}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-foreground">{row.name}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {brl(row.current)} · {row.category}
                        </p>
                      </div>
                      <div className="w-16 shrink-0">
                        <TrendSpark series={row.series} tone="down" />
                      </div>
                      <span className="shrink-0 text-[12px] font-semibold text-destructive">{pctLabel(row.growth)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-4 text-[13px] text-muted-foreground">Nenhuma peça em queda. Bom sinal.</p>
              )}
            </div>
          </div>
        )}

        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ownRows.slice(0, 3).map((row) => (
            <div key={row.id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
              <span className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-secondary">
                {row.photo ? <Image src={row.photo} alt={row.name} className="h-full w-full object-cover" /> : null}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-foreground">{row.name}</p>
                <p className="text-[11.5px] text-muted-foreground">{brl(row.current)} no mês</p>
                <p
                  className={`mt-0.5 flex items-center gap-1 text-[11.5px] font-semibold ${
                    row.growth > 0 ? "text-success" : row.growth < 0 ? "text-destructive" : "text-muted-foreground"
                  }`}
                >
                  {row.growth > 0 ? (
                    <ArrowUpRight className="h-3 w-3" />
                  ) : row.growth < 0 ? (
                    <ArrowDownRight className="h-3 w-3" />
                  ) : (
                    <Minus className="h-3 w-3" />
                  )}{" "}
                  {pctLabel(row.growth)} vs. mês anterior
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
      )}
    </div>
  );
}