import { monthLongOf, monthOptions } from "@/lib/analytics";

export default function PeriodSelector({ value, onChange, count = 3, className = "" }) {
  const options = monthOptions(count);
  return (
    <div className={`inline-flex rounded-xl border border-border bg-card p-1 ${className}`} role="group" aria-label="Período">
      {options.map((key) => {
        const active = key === value;
        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            aria-pressed={active}
            className={`min-h-[38px] rounded-lg px-3 text-[12.5px] font-semibold capitalize transition-colors ${
              active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            {monthLongOf(key).split(" de ")[0]}
          </button>
        );
      })}
    </div>
  );
}