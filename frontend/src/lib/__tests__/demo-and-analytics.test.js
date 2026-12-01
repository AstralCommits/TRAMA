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

describe("dados de demonstração guardados num mês anterior", () => {
  it("refaz as vendas de exemplo para o mês atual e mantém as vendas cadastradas", async () => {
    const { refreshDemoData } = await import("@/lib/demoStore");
    const { currentMonthKey } = await import("@/lib/format");
    const old = buildDemoData();
    const stale = {
      ...old,
      generated_month: "2000-01",
      sales: [
        ...old.sales.map((sale) => ({ ...sale, date: `2000-01-${sale.date.slice(8)}` })),
        { id: "minha", product_id: "p-1", quantity: 1, total: 10, date: "2000-01-05", source: "manual" },
      ],
    };
    const fresh = refreshDemoData(stale);
    expect(fresh.generated_month).toBe(currentMonthKey());
    expect(fresh.sales.some((sale) => sale.id === "minha")).toBe(true);
    const result = kpis(fresh.sales, fresh.products);
    expect(result.revenue).toBeGreaterThan(0);
    expect(result.series.every((month) => month.revenue > 0)).toBe(true);
    expect(refreshDemoData(fresh)).toBe(fresh);
  });
});

describe("consistência entre as telas", () => {
  it("as vendas saem da mais recente para a mais antiga, misturando as peças do mesmo dia", async () => {
    const { sortSalesByRecency } = await import("@/lib/format");
    const data = buildDemoData();
    const sorted = sortSalesByRecency(data.sales);
    for (let i = 1; i < sorted.length; i += 1) {
      const prev = sorted[i - 1];
      const cur = sorted[i];
      expect(prev.date >= cur.date).toBe(true);
      if (prev.date === cur.date) expect(prev.created_date >= cur.created_date).toBe(true);
    }
    const nova = { id: "nova", date: sorted[0].date, created_date: "9999-12-31T00:00:00.000Z" };
    expect(sortSalesByRecency([...sorted, nova])[0].id).toBe("nova");
    const firstDay = sorted.filter((sale) => sale.date === sorted[sorted.length - 1].date);
    expect(new Set(firstDay.map((sale) => sale.product_id)).size).toBeGreaterThan(1);
  });

  it("início, catálogo e assistente apontam o mesmo mais vendido do mês", async () => {
    const { topSeller, assistantAnswer } = await import("@/lib/analytics");
    const data = buildDemoData();
    const top = topSeller(productStats(data.sales, data.products));
    expect(top).not.toBeNull();
    expect(kpis(data.sales, data.products).topProduct.id).toBe(top.id);
    const answer = assistantAnswer("Qual foi meu produto mais vendido?", data);
    expect(answer.summary).toContain(top.name);
  });

  it("o assistente encontra os dois meses de dados para sugerir a produção", async () => {
    const { assistantAnswer } = await import("@/lib/analytics");
    const data = buildDemoData();
    const answer = assistantAnswer("O que devo produzir este mês?", data);
    expect(answer.summary).toMatch(/^Produza mais/);
    expect(answer.bullets.join(" ")).not.toMatch(/Ainda não há/);
  });

  it("as tendências da demo seguem o mercado: tricô sobe e vestido cai todo mês", () => {
    const data = buildDemoData();
    const stats = productStats(data.sales, data.products);
    const byName = new Map(stats.map((item) => [item.name, item]));
    expect(byName.get("Conjunto Tricô Verão").growth).toBeGreaterThan(0);
    expect(byName.get("Vestido Midi Canelado").growth).toBeLessThan(0);
    const series = monthlySeries(data.sales, 6);
    expect(series.every((month) => month.revenue > 0)).toBe(true);
  });
});

describe("demonstração com altas e quedas em todos os meses do seletor", () => {
  it("cada um dos três últimos meses tem várias peças em queda e várias em alta", async () => {
    const { lastMonthKeys } = await import("@/lib/format");
    const data = buildDemoData();
    for (const key of lastMonthKeys(3)) {
      const stats = productStats(data.sales, data.products, key);
      expect(stats.filter((item) => item.growth < 0).length).toBeGreaterThanOrEqual(4);
      expect(stats.filter((item) => item.growth > 0).length).toBeGreaterThanOrEqual(4);
    }
  });
});

describe("estoque e produção", () => {
  it("abaixo do mínimo é menos que o mínimo, igual no estoque, nos alertas e no assistente", async () => {
    const { isLowStock, stockStatus } = await import("@/lib/analytics");
    expect(isLowStock({ quantity: 9, min_quantity: 10 })).toBe(true);
    expect(isLowStock({ quantity: 10, min_quantity: 10 })).toBe(false);
    expect(stockStatus({ quantity: 10, min_quantity: 10 }).id).toBe("proximo");
  });

  it("ordem com prazo hoje ainda não está atrasada", async () => {
    const { isLateOrder } = await import("@/lib/analytics");
    expect(isLateOrder({ status: "em_producao", due_date: "2026-12-01" }, "2026-12-01")).toBe(false);
    expect(isLateOrder({ status: "em_producao", due_date: "2026-11-30" }, "2026-12-01")).toBe(true);
    expect(isLateOrder({ status: "concluido", due_date: "2026-11-30" }, "2026-12-01")).toBe(false);
  });
});

describe("gráficos da demonstração", () => {
  it("o faturamento total cresce mês a mês nos seis meses", () => {
    const data = buildDemoData();
    const series = monthlySeries(data.sales, 6);
    for (let i = 1; i < series.length; i += 1) expect(series[i].revenue).toBeGreaterThan(series[i - 1].revenue);
  });
});
