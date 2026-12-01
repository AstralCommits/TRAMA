// Páginas que abrem de dentro de outra área do menu: voltar leva para ela, e o menu a destaca.
export const PARENT_PAGE = {
  "/app/comparar": { to: "/app/indicadores", label: "Indicadores" },
  "/app/simular": { to: "/app/indicadores", label: "Indicadores" },
};

export function parentOf(pathname) {
  return PARENT_PAGE[String(pathname || "").replace(/\/+$/, "")] || null;
}

// Qual área da TRAMA uma URL do painel abre: "/app" é o início, "/app/vendas" é "vendas".
// O nome bate com as chaves de ACCESS_MATRIX (src/hooks/useWorkspace.jsx).
export function areaFromPath(pathname) {
  const parts = String(pathname || "").replace(/\/+$/, "").split("/");
  return parts[1] === "app" ? parts[2] || "inicio" : null;
}
