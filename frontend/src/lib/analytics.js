import {
  brl,
  brlShort,
  currentMonthKey,
  lastMonthKeys,
  monthKeyOf,
  monthLabelOf,
  monthLongOf,
  num,
  pctLabel,
} from "./format";
import { CITIES, CHANNELS, MARKET_TRENDS as TREND_CATALOG } from "./demoStore";

export { brl, brlShort, num, pctLabel, monthLabelOf, monthLongOf, currentMonthKey, lastMonthKeys, CITIES, CHANNELS, TREND_CATALOG };

export const MARKET_TRENDS = {
  source: "Observatório TRAMA do Agreste",
  window: "Últimos 30 dias",
  categories: TREND_CATALOG.map((item) => ({ name: item.name, growth: item.growth, note: item.note })),
};

/* ---------------- estoque e produção ---------------- */

// Mesma regra no estoque, nos alertas e no assistente: abaixo do mínimo é menos que o mínimo.
export function stockStatus(item) {
  const quantity = Number(item.quantity) || 0;
  const min = Number(item.min_quantity) || 0;
  if (quantity < min) return { id: "baixo", label: "Abaixo do mínimo", tone: "danger" };
  if (min > 0 && quantity <= min * 1.2) return { id: "proximo", label: "Próximo do mínimo", tone: "warning" };
  return { id: "regular", label: "Regular", tone: "success" };
}

export const isLowStock = (item) => stockStatus(item).id === "baixo";

// Atrasada é a ordem não concluída cujo prazo já passou (o prazo de hoje ainda não conta).
export const isLateOrder = (order, today) => order.status !== "concluido" && Boolean(order.due_date) && order.due_date < today;

/* ---------------- períodos ---------------- */

export function monthOptions(count = 3) {
  return lastMonthKeys(count).reverse();
}

export function previousMonthKey(key) {
  const [year, month] = String(key).split("-").map(Number);
  const d = new Date(year, month - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function salesInMonth(sales, key) {
  return sales.filter((sale) => monthKeyOf(sale.date) === key);
}

export function monthTotals(sales, key) {
  const rows = salesInMonth(sales, key);
  const revenue = rows.reduce((sum, sale) => sum + (Number(sale.total) || 0), 0);
  const pieces = rows.reduce((sum, sale) => sum + (Number(sale.quantity) || 0), 0);
  return { key, revenue, pieces, count: rows.length, avgTicket: pieces ? revenue / pieces : 0 };
}

export function variation(current, previous) {
  if (!previous) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
}

export function groupBy(sales, field, fallback = "Não informado") {
  const map = new Map();
  sales.forEach((sale) => {
    const label = sale[field] || fallback;
    if (!map.has(label)) map.set(label, { label, revenue: 0, pieces: 0 });
    const row = map.get(label);
    row.revenue += Number(sale.total) || 0;
    row.pieces += Number(sale.quantity) || 0;
  });
  return [...map.values()].sort((a, b) => b.revenue - a.revenue);
}

export function categoryShares(sales, key) {
  const rows = groupBy(salesInMonth(sales, key), "category", "Sem categoria");
  const total = rows.reduce((sum, row) => sum + row.revenue, 0);
  return rows.map((row) => ({ ...row, share: total ? (row.revenue / total) * 100 : 0 }));
}

export function topProducts(sales, products, key, limit = 5) {
  const stats = productStats(sales, products, key).filter((item) => item.current > 0);
  return stats.sort((a, b) => b.current - a.current).slice(0, limit);
}

// "Mais vendido" em toda a TRAMA: a peça com mais peças vendidas no mês (desempate pelo faturamento).
export function topSeller(stats) {
  return (
    [...stats]
      .filter((item) => item.currentQty > 0)
      .sort((a, b) => b.currentQty - a.currentQty || b.current - a.current)[0] || null
  );
}

// A peça que mais cresceu do mês anterior para o mês escolhido.
export function fastestGrowing(stats) {
  return (
    [...stats]
      .filter((item) => item.previous > 0 && item.current > item.previous)
      .sort((a, b) => b.growth - a.growth)[0] || null
  );
}

export function monthSynthesis(sales, key, products) {
  const totals = monthTotals(sales, key);
  const previous = monthTotals(sales, previousMonthKey(key));
  const delta = variation(totals.revenue, previous.revenue);
  const categories = categoryShares(sales, key);
  const leader = categories[0];
  const top = topProducts(sales, products, key, 1)[0];
  if (!totals.revenue) return "Ainda não há vendas registradas neste mês.";
  const direction = delta >= 0 ? "subiu" : "caiu";
  const base = `Seu faturamento ${direction} ${Math.abs(Math.round(delta))}% em relação a ${monthLongOf(previousMonthKey(key))}`;
  const driver = leader ? `, puxado por ${leader.label.toLowerCase()}` : "";
  const best = top ? ` A peça que mais faturou foi ${top.name}.` : "";
  return `${base}${driver}.${best}`;
}

/* ---------------- séries ---------------- */

export function monthlySeries(sales, count = 6) {
  const keys = lastMonthKeys(count);
  const map = new Map(keys.map((key) => [key, { key, label: monthLabelOf(key), revenue: 0, pieces: 0 }]));
  sales.forEach((sale) => {
    const row = map.get(monthKeyOf(sale.date));
    if (!row) return;
    row.revenue += Number(sale.total) || 0;
    row.pieces += Number(sale.quantity) || 0;
  });
  return keys.map((key) => map.get(key));
}

// Números de cada peça: total do histórico (qty, revenue) e do mês escolhido comparado ao
// mês anterior (current/previous em R$, currentQty/previousQty em peças). Por padrão, o mês atual.
export function productStats(sales, products, key = currentMonthKey()) {
  const current = key;
  const previous = previousMonthKey(key);
  const map = new Map(
    products.map((product) => [
      product.id,
      {
        id: product.id,
        name: product.name,
        category: product.category,
        photos: product.photos || [],
        price: Number(product.price) || 0,
        sizes: product.sizes || [],
        tags: product.tags || [],
        qty: 0,
        revenue: 0,
        current: 0,
        previous: 0,
        currentQty: 0,
        previousQty: 0,
        lastSale: null,
      },
    ])
  );

  sales.forEach((sale) => {
    const stat = map.get(sale.product_id);
    if (!stat) return;
    const total = Number(sale.total) || 0;
    stat.qty += Number(sale.quantity) || 0;
    stat.revenue += total;
    const saleMonth = monthKeyOf(sale.date);
    if (saleMonth === current) {
      stat.current += total;
      stat.currentQty += Number(sale.quantity) || 0;
    }
    if (saleMonth === previous) {
      stat.previous += total;
      stat.previousQty += Number(sale.quantity) || 0;
    }
    if (!stat.lastSale || sale.date > stat.lastSale) stat.lastSale = sale.date;
  });

  return [...map.values()].map((stat) => ({
    ...stat,
    avgPrice: stat.qty ? stat.revenue / stat.qty : stat.price,
    growth:
      stat.previous > 0
        ? ((stat.current - stat.previous) / stat.previous) * 100
        : stat.current > 0
          ? 100
          : 0,
  }));
}

export function kpis(sales, products) {
  const series = monthlySeries(sales, 6);
  const thisMonth = series[series.length - 1];
  const prevMonth = series[series.length - 2];
  const stats = productStats(sales, products);
  const topProduct = topSeller(stats);
  const fastest = fastestGrowing(stats) || topProduct;

  const revenue = thisMonth?.revenue || 0;
  const pieces = thisMonth?.pieces || 0;
  const delta = prevMonth?.revenue ? ((revenue - prevMonth.revenue) / prevMonth.revenue) * 100 : 0;

  return {
    series,
    revenue,
    pieces,
    avgPrice: pieces ? revenue / pieces : 0,
    delta,
    topProduct,
    fastestGrowing: fastest,
    totalRevenue: stats.reduce((sum, item) => sum + item.revenue, 0),
    totalPieces: stats.reduce((sum, item) => sum + item.qty, 0),
    monthKey: currentMonthKey(),
  };
}

const BENCHMARK = [
  [4000, 18],
  [8000, 32],
  [12000, 44],
  [16000, 55],
  [22000, 66],
  [30000, 78],
  [45000, 88],
  [70000, 95],
  [120000, 99],
];

export function regionPercentile(revenue) {
  const value = Number(revenue) || 0;
  if (value <= BENCHMARK[0][0]) return BENCHMARK[0][1];
  for (let i = 1; i < BENCHMARK.length; i += 1) {
    const [x1, y1] = BENCHMARK[i - 1];
    const [x2, y2] = BENCHMARK[i];
    if (value <= x2) {
      const ratio = (value - x1) / (x2 - x1);
      return Math.round(y1 + ratio * (y2 - y1));
    }
  }
  return 99;
}

export const PARTNER_BENCHMARK = [
  { size: "Pequena", city: "Toritama", revenue: 18400 },
  { size: "Pequena", city: "Santa Cruz do Capibaribe", revenue: 15200 },
  { size: "Média", city: "Caruaru", revenue: 32600 },
  { size: "Média", city: "Toritama", revenue: 28900 },
  { size: "Pequena", city: "Caruaru", revenue: 12100 },
];

/* ---------------- assistente ---------------- */

const MONTH_NAMES = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

const normalize = (text = "") =>
  String(text)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

function detectMonth(text) {
  const clean = normalize(text);
  const index = MONTH_NAMES.findIndex((name) => clean.includes(normalize(name)));
  if (index < 0) return null;
  const now = new Date();
  let year = now.getFullYear();
  if (index > now.getMonth()) year -= 1;
  return `${year}-${String(index + 1).padStart(2, "0")}`;
}

const DEFAULT_SUGGESTIONS = [
  "Qual foi meu produto mais vendido?",
  "O que devo produzir este mês?",
  "Qual cidade mais compra de mim?",
];

function answerRevenue(sales, key, scopeLabel) {
  const totals = monthTotals(sales, key);
  const previous = monthTotals(sales, previousMonthKey(key));
  const delta = variation(totals.revenue, previous.revenue);
  if (!totals.revenue) {
    return {
      summary: `Não encontrei vendas em ${monthLongOf(key)}.`,
      bullets: ["Cadastre as vendas do mês para eu calcular os números."],
      action: { label: "Cadastrar venda", to: "/app/vendas" },
      followUps: DEFAULT_SUGGESTIONS,
    };
  }
  return {
    summary: `Em ${monthLongOf(key)} você faturou ${brl(totals.revenue)}.`,
    bullets: [
      `${num(totals.pieces)} peças vendidas, com ticket médio de ${brl(totals.avgTicket)}.`,
      delta >= 0
        ? `Está ${pctLabel(delta)} acima de ${monthLongOf(previousMonthKey(key))}.`
        : `Está ${pctLabel(delta)} abaixo de ${monthLongOf(previousMonthKey(key))}.`,
      scopeLabel || null,
    ].filter(Boolean),
    action: { label: "Ver indicadores", to: "/app/indicadores" },
    followUps: ["Qual foi meu produto mais vendido?", "Qual cidade mais compra de mim?"],
  };
}

export function assistantAnswer(question, ctx) {
  const { sales = [], products = [], inventory = [] } = ctx || {};
  const text = normalize(question);
  const month = detectMonth(question) || currentMonthKey();
  const scoped = salesInMonth(sales, month);
  const stats = productStats(sales, products, month);

  const has = (...words) => words.some((word) => text.includes(normalize(word)));

  if (!sales.length) {
    return {
      summary: "Ainda não tenho vendas para analisar.",
      bullets: ["Cadastre a primeira venda e eu já começo a responder com os seus números."],
      action: { label: "Cadastrar venda", to: "/app/vendas" },
      followUps: DEFAULT_SUGGESTIONS,
    };
  }

  if (has("mais vendid", "mais vendeu", "top", "campe")) {
    const top = topSeller(stats);
    if (!top) {
      return {
        summary: `Não encontrei vendas em ${monthLongOf(month)}.`,
        bullets: ["Escolha outro mês ou cadastre as vendas desse período."],
        followUps: DEFAULT_SUGGESTIONS,
      };
    }
    return {
      summary: `O produto mais vendido em ${monthLongOf(month)} foi ${top.name}.`,
      bullets: [
        `Foram ${num(top.currentQty)} peças, somando ${brl(top.current)}.`,
        `Preço médio de ${brl(top.current / top.currentQty)} por peça.`,
      ],
      action: { label: "Ver no catálogo", to: "/app/catalogo" },
      followUps: ["Qual cidade mais compra de mim?", "O que devo produzir este mês?"],
    };
  }

  if (has("cidade", "onde vend", "regiao", "região")) {
    const rows = groupBy(scoped, "city");
    if (!rows.length) {
      return { summary: `Não encontrei vendas em ${monthLongOf(month)}.`, bullets: [], followUps: DEFAULT_SUGGESTIONS };
    }
    return {
      summary: `${rows[0].label} é a cidade que mais compra de você em ${monthLongOf(month)}.`,
      bullets: rows.slice(0, 3).map((row) => `${row.label}: ${brl(row.revenue)} em ${num(row.pieces)} peças.`),
      action: { label: "Ver indicadores", to: "/app/indicadores" },
      followUps: ["Qual categoria vende mais?", "Qual foi meu produto mais vendido?"],
    };
  }

  if (has("categoria", "linha")) {
    const rows = categoryShares(sales, month);
    if (!rows.length) {
      return { summary: `Não encontrei vendas em ${monthLongOf(month)}.`, bullets: [], followUps: DEFAULT_SUGGESTIONS };
    }
    return {
      summary: `${rows[0].label} é a categoria que mais fatura em ${monthLongOf(month)}.`,
      bullets: rows.slice(0, 3).map((row) => `${row.label}: ${brl(row.revenue)} (${Math.round(row.share)}% do total).`),
      action: { label: "Ver indicadores", to: "/app/indicadores" },
      followUps: ["Qual foi meu produto mais vendido?", "O que devo produzir este mês?"],
    };
  }

  if (has("estoque", "acabando", "falta")) {
    const low = inventory.filter(isLowStock);
    if (!low.length) {
      return {
        summary: "Nenhum item do estoque está abaixo do mínimo.",
        bullets: ["Seu estoque está regular hoje."],
        action: { label: "Ver estoque", to: "/app/estoque" },
        followUps: ["O que devo produzir este mês?", "Qual foi meu produto mais vendido?"],
      };
    }
    return {
      summary: `${low.length} ${low.length === 1 ? "item está" : "itens estão"} abaixo do mínimo.`,
      bullets: low.slice(0, 4).map((item) => `${item.product_name}: ${num(item.quantity)} em estoque (mínimo ${num(item.min_quantity)}).`),
      action: { label: "Ver estoque", to: "/app/estoque" },
      followUps: ["O que devo produzir este mês?", "Qual categoria vende mais?"],
    };
  }

  if (has("cresceu", "cresc", "subiu", "em alta", "aument")) {
    const rising = fastestGrowing(stats);
    if (!rising) {
      return {
        summary: `Não encontrei uma peça em crescimento em ${monthLongOf(month)}.`,
        bullets: ["Preciso de vendas em dois meses seguidos para comparar."],
        action: { label: "Ver tendências", to: "/app/tendencias" },
        followUps: DEFAULT_SUGGESTIONS,
      };
    }
    return {
      summary: `${rising.name} é a peça que mais cresceu em ${monthLongOf(month)}.`,
      bullets: [
        `Cresceu ${pctLabel(rising.growth)} em relação a ${monthLongOf(previousMonthKey(month))}.`,
        `Faturou ${brl(rising.current)} em ${monthLongOf(month)}.`,
      ],
      action: { label: "Ver tendências", to: "/app/tendencias" },
      followUps: ["O que devo produzir este mês?", "Qual foi meu produto mais vendido?"],
    };
  }

  if (has("caiu", "queda", "diminui")) {
    const falling = stats
      .filter((item) => item.previous > 0 && item.current < item.previous)
      .sort((a, b) => a.growth - b.growth)[0];
    if (!falling) {
      return {
        summary: `Nenhuma peça em queda em ${monthLongOf(month)}.`,
        bullets: ["Bom sinal: o mix está estável."],
        action: { label: "Ver tendências", to: "/app/tendencias" },
        followUps: DEFAULT_SUGGESTIONS,
      };
    }
    return {
      summary: `${falling.name} caiu ${pctLabel(falling.growth)} em ${monthLongOf(month)}.`,
      bullets: ["Vale segurar a produção dessa peça e testar outra cor."],
      action: { label: "Ver tendências", to: "/app/tendencias" },
      followUps: ["O que devo produzir este mês?", "O que está em alta no mercado?"],
    };
  }

  if (has("ticket", "preco medio", "preço medio")) {
    const totals = monthTotals(sales, month);
    return {
      summary: `Seu ticket médio em ${monthLongOf(month)} é ${brl(totals.avgTicket)}.`,
      bullets: [
        `${num(totals.pieces)} peças vendidas no período.`,
        "Ticket médio é o faturamento dividido pelas peças vendidas.",
      ],
      action: { label: "Ver indicadores", to: "/app/indicadores" },
      followUps: ["Qual categoria vende mais?", "Qual foi meu produto mais vendido?"],
    };
  }

  if (has("mercado", "tendencia", "tendências")) {
    return {
      summary: `${TREND_CATALOG[0].name} lidera as tendências do mercado.`,
      bullets: TREND_CATALOG.slice(0, 3).map((item) => `${item.name}: ${pctLabel(item.growth)} — ${item.note}`),
      action: { label: "Ver tendências do mercado", to: "/app/tendencias" },
      followUps: ["O que devo produzir este mês?", "Qual categoria vende mais?"],
    };
  }

  if (has("produzir", "producao", "produção", "fabricar")) {
    const rising = fastestGrowing(stats);
    const hasPrevious = stats.some((item) => item.previous > 0);
    const low = inventory.filter(isLowStock);
    return {
      summary: rising
        ? `Produza mais ${rising.name.toLowerCase()} neste mês.`
        : "Mantenha o mix atual e acompanhe as próximas semanas.",
      bullets: [
        rising
          ? `${rising.name} cresceu ${pctLabel(rising.growth)} em relação a ${monthLongOf(previousMonthKey(month))}.`
          : hasPrevious
            ? "Nenhuma peça cresceu em relação ao mês passado."
            : "Ainda não há dois meses de vendas para comparar.",
        low.length ? `${low[0].product_name} está abaixo do estoque mínimo.` : "Nenhum item abaixo do mínimo no estoque.",
        `${TREND_CATALOG[0].name} está em alta no mercado do Agreste.`,
      ],
      action: { label: "Ver tendências", to: "/app/tendencias" },
      followUps: ["Qual foi meu produto mais vendido?", "O que está em alta no mercado?"],
    };
  }

  if (has("vend", "fatura", "quanto", "resumo", "mes", "mês")) {
    return answerRevenue(sales, month);
  }

  const top = topSeller(stats);
  return {
    summary: "Ainda não sei responder isso com os seus dados.",
    bullets: [
      top ? `Neste mês, o mais vendido é ${top.name}.` : "Ainda não há vendas neste mês.",
      "Tente perguntar sobre vendas, produto mais vendido, cidade, categoria, estoque ou produção.",
    ],
    action: { label: "Ver início", to: "/app" },
    followUps: DEFAULT_SUGGESTIONS,
  };
}