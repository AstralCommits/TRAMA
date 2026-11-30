import { ArrowRight, Check, MapPin, Store, TrendingUp } from "lucide-react";
import Reveal from "./Reveal";

const problems = [
  "Vendas espalhadas em cadernos, conversas e planilhas.",
  "Produção decidida no feeling, sem saber o que sai mais.",
  "Sem tempo para comparar meses e enxergar o que cresce.",
];

const deliveries = [
  "Um lugar só para vendas, catálogo e estoque.",
  "Tendências do mercado e do seu negócio lado a lado.",
  "Uma sugestão clara do que produzir no mês.",
];

export default function KnowTrama({ onSignUp }) {
  return (
    <section id="conhecer" className="relative border-t border-site-line bg-site-canvas py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-site-olive">
            Conhecer a TRAMA
          </p>
          <h2 className="mt-3 max-w-2xl font-serif text-[clamp(1.7rem,3.4vw,2.6rem)] font-semibold leading-tight text-site-ink">
            Um sistema simples para quem vive de confecção.
          </h2>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-site-ink-soft">
            A TRAMA é uma plataforma de gestão e inteligência comercial. Ela organiza o que você já
            vende e transforma isso em decisões de produção mais seguras, em frases curtas, sem
            planilha complicada.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <Reveal delay={60}>
            <article className="h-full rounded-2xl border border-site-line bg-site-surface p-5">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-site-clay-soft text-site-clay">
                <MapPin className="h-5 w-5" strokeWidth={1.6} />
              </span>
              <h3 className="mt-4 font-serif text-[18px] font-semibold text-site-ink">Para quem é</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-site-ink-soft">
                Pequenas e médias confecções de Caruaru, Toritama e Santa Cruz do Capibaribe, do dono
                ao responsável de produção.
              </p>
            </article>
          </Reveal>

          <Reveal delay={120}>
            <article className="h-full rounded-2xl border border-site-line bg-site-surface p-5">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-site-clay-soft text-site-clay">
                <Store className="h-5 w-5" strokeWidth={1.6} />
              </span>
              <h3 className="mt-4 font-serif text-[18px] font-semibold text-site-ink">
                O problema que resolve
              </h3>
              <ul className="mt-2 space-y-1.5">
                {problems.map((item) => (
                  <li key={item} className="text-[14px] leading-relaxed text-site-ink-soft">
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>

          <Reveal delay={180}>
            <article className="h-full rounded-2xl border border-site-line bg-site-surface p-5">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-site-clay-soft text-site-clay">
                <TrendingUp className="h-5 w-5" strokeWidth={1.6} />
              </span>
              <h3 className="mt-4 font-serif text-[18px] font-semibold text-site-ink">O que entrega</h3>
              <ul className="mt-2 space-y-1.5">
                {deliveries.map((item) => (
                  <li key={item} className="flex gap-2 text-[14px] leading-relaxed text-site-ink-soft">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-site-olive" />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
        </div>

        <Reveal delay={220}>
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-site-line-strong bg-site-olive-soft px-5 py-4 sm:flex-row sm:items-center">
            <p className="text-[14px] leading-relaxed text-site-ink">
              <span className="font-semibold">Comece com dados de exemplo.</span> Dá para testar tudo
              antes de colocar as informações da sua confecção.
            </p>
            <button
              onClick={onSignUp}
              className="press inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-site-olive-deep px-5 text-[13px] font-semibold text-site-cream hover:bg-site-ink"
            >
              Criar minha conta <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}