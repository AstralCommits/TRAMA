import { brl } from "@/lib/format";

export default function BreakdownList({ rows = [], emptyText = "Sem dados neste mês." }) {
  if (!rows.length) return <p className="py-6 text-center text-[13px] text-muted-foreground">{emptyText}</p>;
  const max = Math.max(...rows.map((row) => row.revenue), 1);
  return (
    <ul className="space-y-2.5">
      {rows.slice(0, 5).map((row) => (
        <li key={row.label}>
          <div className="flex items-center justify-between gap-2 text-[12.5px]">
            <span className="min-w-0 truncate text-foreground">{row.label}</span>
            <span className="shrink-0 font-semibold text-foreground">{brl(row.revenue)}</span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
            <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(6, (row.revenue / max) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}