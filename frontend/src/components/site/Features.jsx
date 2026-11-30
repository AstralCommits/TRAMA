import { BarChart3, Sparkles, TrendingUp, Shirt } from "lucide-react";
import Reveal from "./Reveal";

const items = [
  {
    icon: Shirt,
    tag: "Vendas",
    title: "Vendas organizadas",
    text: "Tudo o que você vendeu, num só lugar.",
  },
  {
    icon: BarChart3,
    tag: "Números",
    title: "Números claros",
    text: "Faturamento e peças do mês, explicados.",
  },
  {
    icon: TrendingUp,
    tag: "Mercado",
    title: "Tendências",
    text: "O que sobe no seu negócio e no mercado.",
  },
  {
    icon: Sparkles,
    tag: "Assistente",
    title: "Assistente",
    text: "Pergunte o que produzir e receba uma sugestão.",
  },
];

export default function Features() {
  return (
    <section id="recursos" className="relative border-t border-site-line bg-site-sand py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-site-olive">Recursos</p>
          <h2 className="mt-3 max-w-xl font-serif text-[clamp(1.7rem,3.4vw,2.5rem)] font-semibold leading-tight text-site-ink">
            O que você encontra
          </h2>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, index) => (
            <Reveal key={item.title} delay={index * 80}>
              <article className="group h-full rounded-2xl border border-site-line bg-site-surface p-5 shadow-[0_1px_0_rgba(122,74,48,0.04)] transition-all duration-200 hover:-translate-y-1 hover:border-site-clay/30 hover:shadow-[0_20px_40px_-30px_rgba(122,74,48,0.65)]">
                <div className="flex items-start justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-site-apricot text-site-clay transition-colors group-hover:bg-site-clay group-hover:text-site-cream">
                    <item.icon className="h-5 w-5" strokeWidth={1.6} />
                  </span>
                  <span className="rounded-full bg-site-olive-soft px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-site-olive">
                    {item.tag}
                  </span>
                </div>
                <h3 className="mt-5 font-serif text-[18px] font-semibold text-site-ink">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-site-ink-soft">{item.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}