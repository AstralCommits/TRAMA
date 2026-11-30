import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, Coins, Package, Plus, Sparkles, Ticket, TrendingUp } from "lucide-react";
import { useWorkspace } from "@/hooks/useWorkspace";
import { categoryShares, currentMonthKey, monthTotals, monthLongOf, monthlySeries, productStats, variation } from "@/lib/analytics";
import { brl, dateBR, num, todayISO } from "@/lib/format";
import KpiCard from "@/components/app/KpiCard";
import RevenueChart from "@/components/app/RevenueChart";
import CategoryDonut from "@/components/app/CategoryDonut";
import AlertList from "@/components/app/AlertList";
import OnboardingTips from "@/components/app/OnboardingTips";
import SaleDialog from "@/components/app/SaleDialog";
import EmptyState from "@/components/app/EmptyState";

export const Route = createFileRoute("/_workspace/app/")({
  head: () => ({ meta: [{ title: "Início · TRAMA" }] }),
  component: HomePage,
});

const SHORTCUTS = [
  { to: "/app/vendas", label: "Vendas", icon: Coins },
  { to: "/app/catalogo", label: "Catálogo", icon: Package },
  { to: "/app/tendencias", label: "Tendências", icon: TrendingUp },
  { to: "/app/indicadores", label: "Indicadores", icon: BarChart3 },
];

function HomePage() {
  const { sales, products, owner, company, canEdit, inventory, production } = useWorkspace();
  const [saleOpen, setSaleOpen] = useState(false);
  const monthKey = currentMonthKey();

  const totals = useMemo(() => monthTotals(sales, monthKey), [sales, monthKey]);
  const delta = useMemo(() => {
    const series = monthlySeries(sales, 2);
    return variation(series[1]?.revenue || 0, series[0]?.revenue || 0);
  }, [sales]);
  const piecesDelta = useMemo(() => {
    const series = monthlySeries(sales, 2);
    return variation(series[1]?.pieces || 0, series[0]?.pieces || 0);
  }, [sales]);
  const stats = useMemo(() => productStats(sales, products), [sales, products]);
  const shares = useMemo(() => categoryShares(sales, monthKey), [sales, monthKey]);
  const series = useMemo(() => monthlySeries(sales, 6), [sales]);
  const top = useMemo(
    () => [...stats].filter((item) => item.current > 0).sort((a, b) => b.current - a.current)[0] || null,
    [stats]
  );

  const today = todayISO();
  const todaySales = sales.filter((sale) => sale.date === today);
  const todayRevenue = todaySales.reduce((sum, sale) => sum + (Number(sale.total) || 0), 0);

  const productMap = useMemo(() => new Map(products.map((item) => [item.id, item])), [products]);
  const latest = sales.slice(0, 4);
  const firstName = (owner?.name || "").trim().split(" ")[0];

  const openAssistant = () =>
    window.dispatchEvent(new CustomEvent("trama:assistant", { detail: { intent: "produce" } }));

  return (
    <div>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-[clamp(1.5rem,3vw,2rem)] font-semibold leading-tight text-foreground">
            Olá{firstName ? `, ${firstName}` : ""}
          </h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
            <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[12px] font-medium text-foreground">
              {company?.name || "Sua confecção"}
            </span>
            <span className="first-letter:uppercase inline-block">{monthLongOf(monthKey)}</span> · {todaySales.length} vendas hoje
            {todayRevenue > 0 ? ` (${brl(todayRevenue)})` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canEdit("vendas") && (
            <button
              onClick={() => setSaleOpen(true)}
              className="press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 text-[13px] font-semibold text-accent-foreground hover:bg-accent/90"
            >
              <Plus className="h-4 w-4" /> Cadastrar venda
            </button>
          )}
          <Link
            to="/app/tendencias"
            className="press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-[13px] font-semibold text-foreground hover:bg-secondary"
          >
            <TrendingUp className="h-4 w-4 text-accent" /> Ver tendências
          </Link>
        </div>
      </div>

      <OnboardingTips />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          icon={Coins}
          label="Faturamento do mês"
          value={totals.revenue}
          format={brl}
          delta={delta}
          hint="Tudo o que você vendeu neste mês."
          spark={series.map((row) => row.revenue)}
        />
        <KpiCard
          icon={Package}
          label="Peças vendidas"
          value={totals.pieces}
          format={num}
          delta={piecesDelta}
          hint="Quantidade de peças que saíram neste mês."
          spark={series.map((row) => row.pieces)}
        />
        <KpiCard
          icon={Ticket}
          label="Ticket médio"
          value={totals.avgTicket}
          format={brl}
          hint="Faturamento dividido pelas peças vendidas."
        />
        <KpiCard
          icon={Sparkles}
          label="Mais vendido"
          text={top?.name || "Sem vendas ainda"}
          badge={top ? `${num(top.qty)} peças` : undefined}
          hint="A peça que mais saiu neste mês."
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.55fr_1fr]">
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <div className="mb-3">
            <h2 className="font-heading text-[15px] font-semibold text-foreground">Faturamento dos últimos 6 meses</h2>
            <p className="text-[12px] text-muted-foreground">Cada ponto é o total vendido no mês.</p>
          </div>
          {sales.length ? (
            <RevenueChart data={series} />
          ) : (
            <EmptyState
              icon={Coins}
              title="Você ainda não cadastrou vendas"
              text="Cadastre a primeira venda para ver o gráfico dos últimos meses."
              action={
                canEdit("vendas") && (
                  <button
                    onClick={() => setSaleOpen(true)}
                    className="press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 text-[13px] font-semibold text-accent-foreground"
                  >
                    <Plus className="h-4 w-4" /> Cadastrar venda
                  </button>
                )
              }
            />
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <div className="mb-3">
            <h2 className="font-heading text-[15px] font-semibold text-foreground">Vendas por categoria</h2>
            <p className="text-[12px] text-muted-foreground">Onde está a sua força neste mês.</p>
          </div>
          <CategoryDonut data={shares} height={200} />
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)]">
        <div className="min-w-0 space-y-4">
          <div className="rounded-2xl border border-border bg-card p-4">
            <h2 className="font-heading text-[15px] font-semibold text-foreground">Alertas</h2>
            <p className="mb-3 text-[12px] text-muted-foreground">O que precisa da sua atenção hoje.</p>
            <AlertList inventory={inventory} production={production} />
          </div>

          <div className="rounded-2xl border border-border bg-card p-4">
            <h2 className="font-heading text-[15px] font-semibold text-foreground">Atalhos</h2>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {SHORTCUTS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="press flex min-h-[52px] items-center gap-2 rounded-xl border border-border bg-background/60 px-3 text-[12.5px] font-semibold text-foreground hover:border-accent/30"
                >
                  <item.icon className="h-4 w-4 text-accent" /> {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="min-w-0 space-y-4">
          <div className="relative overflow-hidden rounded-2xl bg-primary p-4 text-primary-foreground sm:p-5">
            <div className="pointer-events-none absolute inset-0 thread-field-light" />
            <div className="relative">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold">
                <Sparkles className="h-3.5 w-3.5" /> Assistente
              </p>
              <p className="mt-2 font-heading text-[16px] font-semibold leading-snug">
                Quer saber o que produzir este mês?
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-primary-foreground/70">
                O assistente olha suas vendas e responde em uma frase.
              </p>
              <button
                onClick={openAssistant}
                className="press mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-accent px-3.5 text-[12px] font-semibold text-accent-foreground hover:bg-accent/90"
              >
                Perguntar agora <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-heading text-[15px] font-semibold text-foreground">Últimas vendas</h2>
              <Link to="/app/vendas" className="text-[12px] font-semibold text-accent hover:underline">
                Ver todas
              </Link>
            </div>
            {latest.length === 0 ? (
              <p className="py-6 text-center text-[13px] text-muted-foreground">Nenhuma venda registrada ainda.</p>
            ) : (
              <ul className="divide-y divide-border/70">
                {latest.map((sale) => {
                  const product = productMap.get(sale.product_id);
                  return (
                    <li key={sale.id} className="flex items-center gap-3 py-2.5">
                      <span className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-secondary">
                        {product?.photos?.[0] ? (
                          <img src={product.photos[0]} alt="" className="h-full w-full object-cover" />
                        ) : null}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-foreground">{sale.product_name}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {sale.quantity} × {brl(sale.unit_price)} · {dateBR(sale.date)}
                        </p>
                      </div>
                      <span className="text-[13px] font-semibold text-foreground">{brl(sale.total)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>

      <SaleDialog open={saleOpen} onOpenChange={setSaleOpen} />
    </div>
  );
}