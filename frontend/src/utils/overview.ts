import type { Sale } from '@/data/demo';
import type { IndicadoresResponse } from '@/types/indicadores';

const SHORT_MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const LONG_MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

export type SeriesPoint = { month: string; label: string; revenue: number; pieces: number };

export type OverviewSummary = {
  month: string;
  revenue: number;
  previousRevenue: number;
  revenueChange: number | null;
  pieces: number;
  topCategory: { category: string; pieces: number } | null;
  fastestGrowth: { category: string; change: number } | null;
  series: SeriesPoint[];
  recent: Sale[];
};

export function monthKeyOf(date: string): string {
  return date.slice(0, 7);
}

export function shiftMonth(key: string, delta: number): string {
  const [year, month] = key.split('-').map(Number);
  const date = new Date(year, month - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function shortMonthLabel(key: string): string {
  const [year, month] = key.split('-').map(Number);
  return `${SHORT_MONTHS[month - 1]}/${String(year).slice(-2)}`;
}

export function longMonthLabel(key: string): string {
  const [year, month] = key.split('-').map(Number);
  return `${LONG_MONTHS[month - 1]} de ${year}`;
}

export function currentMonthKey(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

/** Meses com vendas, do mais recente para o mais antigo. */
export function availableMonths(sales: Sale[]): string[] {
  return [...new Set(sales.map((sale) => monthKeyOf(sale.date)))].sort().reverse();
}

export function revenueOf(sale: Sale): number {
  return sale.revenue ?? sale.price * sale.quantity;
}

export function percentChange(current: number, previous: number): number | null {
  if (!previous) return null;
  return ((current - previous) / previous) * 100;
}

function byCategory(rows: Sale[]) {
  const groups = new Map<string, { revenue: number; pieces: number }>();
  for (const sale of rows) {
    const group = groups.get(sale.category) ?? { revenue: 0, pieces: 0 };
    group.revenue += revenueOf(sale);
    group.pieces += sale.quantity;
    groups.set(sale.category, group);
  }
  return groups;
}

function pickTopCategory(items: { category: string; pieces: number }[]) {
  const best = [...items].filter((item) => item.pieces > 0).sort((a, b) => b.pieces - a.pieces || a.category.localeCompare(b.category))[0];
  return best ?? null;
}

function pickFastestGrowth(items: { category: string; change: number | null }[]) {
  const best = items
    .filter((item): item is { category: string; change: number } => item.change !== null && Number.isFinite(item.change) && item.change > 0)
    .sort((a, b) => b.change - a.change || a.category.localeCompare(b.category))[0];
  return best ?? null;
}

/** Resumo do mês escolhido, calculado a partir dos registros de venda. */
export function buildOverview(sales: Sale[], month: string, recentLimit = 5): OverviewSummary {
  const previousMonth = shiftMonth(month, -1);
  const current = sales.filter((sale) => monthKeyOf(sale.date) === month);
  const previous = sales.filter((sale) => monthKeyOf(sale.date) === previousMonth);
  const revenue = current.reduce((sum, sale) => sum + revenueOf(sale), 0);
  const previousRevenue = previous.reduce((sum, sale) => sum + revenueOf(sale), 0);
  const pieces = current.reduce((sum, sale) => sum + sale.quantity, 0);

  const currentGroups = byCategory(current);
  const previousGroups = byCategory(previous);
  const topCategory = pickTopCategory([...currentGroups].map(([category, group]) => ({ category, pieces: group.pieces })));
  const fastestGrowth = pickFastestGrowth([...currentGroups].map(([category, group]) => ({
    category,
    change: percentChange(group.revenue, previousGroups.get(category)?.revenue ?? 0),
  })));

  const series = Array.from({ length: 6 }, (_, index) => {
    const key = shiftMonth(month, index - 5);
    const rows = sales.filter((sale) => monthKeyOf(sale.date) === key);
    return {
      month: key,
      label: shortMonthLabel(key),
      revenue: rows.reduce((sum, sale) => sum + revenueOf(sale), 0),
      pieces: rows.reduce((sum, sale) => sum + sale.quantity, 0),
    };
  });

  const recent = sales
    .filter((sale) => monthKeyOf(sale.date) <= month)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
    .slice(0, recentLimit);

  return {
    month,
    revenue,
    previousRevenue,
    revenueChange: percentChange(revenue, previousRevenue),
    pieces,
    topCategory,
    fastestGrowth,
    series,
    recent,
  };
}

/** Troca os números do mês pelos que o backend calculou em GET /api/indicadores. */
export function applyIndicadores(summary: OverviewSummary, data: IndicadoresResponse): OverviewSummary {
  const previousRevenue = data.faturamentoTotalAnterior ?? summary.previousRevenue;
  const categorias = data.categorias ?? [];
  return {
    ...summary,
    revenue: data.faturamentoTotal,
    previousRevenue,
    revenueChange: percentChange(data.faturamentoTotal, previousRevenue),
    pieces: data.pecasVendidas,
    topCategory: pickTopCategory(categorias.map((item) => ({ category: item.categoria, pieces: item.pecasVendidas ?? 0 }))),
    fastestGrowth: pickFastestGrowth(categorias.map((item) => ({
      category: item.categoria,
      change: typeof item.variacaoPercentual === 'number'
        ? item.variacaoPercentual
        : percentChange(item.faturamento, item.faturamentoAnterior ?? 0),
    }))),
  };
}

export function formatPercent(value: number): string {
  const rounded = Math.round(value);
  return `${rounded > 0 ? '+' : ''}${rounded}%`;
}

export function formatAxisValue(value: number): string {
  if (Math.abs(value) >= 1000) return `${Math.round(value / 1000)}k`;
  return String(Math.round(value));
}
