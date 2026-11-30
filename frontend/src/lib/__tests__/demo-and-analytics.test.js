import { describe, expect, it } from "vitest";
import { buildDemoData, MARKET_TRENDS } from "@/lib/demoStore";
import { kpis, monthlySeries, productStats, variation } from "@/lib/analytics";

describe("dados de demonstração", () => {
  const data = buildDemoData();

  it("tem produtos com foto local e vendas ligadas a produtos que existem", () => {
    expect(data.products.length).toBeGreaterThan(5);
    const ids = new Set(data.products.map((product) => product.id));
    for (const product of data.products) expect(product.photos[0]).toMatch(/^\/img\/[a-f0-9]{32}\.jpg$/);
    for (const sale of data.sales.slice(0, 200)) expect(ids.has(sale.product_id)).toBe(true);
  });

  it("as tendências de mercado usam fotos que estão em public/img", () => {
    for (const trend of MARKET_TRENDS) expect(trend.photo).toMatch(/^\/img\//);
  });

  it("calcula indicadores coerentes", () => {
    const result = kpis(data.sales, data.products);
    expect(result.series).toHaveLength(6);
    expect(result.revenue).toBeGreaterThan(0);
    expect(result.avgPrice).toBeCloseTo(result.revenue / result.pieces, 6);
    const stats = productStats(data.sales, data.products);
    expect(stats.reduce((sum, item) => sum + item.revenue, 0)).toBeCloseTo(result.totalRevenue, 6);
    expect(monthlySeries(data.sales, 3)).toHaveLength(3);
  });

  it("variação não divide por zero", () => {
    expect(Number.isFinite(variation(10, 0))).toBe(true);
    expect(variation(110, 100)).toBeCloseTo(10, 6);
  });
});
