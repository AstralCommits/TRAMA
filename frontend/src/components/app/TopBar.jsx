import { ArrowLeft, Menu } from "lucide-react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useWorkspace, PROFILE_LABELS } from "@/hooks/useWorkspace";
import { LogoMark } from "@/components/site/Logo";
import AccountMenu from "./AccountMenu";
import { parentOf } from "@/lib/access";

export default function TopBar({ onOpenMobile }) {
  const { company, demo, profile, changeProfile, canEdit } = useWorkspace();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();
  const isHome = pathname === "/app" || pathname === "/app/";
  const parent = parentOf(pathname);
  const back = isHome
    ? { to: "/", label: "Voltar ao site" }
    : parent
      ? { to: parent.to, label: `Voltar para ${parent.label}` }
      : { to: "/app", label: "Voltar para o início" };

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
        <button
          onClick={onOpenMobile}
          aria-label="Abrir menu"
          className="press grid h-10 w-10 place-items-center rounded-xl text-foreground hover:bg-secondary lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <button
          onClick={() => navigate({ to: back.to })}
          aria-label={back.label}
          title={back.label}
          className="press grid h-10 w-10 shrink-0 place-items-center rounded-xl text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <ArrowLeft className="h-[18px] w-[18px]" />
        </button>

        <span className="hidden shrink-0 sm:block lg:hidden">
          <LogoMark className="h-7 w-7" />
        </span>

        <div className="min-w-0">
          <p className="truncate font-heading text-[15px] font-semibold leading-tight text-foreground">
            {company?.name || "Minha confecção"}
          </p>
          <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            {company?.city || "Agreste pernambucano"}
            {demo && <span className="rounded-full bg-accent/10 px-1.5 py-0.5 font-semibold text-accent">exemplo</span>}
          </p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          {demo && canEdit("empresa") && (
            <div className="hidden sm:block">
              <Select value={profile} onValueChange={changeProfile}>
                <SelectTrigger className="h-9 w-[196px] rounded-xl border-border bg-card text-[12px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="z-50">
                  {Object.entries(PROFILE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value} className="text-[13px]">
                      Ver como {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <AccountMenu />
        </div>
      </div>
    </header>
  );
}