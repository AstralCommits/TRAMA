import CountUp from "./CountUp";

function Sparkline({ data = [] }) {
  if (!data.length) return null;
  const max = Math.max(...data, 1);
  const points = data
    .map((value, index) => `${(index / Math.max(data.length - 1, 1)) * 100},${34 - (value / max) * 30}`)
    .join(" ");
  return (
    <svg viewBox="0 0 100 36" className="mt-3 h-9 w-full" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={points} fill="none" stroke="hsl(var(--accent))" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function KpiCard({ icon: Icon, label, value, text, format, hint, delta, spark, badge }) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-medium text-muted-foreground">{label}</span>
        {Icon && (
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent/10 text-accent">
            <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
          </span>
        )}
      </div>

      {text ? (
        <p className="mt-2 line-clamp-2 font-heading text-[17px] font-semibold leading-tight text-foreground">{text}</p>
      ) : (
        <p className="mt-2 font-heading text-[24px] font-semibold leading-none text-foreground sm:text-[26px]">
          <CountUp value={value} format={format} />
        </p>
      )}

      {badge && (
        <span className="mt-1.5 w-fit rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
          {badge}
        </span>
      )}

      {typeof delta === "number" && (
        <span
          className={`mt-1.5 w-fit rounded-full px-2 py-0.5 text-[11px] font-semibold ${
            delta >= 0 ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"
          }`}
        >
          {delta >= 0 ? "+" : "−"}
          {Math.abs(Math.round(delta))}% vs. mês passado
        </span>
      )}

      {hint && <p className="mt-2 text-[12px] leading-snug text-muted-foreground">{hint}</p>}
      <div className="mt-auto">
        <Sparkline data={spark} />
      </div>
    </div>
  );
}