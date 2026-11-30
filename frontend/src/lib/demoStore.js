const SESSION_KEY = "trama.demo.session";
const DATA_KEY = "trama.demo.data.v2-previa";

const IMG = "/img/";
const photo = (id) => `${IMG}${id}.jpg`;

export const DEMO_COMPANY = {
  name: "Confecção Boa Trama",
  city: "Santa Cruz do Capibaribe",
  cnpj: "12.345.678/0001-90",
  segment: "Moda feminina",
  phone: "(81) 99812-4477",
  access_code: "FIO-4821",
  share_enabled: false,
};

export const DEMO_TEAM = [
  { name: "Maria Silva", email: "maria@boatrama.com.br", role: "Administrador", area: "Tudo" },
  { name: "João Pereira", email: "joao@boatrama.com.br", role: "Responsável por setor", area: "Vendas" },
  { name: "Ana Costa", email: "ana@boatrama.com.br", role: "Funcionário", area: "Catálogo" },
];

export const CITIES = ["Santa Cruz do Capibaribe", "Toritama", "Caruaru", "Recife", "Outras cidades"];
export const CHANNELS = ["Feira", "Loja", "WhatsApp", "Atacado"];

const PRODUCTS = [
  {
    name: "Short Jeans Cintura Alta",
    category: "Shorts",
    tags: ["Short jeans", "Cintura alta"],
    sizes: ["P", "M", "G", "GG"],
    price: 89.9,
    cost: 38.5,
    quantity: 46,
    min_quantity: 20,
    weight: 1.35,
    photo: photo("6d78edc10eecc2f36390cabb27e87c5e"),
  },
  {
    name: "Short Alfaiataria Preto",
    category: "Shorts",
    tags: ["Short alfaiataria", "Festa"],
    sizes: ["P", "M", "G"],
    price: 79.9,
    cost: 32,
    quantity: 9,
    min_quantity: 15,
    weight: 0.9,
    photo: photo("2a93af33e6b8268efea2d5101cc93f76"),
  },
  {
    name: "Short Moletom Cinza",
    category: "Shorts",
    tags: ["Short moletom", "Dia a dia"],
    sizes: ["P", "M", "G", "GG"],
    price: 69.9,
    cost: 26,
    quantity: 31,
    min_quantity: 15,
    weight: 0.7,
    photo: photo("2a49d84fee7f1a8ccda2104f7995237c"),
  },
  {
    name: "Camiseta Básica Branca",
    category: "Camisetas",
    tags: ["Básica", "Algodão"],
    sizes: ["P", "M", "G", "GG"],
    price: 39.9,
    cost: 14.5,
    quantity: 84,
    min_quantity: 30,
    weight: 1.2,
    photo: photo("b866af33a8c9316fce40ec729dde9511"),
  },
  {
    name: "Cropped Moletom Off White",
    category: "Moletons",
    tags: ["Cropped", "Moletom"],
    sizes: ["P", "M", "G"],
    price: 89.9,
    cost: 36,
    quantity: 12,
    min_quantity: 12,
    weight: 1.0,
    photo: photo("4dd647f8e2600a7842d26861e1505bdd"),
  },
  {
    name: "Calça Jogger Jeans",
    category: "Calças",
    tags: ["Jogger", "Jeans"],
    sizes: ["P", "M", "G", "GG"],
    price: 129.9,
    cost: 52,
    quantity: 22,
    min_quantity: 12,
    weight: 0.8,
    photo: photo("290e70fb18e2e753719bd153a7a7e101"),
  },
  {
    name: "Conjunto Tricô Verão",
    category: "Conjuntos",
    tags: ["Tricô", "Verão"],
    sizes: ["P", "M", "G"],
    price: 149.9,
    cost: 61,
    quantity: 6,
    min_quantity: 10,
    weight: 0.55,
    photo: photo("9c560937ebc8a7a4c77f221b951973bd"),
  },
  {
    name: "Vestido Midi Canelado",
    category: "Vestidos",
    tags: ["Canelado", "Midi"],
    sizes: ["P", "M", "G"],
    price: 119.9,
    cost: 48,
    quantity: 18,
    min_quantity: 10,
    weight: 0.6,
    photo: photo("8f1871d0f7a990b9e0a07c977ad80422"),
  },
  {
    name: "Blusa Manga Bufante",
    category: "Blusas",
    tags: ["Manga bufante", "Festa"],
    sizes: ["P", "M", "G"],
    price: 94.9,
    cost: 37,
    quantity: 14,
    min_quantity: 10,
    weight: 0.65,
    photo: photo("13c788329ebc94a734e5f9dc322932fc"),
  },
  {
    name: "Saia Jeans Midi",
    category: "Saias",
    tags: ["Jeans", "Midi"],
    sizes: ["P", "M", "G"],
    price: 109.9,
    cost: 44,
    quantity: 8,
    min_quantity: 12,
    weight: 0.75,
    photo: photo("392240f3d5038ad4e8d8adcb53acd4e2"),
  },
];

export const MARKET_TRENDS = [
  {
    id: "moda-praia",
    name: "Moda praia",
    category: "Verão",
    growth: 34,
    status: "alta",
    note: "Alta procura nas feiras de Caruaru e Santa Cruz com a chegada do calor.",
    photo: photo("8bc49e0ecf0c8537fc43af13f3b51f99"),
    series: [12, 18, 22, 27, 31, 34],
  },
  {
    id: "short-jeans",
    name: "Short jeans",
    category: "Shorts",
    growth: 18,
    status: "alta",
    note: "Peça que não para de sair. Cintura alta vende melhor que cintura baixa.",
    photo: photo("6d78edc10eecc2f36390cabb27e87c5e"),
    series: [8, 10, 12, 14, 16, 18],
  },
  {
    id: "conjunto-trico",
    name: "Conjuntos de tricô",
    category: "Conjuntos",
    growth: 12,
    status: "alta",
    note: "Boa margem em peças de valor médio, procuradas por lojas de bairro.",
    photo: photo("9c560937ebc8a7a4c77f221b951973bd"),
    series: [4, 6, 7, 9, 10, 12],
  },
  {
    id: "moletom-leve",
    name: "Moletom leve",
    category: "Moletons",
    growth: 4,
    status: "estavel",
    note: "Saída constante no fim de tarde, sem grandes picos.",
    photo: photo("d0ad5f466669df0882eee225b3312a58"),
    series: [9, 10, 9, 11, 10, 11],
  },
  {
    id: "camiseta-basica",
    name: "Camiseta básica",
    category: "Camisetas",
    growth: 2,
    status: "estavel",
    note: "Volume alto e margem apertada. Vale como peça de giro.",
    photo: photo("b866af33a8c9316fce40ec729dde9511"),
    series: [16, 17, 16, 18, 17, 18],
  },
  {
    id: "vestido-longo",
    name: "Vestido longo",
    category: "Vestidos",
    growth: -6,
    status: "queda",
    note: "Demanda caindo nas feiras. Segure a produção e espere o fim do ano.",
    photo: photo("8f1871d0f7a990b9e0a07c977ad80422"),
    series: [14, 13, 12, 11, 10, 9],
  },
];


function isoDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function monthKey(dateStr) {
  return dateStr.slice(0, 7);
}

function buildSales(products) {
  const sales = [];
  const today = new Date();
  const months = [];
  for (let back = 5; back >= 0; back -= 1) {
    months.push(new Date(today.getFullYear(), today.getMonth() - back, 1));
  }

  months.forEach((monthStart, monthIndex) => {
    const monthNumber = monthStart.getMonth();
    const daysInMonth = new Date(monthStart.getFullYear(), monthNumber + 1, 0).getDate();
    const isCurrentMonth = monthIndex === months.length - 1;
    const lastDay = isCurrentMonth ? today.getDate() : daysInMonth;

    products.forEach((product, productIndex) => {
      const growth = 1 + monthIndex * 0.14;
      const base = Math.max(1, Math.round(product.weight * 7 * growth));
      const wobble = ((monthIndex * 7 + productIndex * 11) % 5) - 2;
      const count = Math.max(1, base + wobble);
      for (let i = 0; i < count; i += 1) {
        const day = 1 + ((monthIndex * 3 + productIndex * 7 + i * 5) % Math.max(lastDay, 1));
        const date = new Date(monthStart.getFullYear(), monthNumber, day);
        if (date > today) continue;
        const quantity = 1 + ((monthIndex + productIndex + i) % 4);
        sales.push({
          id: `s-${monthIndex}-${productIndex}-${i}`,
          product_id: products[productIndex].id,
          product_name: products[productIndex].name,
          category: products[productIndex].category,
          quantity,
          unit_price: products[productIndex].price,
          date: isoDate(date),
          total: Number((quantity * products[productIndex].price).toFixed(2)),
          city: CITIES[(monthIndex + productIndex + i) % CITIES.length],
          channel: CHANNELS[(productIndex + i) % CHANNELS.length],
          source: "exemplo",
        });
      }
    });
  });

  return sales.sort((a, b) => (a.date < b.date ? 1 : -1));
}

const CONTACTS = [
  { name: "Loja Bella Moda", type: "cliente", city: "Caruaru", phone: "(81) 99741-2200", notes: "Compra shorts e vestidos toda quinzena." },
  { name: "Atacado Riacho", type: "cliente", city: "Santa Cruz do Capibaribe", phone: "(81) 99622-1188", notes: "Pedidos grandes para revenda na feira." },
  { name: "Mercadinho da Moda", type: "cliente", city: "Toritama", phone: "(81) 99533-9044", notes: "Prefere camisetas básicas." },
  { name: "Juliana Alves", type: "cliente", city: "Recife", phone: "(81) 99110-3322", notes: "Compras por WhatsApp, entrega em Recife." },
  { name: "Tecidos Caruaru", type: "fornecedor", city: "Caruaru", phone: "(81) 99422-5511", notes: "Jeans e sarja. Entrega em 5 dias." },
  { name: "Fios do Agreste", type: "fornecedor", city: "Toritama", phone: "(81) 99388-7742", notes: "Malha e tricô, preço bom em rolo fechado." },
  { name: "Botões Santa Rita", type: "fornecedor", city: "Santa Cruz do Capibaribe", phone: "(81) 99244-8899", notes: "Aviação e botões. Retirada na loja." },
];

const PRODUCTION = [
  { product_name: "Short Jeans Cintura Alta", quantity: 120, status: "em_producao", notes: "Lavagem média, cós alto.", days: 4 },
  { product_name: "Conjunto Tricô Verão", quantity: 60, status: "a_produzir", notes: "Tons areia e oliva.", days: 9 },
  { product_name: "Camiseta Básica Branca", quantity: 200, status: "em_producao", notes: "Malha 30.1 penteada.", days: 6 },
  { product_name: "Vestido Midi Canelado", quantity: 45, status: "a_produzir", notes: "Terracota e preto.", days: 12 },
  { product_name: "Short Moletom Cinza", quantity: 80, status: "concluido", notes: "Entregue para a loja Bella Moda.", days: -3 },
];

function isoInDays(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return isoDate(d);
}

export function buildDemoData() {
  const products = PRODUCTS.map((product, index) => ({
    id: `p-${index + 1}`,
    name: product.name,
    category: product.category,
    tags: product.tags,
    sizes: product.sizes,
    price: product.price,
    description: `${product.name} confeccionada no Agreste, com tecido de qualidade e caimento confortável.`,
    photos: [product.photo],
    weight: product.weight,
    created_at: new Date().toISOString(),
  }));

  const inventory = PRODUCTS.map((product, index) => ({
    id: `i-${index + 1}`,
    product_id: `p-${index + 1}`,
    product_name: product.name,
    category: product.category,
    unit: "peça",
    cost: product.cost,
    quantity: product.quantity,
    min_quantity: product.min_quantity,
  }));

  const contacts = CONTACTS.map((contact, index) => ({ id: `c-${index + 1}`, ...contact }));

  const production = PRODUCTION.map((order, index) => ({
    id: `o-${index + 1}`,
    product_name: order.product_name,
    quantity: order.quantity,
    status: order.status,
    due_date: isoInDays(order.days),
    notes: order.notes,
  }));

  return {
    company: { ...DEMO_COMPANY },
    owner: { name: "Maria Silva", email: "maria@boatrama.com.br" },
    team: DEMO_TEAM,
    categories: Array.from(new Set(products.map((p) => p.category))),
    products,
    sales: buildSales(products),
    simulations: [],
    inventory,
    contacts,
    production,
  };
}

export function getDemoSession() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function startDemoSession(profile = "admin") {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify({ profile, started_at: Date.now() }));
    if (!window.localStorage.getItem(DATA_KEY)) {
      window.localStorage.setItem(DATA_KEY, JSON.stringify(buildDemoData()));
    }
  } catch {
    /* armazenamento indisponível */
  }
}

export function setDemoProfile(profile) {
  const session = getDemoSession() || {};
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify({ ...session, profile }));
  } catch {
    /* armazenamento indisponível */
  }
}

export function endDemoSession() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    /* armazenamento indisponível */
  }
}

export function loadDemoData() {
  if (typeof window === "undefined") return buildDemoData();
  try {
    const raw = window.localStorage.getItem(DATA_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* dados corrompidos: recomeça */
  }
  const fresh = buildDemoData();
  try {
    window.localStorage.setItem(DATA_KEY, JSON.stringify(fresh));
  } catch {
    /* armazenamento indisponível */
  }
  return fresh;
}

export function saveDemoData(data) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DATA_KEY, JSON.stringify(data));
  } catch {
    /* armazenamento indisponível */
  }
}

export function resetDemoData() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(DATA_KEY);
  } catch {
    /* armazenamento indisponível */
  }
}