import { useEffect, useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ArrowRight, Boxes, CircleDollarSign, Plus, Receipt, Shirt, Sparkles, TrendingUp, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { money, type Sale } from '@/data/demo';
import { getApiErrorMessage } from '@/services/api';
import { getIndicadores } from '@/services/indicadoresService';
import type { IndicadoresResponse } from '@/types/indicadores';
import { cn } from '@/utils/cn';
import {
  applyIndicadores, availableMonths, buildOverview, currentMonthKey, formatAxisValue, formatPercent,
  longMonthLabel, monthKeyOf, revenueOf, shortMonthLabel,
} from '@/utils/overview';

type Props = {
  sales: Sale[];
  userName: string;
  company: string;
  apiMode: boolean;
  /** Módulo da TRAMA que abre ao cadastrar uma venda. */
  saleModule: string;
  onNavigate: (module: string) => void;
};

const chartConfig = {
  revenue: { label: 'Faturamento', color: 'hsl(var(--primary))' },
} satisfies ChartConfig;

function Sparkline({ data }: { data: number[] }) {
  if (data.length < 2 || data.every((value) => value === 0)) return null;
  const max = Math.max(...data, 1);
  const points = data
    .map((value, index) => `${(index / (data.length - 1)) * 100},${34 - (value / max) * 30}`)
    .join(' ');
  return (
    <svg viewBox="0 0 100 36" className="mt-auto h-9 w-full pt-3" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={points} fill="none" stroke="hsl(var(--primary))" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

type KpiProps = {
  icon: LucideIcon;
  label: string;
  value?: string;
  text?: string;
  badge?: string;
  tone?: 'up' | 'down' | 'neutral';
  hint: string;
  spark?: number[];
};

function KpiCard({ icon: Icon, label, value, text, badge, tone = 'neutral', hint, spark }: KpiProps) {
  return (
    <Card className="flex h-full flex-col rounded-2xl border-border/70 bg-card p-4 shadow-none">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-medium text-muted-foreground">{label}</span>
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
        </span>
      </div>
      {text !== undefined
        ? <p className="m-0 mt-2 line-clamp-2 font-['Bitter',Georgia,serif] text-[17px] font-semibold leading-tight text-foreground">{text}</p>
        : <p className="m-0 mt-2 font-['Bitter',Georgia,serif] text-[24px] font-semibold leading-none text-foreground sm:text-[26px]">{value}</p>}
      {badge && (
        <span className={cn(
          'mt-1.5 w-fit rounded-full px-2 py-0.5 text-[11px] font-semibold',
          tone === 'up' && 'bg-[#555c38]/10 text-[#555c38]',
          tone === 'down' && 'bg-destructive/10 text-destructive',
          tone === 'neutral' && 'bg-secondary text-secondary-foreground',
        )}>{badge}</span>
      )}
      <p className="m-0 mt-2 text-[12px] leading-snug text-muted-foreground">{hint}</p>
      {spark && <Sparkline data={spark} />}
    </Card>
  );
}

function saleTitle(sale: Sale) {
  return sale.confection ? sale.category : sale.product;
}

function saleDetail(sale: Sale) {
  const unit = `${sale.quantity.toLocaleString('pt-BR')} × ${money(sale.price)}`;
  if (sale.confection) return `${unit} · ${sale.confection} · ${shortMonthLabel(monthKeyOf(sale.date))}`;
  const [year, month, day] = sale.date.split('-');
  return `${unit} · ${day}/${month}/${year}`;
}

export function OverviewDashboard({ sales, userName, company, apiMode, saleModule, onNavigate }: Props) {
  const months = useMemo(() => availableMonths(sales), [sales]);
  const [month, setMonth] = useState(() => months[0] ?? currentMonthKey());
  const [remote, setRemote] = useState<IndicadoresResponse | null>(null);
  const [apiMessage, setApiMessage] = useState('');

  useEffect(() => {
    if (months.length && !months.includes(month)) setMonth(months[0]);
  }, [months, month]);

  useEffect(() => {
    if (!apiMode) { setRemote(null); setApiMessage(''); return; }
    const controller = new AbortController();
    const [year, monthNumber] = month.split('-').map(Number);
    getIndicadores({ mesInicial: monthNumber, anoInicial: year, mesFinal: monthNumber, anoFinal: year }, controller.signal)
      .then((data) => { setRemote(data); setApiMessage(''); })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setRemote(null);
        setApiMessage(`${getApiErrorMessage(error)} Os cards mostram o cálculo feito a partir das vendas carregadas.`);
      });
    return () => controller.abort();
  }, [apiMode, month]);

  const summary = useMemo(() => {
    const base = buildOverview(sales, month);
    return remote ? applyIndicadores(base, remote) : base;
  }, [sales, month, remote]);

  const firstName = userName.split(/\s+/)[0] || userName;
  const hasSales = sales.length > 0;
  const chartHasData = summary.series.some((point) => point.revenue > 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="m-0 text-[30px] font-semibold tracking-tight text-foreground">Olá, {firstName}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[12px] font-medium text-foreground">{company}</span>
            <span className="text-[13px] text-muted-foreground">Aqui está o resumo do seu mês.</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {months.length > 0 && (
            <label className="m-0 flex-row items-center gap-2 text-[12px] font-medium text-muted-foreground">
              <span className="sr-only sm:not-sr-only">Mês</span>
              <select
                aria-label="Mês de referência"
                className="h-9 min-h-0 w-auto rounded-md border-border bg-card px-2 py-0 text-[13px] text-foreground"
                value={month}
                onChange={(event) => setMonth(event.target.value)}
              >
                {months.map((value) => <option key={value} value={value}>{longMonthLabel(value)}</option>)}
              </select>
            </label>
          )}
          <Button className="h-9 rounded-md px-3.5 text-[13px]" onClick={() => onNavigate(saleModule)}>
            <Plus /> Cadastrar venda
          </Button>
          <Button variant="outline" className="h-9 rounded-md border-border bg-card px-3.5 text-[13px] text-foreground hover:bg-secondary" onClick={() => onNavigate('Análise de Tendências')}>
            <TrendingUp /> Ver tendências
          </Button>
        </div>
      </div>

      {!hasSales ? (
        <Empty className="border border-border bg-card">
          <EmptyHeader>
            <EmptyMedia variant="icon"><Receipt /></EmptyMedia>
            <EmptyTitle>Ainda não há vendas para resumir</EmptyTitle>
            <EmptyDescription>Cadastre a primeira venda e o faturamento, as peças e as categorias do mês aparecem aqui.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button className="h-9 px-3.5 text-[13px]" onClick={() => onNavigate(saleModule)}><Plus /> Cadastrar venda</Button>
          </EmptyContent>
        </Empty>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              icon={CircleDollarSign}
              label="Faturamento do mês"
              value={money(summary.revenue)}
              badge={summary.revenueChange === null ? 'Sem mês anterior para comparar' : `${formatPercent(summary.revenueChange)} vs. mês passado`}
              tone={summary.revenueChange === null ? 'neutral' : summary.revenueChange >= 0 ? 'up' : 'down'}
              hint="Todas as vendas deste mês somadas."
              spark={summary.series.map((point) => point.revenue)}
            />
            <KpiCard
              icon={Boxes}
              label="Peças vendidas"
              value={summary.pieces.toLocaleString('pt-BR')}
              hint="Quantidade de peças que saíram neste mês."
              spark={summary.series.map((point) => point.pieces)}
            />
            <KpiCard
              icon={Shirt}
              label="Categoria mais vendida"
              text={summary.topCategory?.category ?? '—'}
              badge={summary.topCategory ? `${summary.topCategory.pieces.toLocaleString('pt-BR')} peças` : undefined}
              hint={summary.topCategory ? 'A categoria que mais saiu neste mês.' : 'Nenhuma peça vendida neste mês.'}
            />
            <KpiCard
              icon={TrendingUp}
              label="Categoria que mais cresceu"
              text={summary.fastestGrowth?.category ?? '—'}
              badge={summary.fastestGrowth ? formatPercent(summary.fastestGrowth.change) : undefined}
              tone="up"
              hint={summary.fastestGrowth ? 'Comparada ao mês passado.' : 'Nenhuma categoria cresceu em relação ao mês passado.'}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <Card className="rounded-2xl border-border/70 bg-card p-4 shadow-none">
              <h3 className="m-0 font-['Source_Sans_3',sans-serif] text-[15px] font-semibold text-foreground">Faturamento dos últimos 6 meses</h3>
              <p className="m-0 mt-0.5 text-[12px] text-muted-foreground">Cada ponto é o total vendido no mês.</p>
              {chartHasData ? (
                <ChartContainer config={chartConfig} className="mt-4 aspect-auto h-[260px] w-full">
                  <AreaChart data={summary.series} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
                    <defs>
                      <linearGradient id="overview-revenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-revenue)" stopOpacity={0.22} />
                        <stop offset="100%" stopColor="var(--color-revenue)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} strokeDasharray="4 4" />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                    <YAxis tickLine={false} axisLine={false} width={44} tickFormatter={(value: number) => formatAxisValue(value)} />
                    <ChartTooltip content={<ChartTooltipContent formatter={(value) => money(Number(value))} />} />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="var(--color-revenue)"
                      strokeWidth={2}
                      fill="url(#overview-revenue)"
                      dot={{ r: 3, fill: 'hsl(var(--card))', stroke: 'var(--color-revenue)', strokeWidth: 1.5 }}
                      activeDot={{ r: 4 }}
                    />
                  </AreaChart>
                </ChartContainer>
              ) : (
                <p className="m-0 mt-6 text-[13px] text-muted-foreground">Sem vendas nos últimos 6 meses.</p>
              )}
            </Card>

            <div className="flex flex-col gap-4">
              <Card className="relative overflow-hidden rounded-2xl border-0 bg-[#3b2d23] p-4 text-[#fff8ee] shadow-none">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e9a27f]">
                  <Sparkles className="h-3.5 w-3.5" /> Tendências
                </span>
                <h3 className="m-0 mt-1.5 font-['Source_Sans_3',sans-serif] text-[17px] font-semibold text-[#fff8ee]">Quer saber o que produzir este mês?</h3>
                <p className="m-0 mt-1 text-[13px] leading-snug text-[#eadfcc]">Veja quais categorias estão em alta, estáveis ou em queda nas suas vendas.</p>
                <Button size="sm" className="mt-3 h-8 rounded-md px-3 text-[12px]" onClick={() => onNavigate('Análise de Tendências')}>
                  Ver análise <ArrowRight />
                </Button>
              </Card>

              <Card className="flex-1 rounded-2xl border-border/70 bg-card p-4 shadow-none">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="m-0 font-['Source_Sans_3',sans-serif] text-[15px] font-semibold text-foreground">Últimas vendas</h3>
                  <Button variant="link" className="h-auto border-0 bg-transparent p-0 text-[12px] text-primary hover:bg-transparent" onClick={() => onNavigate('Dados de Vendas')}>
                    Ver todas
                  </Button>
                </div>
                {summary.recent.length === 0 ? (
                  <p className="m-0 mt-4 text-[13px] text-muted-foreground">Nenhuma venda até {longMonthLabel(month)}.</p>
                ) : (
                  <ul className="m-0 mt-2 list-none divide-y divide-border/60 p-0">
                    {summary.recent.map((sale) => (
                      <li key={sale.id} className="flex items-center gap-3 py-2.5">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
                          <Shirt className="h-4 w-4" strokeWidth={1.8} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-medium text-foreground">{saleTitle(sale)}</span>
                          <span className="block truncate text-[11px] text-muted-foreground">{saleDetail(sale)}</span>
                        </span>
                        <span className="shrink-0 text-[13px] font-semibold text-foreground">{money(revenueOf(sale))}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </div>
        </>
      )}

      {apiMessage && <p className="auth-error" role="status">{apiMessage}</p>}
      <p className="data-source-note">
        Fonte: {apiMode
          ? remote ? 'API do TRAMA (GET /api/indicadores para os cards do mês; GET /api/vendas para o gráfico e as últimas vendas).' : 'vendas carregadas da API do TRAMA (GET /api/vendas).'
          : 'registros de vendas salvos nesta conta e neste navegador.'}
      </p>
    </div>
  );
}
