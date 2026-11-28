import { useEffect, useId, useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from 'recharts';
import {
  ArrowDown, ArrowRight, ArrowUp, Boxes, CalendarDays, ChartLine, ChartPie, CircleDollarSign, Lightbulb, Plus, Receipt,
  Shirt, TrendingUp, type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { CactusArt } from '@/components/sertao-art';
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
  /** Data e hora da última leitura da API; vazio fora do modo API. */
  updatedAt?: string;
  /** Módulo da TRAMA que abre ao cadastrar uma venda. */
  saleModule: string;
  onNavigate: (module: string) => void;
};

const ORANGE = '#c8642c';
const OLIVE = '#7d8a4c';
const SHARE_COLORS = [ORANGE, '#e39a5f', OLIVE, '#e2c29c'];

const chartConfig = {
  revenue: { label: 'Faturamento', color: ORANGE },
} satisfies ChartConfig;

const cardClass = 'rounded-2xl border border-[#f0dcc6] bg-[#fffaf4] shadow-[0_6px_18px_rgba(200,100,44,0.06)]';
const titleClass = "m-0 flex items-center gap-2 font-['Source_Sans_3',sans-serif] text-[15px] font-bold text-[#4a3426]";

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const gradient = useId().replace(/:/g, '');
  if (data.length < 2 || data.every((value) => value === 0)) return null;
  const max = Math.max(...data, 1);
  const points = data.map((value, index) => [(index / (data.length - 1)) * 100, 34 - (value / max) * 28] as const);
  const line = points.map(([x, y]) => `${x},${y}`).join(' ');
  return (
    <svg viewBox="0 0 100 36" className="h-8 w-20 shrink-0" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.28} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={`0,36 ${line} 100,36`} fill={`url(#${gradient})`} />
      <polyline points={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Delta({ value, suffix }: { value: number | null; suffix?: string }) {
  if (value === null) return <span className="text-[11px] font-semibold text-[#9a826b]">Sem mês anterior</span>;
  const up = value >= 0;
  const Icon = up ? ArrowUp : ArrowDown;
  return (
    <span className={cn('inline-flex items-center gap-0.5 text-[12px] font-bold', up ? 'text-[#6f7d3c]' : 'text-[#b3402a]')}>
      <Icon className="h-3 w-3" strokeWidth={2.4} /> {formatPercent(value)}{suffix && <span className="font-medium text-[#9a826b]">&nbsp;{suffix}</span>}
    </span>
  );
}

type KpiProps = {
  icon: LucideIcon;
  color: string;
  label: string;
  value: string;
  large?: boolean;
  footer: React.ReactNode;
  spark?: number[];
};

function KpiCard({ icon: Icon, color, label, value, large = true, footer, spark }: KpiProps) {
  return (
    <Card className={cn(cardClass, 'flex h-full items-stretch gap-3 p-4')}>
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-white" style={{ background: color }}>
        <Icon className="h-5 w-5" strokeWidth={2} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-[12px] font-medium leading-snug text-[#8a6f5a]">{label}</span>
        <span className={cn(
          "mt-0.5 break-words font-['Bitter',Georgia,serif] font-bold leading-tight text-[#3f2a1d]",
          large ? 'whitespace-nowrap text-[21px]' : 'text-[17px]',
        )}>{value}</span>
        <span className="mt-auto flex items-end justify-between gap-2 pt-1">
          <span>{footer}</span>
          {spark && <Sparkline data={spark} color={color} />}
        </span>
      </div>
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

function formatShare(value: number) {
  return `${value.toFixed(1).replace('.', ',')}%`;
}

export function OverviewDashboard({ sales, userName, company, apiMode, updatedAt, saleModule, onNavigate }: Props) {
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
  const leadShare = summary.categoryShare[0];

  const insight = summary.fastestGrowth
    ? <>As vendas de <b className="text-[#4a3426]">{summary.fastestGrowth.category}</b> cresceram <b className="text-[#4a3426]">{formatPercent(summary.fastestGrowth.change)}</b> em {longMonthLabel(month)}, em relação ao mês anterior.</>
    : summary.topCategory
      ? <><b className="text-[#4a3426]">{summary.topCategory.category}</b> foi a categoria que mais vendeu peças em {longMonthLabel(month)}: {summary.topCategory.pieces.toLocaleString('pt-BR')} no total.</>
      : <>Ainda não há vendas em {longMonthLabel(month)} para comparar.</>;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="m-0 font-['Bitter',Georgia,serif] text-[28px] font-bold tracking-tight text-[#3f2a1d] sm:text-[30px]">Olá, {firstName}!</h1>
          <p className="m-0 mt-1 text-[14px] text-[#7a5f4b]">Acompanhe os principais indicadores da {company}.</p>
          {updatedAt && (
            <p className="m-0 mt-2 flex items-center gap-1.5 text-[12px] text-[#8a6f5a]">
              <CalendarDays className="h-3.5 w-3.5" /> Última atualização: {updatedAt}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {months.length > 0 && (
            <select
              aria-label="Mês de referência"
              className="h-10 min-h-0 w-auto rounded-full border-[#ecd3b9] bg-[#fffaf4] px-4 py-0 text-[13px] font-semibold text-[#4a3426]"
              value={month}
              onChange={(event) => setMonth(event.target.value)}
            >
              {months.map((value) => <option key={value} value={value}>{longMonthLabel(value)}</option>)}
            </select>
          )}
          <Button className="h-10 rounded-full border-[#c8642c] bg-[#c8642c] px-4 text-[13px] font-bold text-white hover:bg-[#a94f20]" onClick={() => onNavigate(saleModule)}>
            <Plus /> Cadastrar venda
          </Button>
          <Button variant="outline" className="h-10 rounded-full border-[#ecd3b9] bg-[#fffaf4] px-4 text-[13px] font-bold text-[#a94f20] hover:bg-[#f8e1cc]" onClick={() => onNavigate('Análise de Tendências')}>
            <TrendingUp /> Ver tendências
          </Button>
        </div>
      </div>

      {!hasSales ? (
        <Empty className={cn(cardClass, 'border-solid')}>
          <EmptyHeader>
            <EmptyMedia variant="icon" className="bg-[#f8e1cc] text-[#c8642c]"><Receipt /></EmptyMedia>
            <EmptyTitle>Ainda não há vendas para resumir</EmptyTitle>
            <EmptyDescription>Cadastre a primeira venda e o faturamento, as peças e as categorias do mês aparecem aqui.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button className="h-10 rounded-full border-[#c8642c] bg-[#c8642c] px-4 text-[13px] font-bold text-white hover:bg-[#a94f20]" onClick={() => onNavigate(saleModule)}><Plus /> Cadastrar venda</Button>
          </EmptyContent>
        </Empty>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              icon={CircleDollarSign}
              color={ORANGE}
              label="Faturamento do mês"
              value={money(summary.revenue)}
              footer={<Delta value={summary.revenueChange} />}
              spark={summary.series.map((point) => point.revenue)}
            />
            <KpiCard
              icon={Boxes}
              color={OLIVE}
              label="Peças vendidas"
              value={summary.pieces.toLocaleString('pt-BR')}
              footer={<Delta value={summary.piecesChange} />}
              spark={summary.series.map((point) => point.pieces)}
            />
            <KpiCard
              icon={Shirt}
              color={ORANGE}
              label="Categoria mais vendida"
              value={summary.topCategory?.category ?? '—'}
              large={false}
              footer={<span className="text-[12px] font-semibold text-[#8a6f5a]">{summary.topCategory ? `${summary.topCategory.pieces.toLocaleString('pt-BR')} peças no mês` : 'Nenhuma peça vendida'}</span>}
            />
            <KpiCard
              icon={TrendingUp}
              color={OLIVE}
              label="Categoria que mais cresceu"
              value={summary.fastestGrowth?.category ?? '—'}
              large={false}
              footer={summary.fastestGrowth
                ? <Delta value={summary.fastestGrowth.change} suffix="vs. mês passado" />
                : <span className="text-[12px] font-semibold text-[#8a6f5a]">Nenhuma cresceu no mês</span>}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <Card className={cn(cardClass, 'p-5')}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className={titleClass}><ChartLine className="h-4 w-4 text-[#c8642c]" /> Evolução do faturamento</h3>
                <span className="rounded-full border border-[#ecd3b9] bg-[#fdf1e4] px-3 py-1 text-[11px] font-semibold text-[#8a6f5a]">Últimos 6 meses</span>
              </div>
              {chartHasData ? (
                <ChartContainer config={chartConfig} className="mt-4 aspect-auto h-[250px] w-full">
                  <AreaChart data={summary.series} margin={{ top: 8, right: 10, bottom: 0, left: -10 }}>
                    <defs>
                      <linearGradient id="overview-revenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-revenue)" stopOpacity={0.16} />
                        <stop offset="100%" stopColor="var(--color-revenue)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke="#f0dcc6" />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                    <YAxis tickLine={false} axisLine={false} width={44} tickFormatter={(value: number) => formatAxisValue(value)} />
                    <ChartTooltip content={<ChartTooltipContent formatter={(value) => money(Number(value))} />} />
                    <Area
                      type="linear"
                      dataKey="revenue"
                      stroke="var(--color-revenue)"
                      strokeWidth={2}
                      fill="url(#overview-revenue)"
                      dot={{ r: 3.5, fill: 'var(--color-revenue)', stroke: '#fffaf4', strokeWidth: 1.5 }}
                      activeDot={{ r: 5 }}
                    />
                  </AreaChart>
                </ChartContainer>
              ) : (
                <p className="m-0 mt-6 text-[13px] text-[#8a6f5a]">Sem vendas nos últimos 6 meses.</p>
              )}
            </Card>

            <Card className={cn(cardClass, 'p-5')}>
              <h3 className={titleClass}><ChartPie className="h-4 w-4 text-[#c8642c]" /> Vendas por categoria</h3>
              <p className="m-0 mt-0.5 text-[12px] text-[#8a6f5a]">Participação no faturamento de {longMonthLabel(month)}.</p>
              {leadShare ? (
                <div className="mt-3 flex flex-col items-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
                  <div className="relative h-[170px] w-[170px] shrink-0">
                    <PieChart width={170} height={170}>
                      <Pie
                        data={summary.categoryShare}
                        dataKey="revenue"
                        nameKey="category"
                        innerRadius={52}
                        outerRadius={80}
                        paddingAngle={1.5}
                        stroke="none"
                        startAngle={90}
                        endAngle={-270}
                        isAnimationActive={false}
                      >
                        {summary.categoryShare.map((item, index) => <Cell key={item.category} fill={SHARE_COLORS[index % SHARE_COLORS.length]} />)}
                      </Pie>
                    </PieChart>
                    <span className="pointer-events-none absolute inset-0 grid place-content-center text-center">
                      <span className="font-['Bitter',Georgia,serif] text-[20px] font-bold leading-none text-[#3f2a1d]">{formatShare(leadShare.share)}</span>
                      <span className="mt-1 max-w-[90px] truncate text-[11px] text-[#8a6f5a]">{leadShare.category}</span>
                    </span>
                  </div>
                  <ul className="m-0 w-full list-none space-y-2.5 p-0">
                    {summary.categoryShare.map((item, index) => (
                      <li key={item.category} className="flex items-center gap-2 text-[13px] text-[#4a3426]">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: SHARE_COLORS[index % SHARE_COLORS.length] }} />
                        <span className="min-w-0 flex-1 truncate">{item.category}</span>
                        <span className="font-semibold">{formatShare(item.share)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="m-0 mt-6 text-[13px] text-[#8a6f5a]">Sem faturamento em {longMonthLabel(month)}.</p>
              )}
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <Card className={cn(cardClass, 'p-5')}>
              <div className="flex items-center justify-between gap-2">
                <h3 className={titleClass}><Receipt className="h-4 w-4 text-[#c8642c]" /> Últimas vendas</h3>
                <Button variant="link" className="h-auto gap-1 border-0 bg-transparent p-0 text-[12px] font-bold text-[#c8642c] hover:bg-transparent" onClick={() => onNavigate('Dados de Vendas')}>
                  Ver todas <ArrowRight className="!size-3.5" />
                </Button>
              </div>
              {summary.recent.length === 0 ? (
                <p className="m-0 mt-4 text-[13px] text-[#8a6f5a]">Nenhuma venda até {longMonthLabel(month)}.</p>
              ) : (
                <ul className="m-0 mt-2 list-none divide-y divide-[#f3e4d3] p-0">
                  {summary.recent.map((sale) => (
                    <li key={sale.id} className="flex items-center gap-3 py-2.5">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f8e1cc] text-[#c8642c]">
                        <Shirt className="h-[18px] w-[18px]" strokeWidth={1.8} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-semibold text-[#4a3426]">{saleTitle(sale)}</span>
                        <span className="block truncate text-[11px] text-[#8a6f5a]">{saleDetail(sale)}</span>
                      </span>
                      <span className="shrink-0 text-[13px] font-bold text-[#4a3426]">{money(revenueOf(sale))}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className={cn(cardClass, 'relative overflow-hidden bg-[#fdf0e1] p-5')}>
              <h3 className={titleClass}><Lightbulb className="h-4 w-4 text-[#d9922f]" /> Insights da TRAMA</h3>
              <p className="relative z-[1] m-0 mt-3 max-w-[78%] text-[13px] leading-relaxed text-[#6d5443]">{insight}</p>
              <Button variant="outline" className="relative z-[1] mt-4 h-9 rounded-full border-[#c8642c] bg-transparent px-4 text-[12px] font-bold text-[#a94f20] hover:bg-[#f8e1cc]" onClick={() => onNavigate('Análise de Tendências')}>
                Ver tendências <ArrowRight />
              </Button>
              <CactusArt className="pointer-events-none absolute -bottom-1 right-3 h-28 w-24 opacity-90" />
            </Card>
          </div>
        </>
      )}

      {apiMessage && <p className="auth-error" role="status">{apiMessage}</p>}
      <p className="data-source-note">
        Fonte: {apiMode
          ? remote ? 'API do TRAMA (GET /api/indicadores para os cards e a divisão por categoria; GET /api/vendas para o gráfico e as últimas vendas).' : 'vendas carregadas da API do TRAMA (GET /api/vendas).'
          : 'registros de vendas salvos nesta conta e neste navegador.'}
      </p>
    </div>
  );
}
