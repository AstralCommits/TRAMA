import { HeadContent, Outlet, createRootRouteWithContext } from "@tanstack/react-router";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { NotFound } from "@/components/NotFound";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/lib/AuthContext";

// O <head> fixo fica no index.html; cada página só troca o título pelo head() da rota.
export const Route = createRootRouteWithContext()({
  errorComponent: DefaultCatchBoundary,
  notFoundComponent: () => <NotFound />,
  component: RootComponent,
});

function RootComponent() {
  return (
    <AuthProvider>
      <HeadContent />
      <Outlet />
      <Toaster />
    </AuthProvider>
  );
}
