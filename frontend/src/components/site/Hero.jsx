import { ArrowRight, MapPin, Play } from "lucide-react";
import DashboardMock from "./DashboardMock";
import SertaoArt from "./SertaoArt";

export default function Hero({ onSignUp, onDemo }) {
  return (
    <section id="top" className="relative overflow-hidden bg-site-canvas pt-32 sm:pt-40 lg:pt-44">
      <div className="pointer-events-none absolute inset-0 thread-field thread-drift" />
      <div className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-site-clay/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-4 h-80 w-80 rounded-full bg-site-apricot/50 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-20">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-site-line bg-site-surface/80 px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-site-olive backdrop-blur">
            <MapPin className="h-3.5 w-3.5 text-site-clay" />
            Feita no Agreste Pernambucano
          </span>

          <h1 className="mt-5 font-serif text-[clamp(2.2rem,5.2vw,3.6rem)] font-semibold leading-[1.06] text-site-ink">
            Quem tece o futuro precisa de uma{" "}
            <span className="text-site-clay">boa trama.</span>
          </h1>

          <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-site-ink-soft">
            A TRAMA junta suas vendas, mostra o que está em alta e diz o que produzir. Feita para
            confecções de Caruaru, Toritama e Santa Cruz do Capibaribe.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={onSignUp}
              className="press inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-site-clay px-7 text-[15px] font-semibold text-site-cream shadow-[0_14px_30px_-16px_rgba(143,69,41,0.9)] hover:bg-site-clay-deep"
            >
              Criar minha conta
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={onDemo}
              className="press inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-site-line-strong bg-site-surface px-7 text-[15px] font-semibold text-site-ink hover:border-site-clay hover:bg-white"
            >
              <Play className="h-4 w-4 text-site-clay" />
              Ver a demonstração
            </button>
          </div>

          <p className="mt-6 text-[13px] text-site-ink-soft/85">
            Sem instalar nada. Funciona no celular. Dados de exemplo identificados.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="float-slow">
            <DashboardMock />
          </div>
        </div>
      </div>

      <div className="relative">
        <SertaoArt />
      </div>
    </section>
  );
}