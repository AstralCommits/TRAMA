import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { brl } from "@/lib/format";

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

function DonutTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2 shadow-lg">
      <p className="text-[12px] font-semibold text-foreground">{row.label}</p>
      <p className="text-[12px] text-muted-foreground">
        {brl(row.revenue)} · {Math.round(row.share)}%
      </p>
    </div>
  );
}

export default function CategoryDonut({ data = [], height = 220 }) {
  if (!data.length) {
    return <p className="py-8 text-center text-[13px] text-muted-foreground">Sem vendas neste mês.</p>;
  }
  const total = data.reduce((sum, row) => sum + row.revenue, 0);
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="relative w-full sm:w-[52%]" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="revenue" nameKey="label" innerRadius="58%" outerRadius="88%" paddingAngle={2} strokeWidth={0}>
              {data.map((row, index) => (
                <Cell key={row.label} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<DonutTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Total</span>
          <span className="font-heading text-[17px] font-semibold text-foreground">{brl(total)}</span>
        </div>
      </div>
      <ul className="w-full flex-1 space-y-1.5">
        {data.map((row, index) => (
          <li key={row.label} className="flex items-center gap-2 text-[12.5px]">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: COLORS[index % COLORS.length] }} />
            <span className="min-w-0 flex-1 truncate text-foreground">{row.label}</span>
            <span className="font-semibold text-foreground">{Math.round(row.share)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}