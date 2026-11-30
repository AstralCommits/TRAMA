import { AlertTriangle, ArrowRight, PackageSearch, Truck } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { todayISO } from "@/lib/format";

export default function AlertList({ inventory = [], production = [] }) {
  const lowStock = inventory.filter((item) => Number(item.quantity) <= Number(item.min_quantity));
  const late = production.filter(
    (order) => order.status !== "concluido" && order.due_date && order.due_date <= todayISO()
  );

  const alerts = [];
  if (lowStock.length) {
    alerts.push({
      icon: PackageSearch,
      tone: "bg-destructive/10 text-destructive",
      title: `${lowStock.length} ${lowStock.length === 1 ? "peça abaixo" : "peças abaixo"} do estoque mínimo`,
      text: lowStock
        .slice(0, 2)
        .map((item) => `${item.product_name} (${item.quantity})`)
        .join(" · "),
      to: "/app/estoque",
    });
  }
  if (late.length) {
    alerts.push({
      icon: Truck,
      tone: "bg-gold-soft text-[#7A5A16]",
      title: `${late.length} ${late.length === 1 ? "ordem de produção atrasada" : "ordens de produção atrasadas"}`,
      text: late.slice(0, 2).map((order) => order.product_name).join(" · "),
      to: "/app/producao",
    });
  }
  if (!alerts.length) {
    alerts.push({
      icon: AlertTriangle,
      tone: "bg-success/10 text-success",
      title: "Tudo em ordem por aqui",
      text: "Estoque regular e produção em dia. Bom momento para olhar as tendências.",
      to: "/app/tendencias",
    });
  }

  return (
    <ul className="space-y-2">
      {alerts.map((alert) => (
        <li key={alert.title}>
          <Link
            to={alert.to}
            className="press flex items-start gap-3 rounded-xl border border-border bg-background/60 px-3 py-2.5 transition-colors hover:border-accent/30"
          >
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${alert.tone}`}>
              <alert.icon className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold leading-snug text-foreground">{alert.title}</span>
              <span className="mt-0.5 block truncate text-[11.5px] text-muted-foreground">{alert.text}</span>
            </span>
            <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          </Link>
        </li>
      ))}
    </ul>
  );
}