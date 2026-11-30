import { ArrowRight } from "lucide-react";
import Reveal from "./Reveal";

export default function ImpactBand({ onDemo }) {
  return (
    <section className="bg-site-canvas py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <div className="relative overflow-hidden rounded-[1.75rem] bg-site-olive-deep px-6 py-12 text-site-cream sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute inset-0 thread-field-light" />
            <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-site-apricot/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-site-clay/40 blur-3xl" />
            <div className="relative flex flex-col items-start gap-7 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="max-w-xl font-serif text-[clamp(1.8rem,3.6vw,2.7rem)] font-semibold leading-tight">
                  A força é daqui. O futuro também.
                </h2>
                <p className="mt-3 max-w-md text-[15px] leading-relaxed text-site-cream/75">
                  Entre na demonstração e veja a plataforma com dados de exemplo de uma confecção
                  do Agreste.
                </p>
              </div>
              <button
                onClick={onDemo}
                className="press inline-flex min-h-[52px] shrink-0 items-center gap-2 rounded-full bg-site-clay px-7 text-[15px] font-semibold text-site-cream shadow-[0_16px_40px_-18px_rgba(143,69,41,0.95)] hover:bg-site-clay-deep"
              >
                Entrar na demonstração
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}