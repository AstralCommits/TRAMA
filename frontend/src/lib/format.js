const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export const brl = (value) =>
  (Number(value) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const brlShort = (value) => {
  const v = Number(value) || 0;
  if (v >= 1000) return `R$ ${(v / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil`;
  return brl(v);
};

export const num = (value) => (Number(value) || 0).toLocaleString("pt-BR");

export const pctLabel = (value) => {
  const v = Math.round(Number(value) || 0);
  return `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v)}%`;
};

export const dateBR = (iso) => {
  if (!iso) return "";
  const [y, m, d] = String(iso).slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
};

export const monthKeyOf = (iso) => String(iso || "").slice(0, 7);

export const monthLabelOf = (key) => {
  const [year, month] = String(key).split("-");
  return `${MONTHS[Number(month) - 1]}/${year.slice(2)}`;
};

export const monthLongOf = (key) => {
  const names = [
    "janeiro", "fevereiro", "março", "abril", "maio", "junho",
    "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
  ];
  const [year, month] = String(key).split("-");
  return `${names[Number(month) - 1]} de ${year}`;
};

export const currentMonthKey = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

export const lastMonthKeys = (count = 6) => {
  const now = new Date();
  const keys = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return keys;
};

export const todayISO = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
};

export const initials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "TR";
// Mais recente primeiro: pela data da venda e, no mesmo dia, pela hora em que foi registrada.
export const sortSalesByRecency = (sales) =>
  [...sales].sort(
    (a, b) =>
      String(b.date || "").localeCompare(String(a.date || "")) ||
      String(b.created_date || "").localeCompare(String(a.created_date || "")) ||
      String(b.id || "").localeCompare(String(a.id || ""))
  );
