import { describe, expect, it } from 'vitest';
import type { Sale } from '@/data/demo';
import { applyIndicadores, availableMonths, buildOverview, formatAxisValue, formatPercent, shareByCategory, shiftMonth, shortMonthLabel } from '@/utils/overview';

const sale = (id: number, date: string, category: string, quantity: number, revenue: number): Sale => ({
  id, product: `Lançamento ${id}`, category, quantity, price: revenue / quantity, revenue, date,
});

const vendas: Sale[] = [
  sale(1, '2026-10-01', 'Jeans', 100, 10000),
  sale(2, '2026-10-01', 'Malha', 50, 2000),
  sale(3, '2026-11-01', 'Jeans', 80, 9000),
  sale(4, '2026-11-01', 'Malha', 120, 4000),
  sale(5, '2026-11-01', 'Moda praia', 10, 900),
  sale(6, '2026-06-01', 'Jeans', 10, 500),
];

describe('resumo da visão geral', () => {
  it('soma o mês escolhido e compara com o mês anterior', () => {
    const resumo = buildOverview(vendas, '2026-11');
    expect(resumo.revenue).toBe(13900);
    expect(resumo.previousRevenue).toBe(12000);
    expect(resumo.revenueChange).toBeCloseTo(15.83, 1);
    expect(resumo.pieces).toBe(210);
    expect(resumo.piecesChange).toBe(40);
  });

  it('divide o faturamento do mês por categoria', () => {
    const resumo = buildOverview(vendas, '2026-11');
    expect(resumo.categoryShare.map((item) => item.category)).toEqual(['Jeans', 'Malha', 'Moda praia']);
    expect(resumo.categoryShare[0].share).toBeCloseTo(64.75, 1);
  });

  it('junta o que passa das três maiores categorias em Outras', () => {
    const fatias = shareByCategory([
      { category: 'A', revenue: 50 }, { category: 'B', revenue: 30 }, { category: 'C', revenue: 10 },
      { category: 'D', revenue: 6 }, { category: 'E', revenue: 4 }, { category: 'F', revenue: 0 },
    ]);
    expect(fatias.map((item) => [item.category, item.share])).toEqual([['A', 50], ['B', 30], ['C', 10], ['Outras', 10]]);
    expect(shareByCategory([])).toEqual([]);
  });

  it('aponta a categoria que mais vendeu peças e a que mais cresceu', () => {
    const resumo = buildOverview(vendas, '2026-11');
    expect(resumo.topCategory).toEqual({ category: 'Malha', pieces: 120 });
    expect(resumo.fastestGrowth).toEqual({ category: 'Malha', change: 100 });
  });

  it('não inventa crescimento quando não há mês anterior', () => {
    const resumo = buildOverview(vendas, '2026-06');
    expect(resumo.revenueChange).toBeNull();
    expect(resumo.fastestGrowth).toBeNull();
  });

  it('monta seis meses de faturamento, com zero nos meses sem venda', () => {
    const resumo = buildOverview(vendas, '2026-11');
    expect(resumo.series.map((ponto) => ponto.label)).toEqual(['jun/26', 'jul/26', 'ago/26', 'set/26', 'out/26', 'nov/26']);
    expect(resumo.series.map((ponto) => ponto.revenue)).toEqual([500, 0, 0, 0, 12000, 13900]);
  });

  it('lista as últimas vendas até o mês escolhido, das mais novas para as mais antigas', () => {
    const resumo = buildOverview(vendas, '2026-10', 3);
    expect(resumo.recent.map((item) => item.id)).toEqual([2, 1, 6]);
  });

  it('usa os números de GET /api/indicadores quando a API responde', () => {
    const resumo = applyIndicadores(buildOverview(vendas, '2026-11'), {
      faturamentoTotal: 20000,
      pecasVendidas: 300,
      faturamentoTotalAnterior: 16000,
      categorias: [
        { categoria: 'Jeans', faturamento: 12000, pecasVendidas: 100, variacaoPercentual: 10 },
        { categoria: 'Malha', faturamento: 8000, pecasVendidas: 200, faturamentoAnterior: 4000 },
      ],
    });
    expect(resumo.revenue).toBe(20000);
    expect(resumo.revenueChange).toBe(25);
    expect(resumo.pieces).toBe(300);
    expect(resumo.categoryShare.map((item) => item.category)).toEqual(['Jeans', 'Malha']);
    expect(resumo.topCategory).toEqual({ category: 'Malha', pieces: 200 });
    expect(resumo.fastestGrowth).toEqual({ category: 'Malha', change: 100 });
  });
});

describe('formatos', () => {
  it('formata meses, porcentagens e eixos', () => {
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
    expect(shortMonthLabel('2026-03')).toBe('mar/26');
    expect(formatPercent(7.4)).toBe('+7%');
    expect(formatPercent(-11.6)).toBe('-12%');
    expect(formatAxisValue(21526.5)).toBe('22k');
    expect(availableMonths(vendas)).toEqual(['2026-11', '2026-10', '2026-06']);
  });
});
