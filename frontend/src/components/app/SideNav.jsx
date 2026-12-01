import { Link, useLocation } from "@tanstack/react-router";
import {
  BarChart3,
  Boxes,
  Building2,
  ChevronsLeft,
  ChevronsRight,
  Factory,
  Home,
  Shirt,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import Logo, { LogoMark } from "@/components/site/Logo";
import { useWorkspace } from "@/hooks/useWorkspace";
import { parentOf } from "@/lib/access";

export const NAV_SECTIONS = [
  {
    title: "Análise",
    items: [
      { area: "inicio", label: "Início", to: "/app", icon: Home },
      { area: "indicadores", label: "Indicadores", to: "/app/indicadores", icon: BarChart3 },
      { area: "tendencias", label: "Tendências", to: "/app/tendencias", icon: TrendingUp },
      { area: "catalogo", label: "Catálogo", to: "/app/catalogo", icon: Shirt },
      { area: "vendas", label: "Vendas", to: "/app/vendas", icon: ShoppingBag },
    ],
  },
  {
    title: "Gestão",
    items: [
      { area: "estoque", label: "Estoque", to: "/app/estoque", icon: Boxes },
      { area: "clientes", label: "Clientes e fornecedores", to: "/app/clientes", icon: Users },
      { area: "producao", label: "Produção", to: "/app/producao", icon: Factory },
      { area: "empresa", label: "Empresa", to: "/app/empresa", icon: Building2 },
    ],
  },
];


export default function SideNav({ collapsed = false, onToggle, onNavigate, mobile = false }) {
  const { pathname: currentPath } = useLocation();
  const pathname = parentOf(currentPath)?.to || currentPath;
  const { permission, demo, profileLabel } = useWorkspace();

  const sections = NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => permission(item.area) !== "none"),
  })).filter((section) => section.items.length);

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className={`flex h-16 items-center ${collapsed ? "justify-center" : "justify-between px-5"}`}>
        <Link to="/app" onClick={onNavigate} className="shrink-0" aria-label="TRAMA, início">
          {collapsed ? <LogoMark tone="light" className="h-9 w-9" /> : <Logo tone="light" />}
        </Link>
        {!mobile && !collapsed && (
          <button
            onClick={onToggle}
            aria-label="Recolher menu lateral"
            title="Recolher menu"
            className="grid h-9 w-9 place-items-center rounded-lg text-sidebar-foreground/60 transition-colors hover:bg-white/10 hover:text-sidebar-foreground"
          >
            <ChevronsLeft className="h-4 w-4" />
          </button>
        )}
      </div>
      {!mobile && collapsed && (
        <button
          onClick={onToggle}
          aria-label="Abrir menu lateral"
          title="Abrir menu"
          className="mx-auto -mt-1 mb-2 grid h-8 w-8 place-items-center rounded-lg text-sidebar-foreground/60 transition-colors hover:bg-white/10 hover:text-sidebar-foreground"
        >
          <ChevronsRight className="h-4 w-4" />
        </button>
      )}

      <nav className="mt-1 flex-1 space-y-4 overflow-y-auto px-3 pb-2 scroll-slim" aria-label="Menu da plataforma">
        {sections.map((section) => (
          <div key={section.title}>
            {!collapsed && (
              <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/40">
                {section.title}
              </p>
            )}
            <div className="space-y-1">
              {section.items.map((item) => {
                const active =
                  item.to === "/app" ? pathname === "/app" || pathname === "/app/" : pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    activeOptions={{ exact: true }}
                    onClick={onNavigate}
                    title={item.label}
                    aria-current={active ? "page" : undefined}
                    className={`press flex min-h-[42px] items-center gap-3 rounded-xl px-3 text-[13.5px] font-medium transition-colors ${
                      active
                        ? "bg-white/12 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                        : "text-sidebar-foreground/65 hover:bg-white/8 hover:text-sidebar-foreground"
                    } ${collapsed ? "justify-center px-0" : ""}`}
                  >
                    <item.icon className={`h-[18px] w-[18px] shrink-0 ${active ? "text-gold" : ""}`} strokeWidth={1.7} />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className={`mb-4 mt-2 space-y-2 px-3 ${collapsed ? "hidden" : ""}`}>
        {demo && (
          <span
            title={`Demonstração · perfil ${profileLabel.toLowerCase()}`}
            className="inline-flex w-fit items-center rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-medium tracking-[0.02em] text-sidebar-foreground/70"
          >
            Dados de demonstração
          </span>
        )}
        <Link
          to="/"
          className="flex min-h-[40px] items-center gap-2 rounded-xl px-3 text-[13px] font-medium text-sidebar-foreground/60 transition-colors hover:bg-white/8 hover:text-sidebar-foreground"
        >
          <ChevronsRight className="h-4 w-4 rotate-180" />
          Voltar ao site
        </Link>
      </div>

    </div>
  );
}