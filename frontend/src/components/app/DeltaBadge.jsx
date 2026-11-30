import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { pctLabel } from "@/lib/format";

export default function DeltaBadge({ value, label = "vs. mês anterior", size = "sm" }) {
  const up = value > 0;
  const flat = Math.abs(value) < 0.5;
  const Icon = flat ? Minus : up ? ArrowUpRight : ArrowDownRight;
  const tone = flat ? "bg-secondary text-muted-foreground" : up ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive";
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${tone} ${
          size === "sm" ? "text-[11px]" : "text-[12.5px]"
        }`}
      >
        <Icon className={size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5"} />
        {pctLabel(value)}
      </span>
      {label && <span className="text-[11px] text-muted-foreground">{label}</span>}
    </span>
  );
}