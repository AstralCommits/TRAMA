import { useEffect } from "react";
import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { Loader2, Lock } from "lucide-react";
import { WorkspaceProvider, useWorkspace } from "@/hooks/useWorkspace";
import AppShell from "@/components/app/AppShell";
import { areaFromPath } from "@/lib/access";

export const Route = createFileRoute("/_workspace")({
  component: WorkspaceLayout,
});

function WorkspaceLayout() {
  return (
    <WorkspaceProvider>
      <WorkspaceGate />
    </WorkspaceProvider>
  );
}

function WorkspaceGate() {
  const { ready, mode, permission, profileLabel } = useWorkspace();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const area = areaFromPath(pathname);
  const navigate = useNavigate();

  useEffect(() => {
    if (ready && !mode) navigate({ to: "/", replace: true });
  }, [ready, mode, navigate]);

  if (!ready || !mode) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
          <p className="text-[13px] text-muted-foreground">Preparando sua confecção...</p>
        </div>
      </div>
    );
  }

  // O menu esconde as áreas sem acesso; aqui a mesma regra vale para quem abre o endereço direto.
  if (area && permission(area) === "none") {
    return (
      <AppShell>
        <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-24 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-secondary text-muted-foreground">
            <Lock className="h-5 w-5" />
          </span>
          <h1 className="font-heading text-[20px] font-semibold text-foreground">Esta área não está liberada</h1>
          <p className="text-[14px] text-muted-foreground">O perfil {profileLabel} não tem acesso a esta parte da TRAMA. Peça ao administrador da confecção.</p>
          <Link to="/app" className="press mt-2 inline-flex h-11 items-center rounded-full bg-primary px-5 text-[14px] font-semibold text-primary-foreground hover:bg-primary/90">Voltar ao início</Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}