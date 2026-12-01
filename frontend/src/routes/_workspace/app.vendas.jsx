import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, ShoppingBag, Upload } from "lucide-react";
import { useWorkspace } from "@/hooks/useWorkspace";
import { currentMonthKey, monthLongOf, monthTotals, previousMonthKey, salesInMonth, variation } from "@/lib/analytics";
import { brl, dateBR, num } from "@/lib/format";
import PageHeader from "@/components/app/PageHeader";
import EmptyState from "@/components/app/EmptyState";
import PeriodSelector from "@/components/app/PeriodSelector";
import DeltaBadge from "@/components/app/DeltaBadge";
import SaleDialog from "@/components/app/SaleDialog";
import ImportSalesDialog from "@/components/app/ImportSalesDialog";

export const Route = createFileRoute("/_workspace/app/vendas")({
  head: () => ({ meta: [{ title: "Vendas · TRAMA" }] }),
  component: SalesPage,
});

function SalesPage() {
  const { sales, products, canEdit } = useWorkspace();
  const [saleOpen, setSaleOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [month, setMonth] = useState(currentMonthKey());

  const productMap = useMemo(() => new Map(products.map((item) => [item.id, item])), [products]);
  // As vendas já chegam da mais recente para a mais antiga (useWorkspace), igual ao início.
  const rows = useMemo(() => salesInMonth(sales, month), [sales, month]);
  const totals = useMemo(() => monthTotals(sales, month), [sales, month]);
  const previous = useMemo(() => monthTotals(sales, previousMonthKey(month)), [sales, month]);

  return (
    <div>
      <PageHeader title="Vendas" subtitle="Tudo o que você vendeu, organizado por mês. Use a foto para reconhecer a peça.">
        {canEdit("vendas") && (
          <>
            <button
              onClick={() => setImportOpen(true)}
              className="press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-[13px] font-semibold text-foreground hover:bg-secondary"
            >
              <Upload className="h-4 w-4" /> Importar planilha
            </button>
            <button
              onClick={() => setSaleOpen(true)}
              className="press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 text-[13px] font-semibold text-accent-foreground hover:bg-accent/90"
            >
              <Plus className="h-4 w-4" /> Cadastrar venda
            </button>
          </>
        )}
      </PageHeader>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <PeriodSelector value={month} onChange={setMonth} />
        <p className="text-[12px] text-muted-foreground">
          Comparando com <span className="text-foreground">{monthLongOf(previousMonthKey(month))}</span>
        </p>
      </div>

      <div className="mb-4 grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Faturamento</p>
          <p className="mt-1 font-heading text-[22px] font-semibold leading-none text-foreground">{brl(totals.revenue)}</p>
          <div className="mt-1.5">
            <DeltaBadge value={variation(totals.revenue, previous.revenue)} />
          </div>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Peças</p>
          <p className="mt-1 font-heading text-[22px] font-semibold leading-none text-foreground">{num(totals.pieces)}</p>
          <div className="mt-1.5">
            <DeltaBadge value={variation(totals.pieces, previous.pieces)} />
          </div>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Ticket médio</p>
          <p className="mt-1 font-heading text-[22px] font-semibold leading-none text-foreground">{brl(totals.avgTicket)}</p>
          <div className="mt-1.5">
            <DeltaBadge value={variation(totals.avgTicket, previous.avgTicket)} />
          </div>
        </div>
      </div>

      {sales.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Você ainda não cadastrou vendas"
          text="Cadastre a primeira venda ou importe uma planilha para começar."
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
      ) : rows.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={`Sem vendas em ${monthLongOf(month).split(" de ")[0]}`}
          text="Escolha outro mês ou cadastre uma venda nova."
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
      ) : (
        <section className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-background/50 px-4 py-3">
            <h2 className="font-heading text-[14px] font-semibold text-foreground first-letter:uppercase">{monthLongOf(month)}</h2>
            <p className="text-[12px] text-muted-foreground">
              <span className="font-semibold text-foreground">{brl(totals.revenue)}</span> · {num(totals.pieces)} peças ·{" "}
              {rows.length} vendas
            </p>
          </div>
          <ul className="divide-y divide-border/60">
            {rows.map((sale) => {
              const product = productMap.get(sale.product_id);
              return (
                <li key={sale.id} className="flex items-center gap-3 px-4 py-3">
                  <span className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-secondary">
                    {product?.photos?.[0] ? (
                      <img src={product.photos[0]} alt="" loading="lazy" className="h-full w-full object-cover" />
                    ) : null}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-foreground">{sale.product_name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {sale.category ? `${sale.category} · ` : ""}
                      {sale.quantity} × {brl(sale.unit_price)} · {dateBR(sale.date)}
                      {sale.city ? ` · ${sale.city}` : ""}
                      {sale.channel ? ` · ${sale.channel}` : ""}
                    </p>
                  </div>
                  <span className="shrink-0 text-[13px] font-semibold text-foreground">{brl(sale.total)}</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <SaleDialog open={saleOpen} onOpenChange={setSaleOpen} />
      <ImportSalesDialog open={importOpen} onOpenChange={setImportOpen} />
    </div>
  );
}