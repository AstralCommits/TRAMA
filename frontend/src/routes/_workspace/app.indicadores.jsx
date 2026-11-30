import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeftRight, BarChart3, Calculator, Coins, Package, Sparkles, Ticket } from "lucide-react";
import { useWorkspace } from "@/hooks/useWorkspace";
import {
  categoryShares,
  currentMonthKey,
  groupBy,
  monthLongOf,
  monthSynthesis,
  monthTotals,
  monthlySeries,
  previousMonthKey,
  productStats,
  salesInMonth,
  variation,
} from "@/lib/analytics";
import { brl, num } from "@/lib/format";
import PageHeader from "@/components/app/PageHeader";
import KpiCard from "@/components/app/KpiCard";
import DeltaBadge from "@/components/app/DeltaBadge";
import RevenueChart from "@/components/app/RevenueChart";
import CategoryDonut from "@/components/app/CategoryDonut";
import BreakdownList from "@/components/app/BreakdownList";
import PeriodSelector from "@/components/app/PeriodSelector";
import EmptyState from "@/components/app/EmptyState";

export const Route = createFileRoute("/_workspace/app/indicadores")({
  head: () => ({ meta: [{ title: "Indicadores · TRAMA" }] }),
  component: IndicatorsPage,
});

function IndicatorsPage() {
  const { sales, products } = useWorkspace();
  const [month, setMonth] = useState(currentMonthKey());

  const totals = useMemo(() => monthTotals(sales, month), [sales, month]);
  const prevTotals = useMemo(() => monthTotals(sales, previousMonthKey(month)), [sales, month]);
  const monthSales = useMemo(() => salesInMonth(sales, month), [sales, month]);
  const shares = useMemo(() => categoryShares(sales, month), [sales, month]);
  const series = useMemo(() => monthlySeries(sales, 6), [sales]);
  const stats = useMemo(
    () => productStats(sales, products).filter((item) => item.qty > 0).sort((a, b) => b.revenue - a.revenue),
    [sales, products]
  );
  const cities = useMemo(() => groupBy(monthSales, "city"), [monthSales]);
  const channels = useMemo(() => groupBy(monthSales, "channel"), [monthSales]);
  const synthesis = useMemo(() => monthSynthesis(sales, month, products), [sales, month, products]);

  const monthStats = useMemo(() => {
    const map = new Map();
    monthSales.forEach((sale) => {
      const row = map.get(sale.product_id) || { revenue: 0, qty: 0 };
      row.revenue += Number(sale.total) || 0;
      row.qty += Number(sale.quantity) || 0;
      map.set(sale.product_id, row);
    });
    return stats
      .map((item) => ({ ...item, monthRevenue: map.get(item.id)?.revenue || 0, monthQty: map.get(item.id)?.qty || 0 }))
      .filter((item) => item.monthQty > 0)
      .sort((a, b) => b.monthRevenue - a.monthRevenue);
  }, [monthSales, stats]);

  return (
    <div>
      <PageHeader title="Indicadores" subtitle="A visão completa do seu faturamento, mês a mês.">
        <Link
          to="/app/comparar"
          className="press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-[13px] font-semibold text-foreground hover:bg-secondary"
        >
          <ArrowLeftRight className="h-4 w-4 text-accent" /> Comparar produtos
        </Link>
        <Link
          to="/app/simular"
          className="press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-[13px] font-semibold text-foreground hover:bg-secondary"
        >
          <Calculator className="h-4 w-4 text-accent" /> Simular queda
        </Link>
      </PageHeader>

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <PeriodSelector value={month} onChange={setMonth} />
        <p className="text-[12px] text-muted-foreground">
          Comparando com <span className="text-foreground">{monthLongOf(previousMonthKey(month))}</span>
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <KpiCard
          icon={Coins}
          label={`Faturamento · ${monthLongOf(month).split(" de ")[0]}`}
          value={totals.revenue}
          format={brl}
          delta={variation(totals.revenue, prevTotals.revenue)}
          hint="É a soma de tudo que você vendeu no mês."
        />
        <KpiCard
          icon={Ticket}
          label="Ticket médio"
          value={totals.avgTicket}
          format={brl}
          delta={variation(totals.avgTicket, prevTotals.avgTicket)}
          hint="Faturamento dividido pelas peças vendidas."
        />
        <KpiCard
          icon={Package}
          label="Peças vendidas"
          value={totals.pieces}
          format={num}
          delta={variation(totals.pieces, prevTotals.pieces)}
          hint="Quantas peças saíram neste mês."
        />
      </div>

      <div className="mt-4 flex items-start gap-3 rounded-2xl border border-accent/25 bg-accent-soft/70 p-4">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
          <Sparkles className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">Síntese do mês</p>
          <p className="mt-1 text-[14px] leading-relaxed text-foreground">{synthesis}</p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <h2 className="font-heading text-[15px] font-semibold text-foreground">Faturamento mês a mês</h2>
        <p className="text-[12px] text-muted-foreground">Se a linha sobe, o mês foi melhor que o anterior.</p>
        <div className="mt-3">
          {sales.length ? (
            <RevenueChart data={series} height={280} />
          ) : (
            <EmptyState icon={BarChart3} title="Sem dados para o gráfico" text="Cadastre vendas para ver a evolução." />
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <h2 className="font-heading text-[15px] font-semibold text-foreground">Vendas por categoria</h2>
          <p className="mb-3 text-[12px] text-muted-foreground">Quanto cada linha representa no mês.</p>
          <CategoryDonut data={shares} height={220} />
        </div>
        <div className="grid gap-4">
          <div className="rounded-2xl border border-border bg-card p-4">
            <h2 className="font-heading text-[15px] font-semibold text-foreground">Vendas por cidade</h2>
            <p className="mb-3 text-[12px] text-muted-foreground">De onde vêm seus clientes.</p>
            <BreakdownList rows={cities} />
          </div>
          <div className="rounded-2xl border border-border bg-card p-4">
            <h2 className="font-heading text-[15px] font-semibold text-foreground">Vendas por canal</h2>
            <p className="mb-3 text-[12px] text-muted-foreground">Feira, loja, WhatsApp ou atacado.</p>
            <BreakdownList rows={channels} />
          </div>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card">
        <div className="border-b border-border/70 px-4 py-3">
          <h2 className="font-heading text-[15px] font-semibold text-foreground">Ranking de produtos</h2>
          <p className="text-[12px] text-muted-foreground">Ordenado pelo que mais faturou em {monthLongOf(month)}.</p>
        </div>
        {monthStats.length === 0 ? (
          <p className="px-4 py-8 text-center text-[13px] text-muted-foreground">Nenhum produto vendido neste mês.</p>
        ) : (
          <ul className="divide-y divide-border/60">
            {monthStats.map((item, index) => (
              <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                <span className="w-5 shrink-0 text-center font-heading text-[13px] font-semibold text-muted-foreground">
                  {index + 1}
                </span>
                <span className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-secondary">
                  {item.photos?.[0] ? <img src={item.photos[0]} alt="" className="h-full w-full object-cover" /> : null}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-foreground">{item.name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {item.category} · {num(item.monthQty)} peças
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[13px] font-semibold text-foreground">{brl(item.monthRevenue)}</p>
                  <DeltaBadge value={item.growth} label="" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}