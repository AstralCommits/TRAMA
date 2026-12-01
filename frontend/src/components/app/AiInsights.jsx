import { Sparkles } from "lucide-react";
import { currentMonthKey, monthLongOf } from "@/lib/format";

const tips = () => [
  "Aposte em peças listradas em tons de azul para o verão.",
  "Listrados vendem melhor em lotes pequenos: produza pouco e reponha rápido.",
  `Separe saídas de praia em tricô para as feiras de ${monthLongOf(currentMonthKey()).split(" de ")[0]}.`,
];

export default function AiInsights() {
  return (
    <section className="mt-4 rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-gold-soft text-gold">
          <Sparkles className="h-3.5 w-3.5" />
        </span>
        <h2 className="font-heading text-[13.5px] font-semibold text-foreground">Insights da IA</h2>
      </div>
      <ul className="mt-2.5 space-y-1.5">
        {tips().map((tip) => (
          <li key={tip} className="flex gap-2 text-[12.5px] leading-relaxed text-muted-foreground">
            <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent" />
            {tip}
          </li>
        ))}
      </ul>
    </section>
  );
}