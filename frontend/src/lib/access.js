// Qual área da TRAMA uma URL do painel abre: "/app" é o início, "/app/vendas" é "vendas".
// O nome bate com as chaves de ACCESS_MATRIX (src/hooks/useWorkspace.jsx).
export function areaFromPath(pathname) {
  const parts = String(pathname || "").replace(/\/+$/, "").split("/");
  return parts[1] === "app" ? parts[2] || "inicio" : null;
}
