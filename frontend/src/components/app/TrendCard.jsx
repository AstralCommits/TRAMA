import { Image } from "@/components/ui/image";
import TrendSpark from "./TrendSpark";
import { pctLabel } from "@/lib/format";

const STATUS = {
  alta: { label: "Em alta", tone: "bg-success text-white", spark: "up" },
  estavel: { label: "Estável", tone: "bg-gold text-[#3B2D23]", spark: "flat" },
  queda: { label: "Em queda", tone: "bg-destructive text-white", spark: "down" },
};

export default function TrendCard({ trend }) {
  const status = STATUS[trend.status] || STATUS.estavel;
  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-[0_22px_48px_-34px_rgba(80,50,30,0.6)]">
      <div className="relative aspect-[5/4] w-full overflow-hidden bg-secondary">
        <Image src={trend.photo} alt={trend.name} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
        <span className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold shadow-sm ${status.tone}`}>
          {status.label}
        </span>
        <span className="absolute bottom-2.5 left-2.5 rounded-full bg-card/90 px-2 py-0.5 text-[10px] font-semibold text-primary backdrop-blur">
          {trend.category}
        </span>
      </div>
      <div className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-heading text-[14.5px] font-semibold leading-snug text-foreground">{trend.name}</h3>
          <span
            className={`shrink-0 text-[12px] font-semibold ${
              trend.growth > 0 ? "text-success" : trend.growth < 0 ? "text-destructive" : "text-muted-foreground"
            }`}
          >
            {pctLabel(trend.growth)}
          </span>
        </div>
        <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">{trend.note}</p>
        <div className="mt-2 border-t border-border/70 pt-1">
          <TrendSpark series={trend.series} tone={status.spark} />
        </div>
      </div>
    </article>
  );
}