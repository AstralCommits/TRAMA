// Para onde a pessoa volta depois de entrar ou criar a conta (?returnTo=).
// A checagem fica num lugar só porque é sensível: só vale um caminho do próprio site.
// Um valor como "/.//malicioso.com" ou "/\malicioso.com" parece do mesmo site, mas vira
// "//malicioso.com" ao ir para location.href; por isso o caminho final precisa começar
// com exatamente uma "/" e não pode ter barra invertida. Páginas de acesso nunca são destino.
const AUTH_PAGES = new Set(["/login", "/register", "/forgot-password"]);

export function safeReturnTo(search) {
  if (typeof window === "undefined") return "/";
  const params = new URLSearchParams(search ?? window.location.search);
  return sanitizeReturnTo(params.get("returnTo"));
}

export function sanitizeReturnTo(raw) {
  if (!raw || typeof window === "undefined") return "/";
  try {
    const url = new URL(raw, window.location.origin);
    if (url.origin !== window.location.origin) return "/";
    url.searchParams.delete("returnTo");
    if (AUTH_PAGES.has(url.pathname.replace(/\/+$/, "") || "/")) return "/";
    const path = url.pathname + url.search;
    if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return "/";
    return path;
  } catch {
    return "/";
  }
}

// A página atual como destino de volta, com as mesmas regras.
export function currentPath() {
  if (typeof window === "undefined") return "/";
  return sanitizeReturnTo(window.location.pathname + window.location.search);
}

// `search` de um <Link> para uma página de acesso que deve voltar para `returnTo`.
export function returnToSearch(returnTo) {
  return returnTo && returnTo !== "/" ? { returnTo } : {};
}
