import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useMemo } from "react";
import { api } from "@/api/client";
import { currentPath } from "@/lib/authReturnTo";

/**
 * Quem está usando o app, lido uma vez por carregamento de página e guardado no QueryClient.
 * Resolve para `{ user, error }`: sem sessão (ou 401/403) é `{ user: null, error: null }`.
 * Qualquer outra falha rejeita, para não ficar guardada como "saiu da conta".
 */
export const authQuery = queryOptions({
  queryKey: ["auth", "me"],
  queryFn: async () => {
    if (!api.auth.hasToken()) return { user: null, error: null };
    try {
      return { user: await api.auth.me(), error: null };
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) return { user: null, error: null };
      throw err;
    }
  },
  staleTime: Infinity,
  retry: false,
});

const AuthContext = createContext(null);

/** Sessão no navegador. Enquanto `isLoadingAuth` for true, ainda não se sabe quem entrou. */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const { data, error, isPending } = useQuery(authQuery);

  const value = useMemo(
    () => ({
      user: data?.user ?? null,
      isAuthenticated: !!data?.user,
      isLoadingAuth: isPending,
      authError: data?.error ?? (error ? { type: "unknown", message: error.message ?? "Não foi possível carregar a sessão" } : null),
      refresh: () => queryClient.fetchQuery({ ...authQuery, staleTime: 0 }),
      logout: () => {
        queryClient.setQueryData(authQuery.queryKey, { user: null, error: null });
        api.auth.logout(window.location.origin);
      },
      // Vai para /login com a página atual como caminho de volta.
      navigateToLogin: () => api.auth.redirectToLogin(currentPath()),
    }),
    [data, error, isPending, queryClient],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth precisa estar dentro de <AuthProvider>");
  return ctx;
}
