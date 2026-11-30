import { ArrowDown, ArrowUp, Sparkles } from "lucide-react";
import Reveal from "./Reveal";

const photos = [
  "/img/vitrine-1.jpg",
  "/img/vitrine-2.jpg",
  "/img/vitrine-3.jpg",
];

const ups = [
  { name: "Short jeans", value: "+24%", up: true },
  { name: "Cropped moletom", value: "+12%", up: true },
  { name: "Camiseta básica", value: "−6%", up: false },
];

export default function Showcase({ onDemo }) {
  return (
    <section className="relative border-y border-site-line bg-site-sand/70 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-site-olive">
                Por dentro da plataforma
              </p>
              <h2 className="mt-3 max-w-lg font-serif text-[clamp(1.7rem,3.4vw,2.5rem)] font-semibold leading-tight text-site-ink">
                Simples de usar. Séria nos números.
              </h2>
            </div>
            <button
              onClick={onDemo}
              className="press inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border border-site-line-strong bg-site-surface px-5 text-sm font-semibold text-site-ink hover:border-site-clay hover:bg-white"
            >
              Abrir a demonstração
            </button>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <Reveal>
            <div className="h-full rounded-2xl border border-site-line bg-site-surface p-4">
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-site-ink-soft">
                Catálogo
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {photos.map((src) => (
                  <img
                    key={src}
                    src={src}
                    alt="Peça do catálogo de exemplo"
                    loading="lazy"
                    className="aspect-[3/4] w-full rounded-xl object-cover"
                  />
                ))}
              </div>
              <p className="mt-3 text-[13px] text-site-ink-soft">
                Cada peça com foto, preço e quanto já vendeu.
              </p>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="h-full rounded-2xl border border-site-line bg-site-surface p-4">
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-site-ink-soft">
                Tendências
              </p>
              <ul className="mt-3 space-y-2">
                {ups.map((row) => (
                  <li
                    key={row.name}
                    className="flex items-center justify-between rounded-xl border border-site-line bg-site-canvas/70 px-3 py-2.5"
                  >
                    <span className="text-[13px] font-medium text-site-ink">{row.name}</span>
                    <span
                      className={`inline-flex items-center gap-1 text-[12px] font-semibold ${
                        row.up ? "text-success" : "text-destructive"
                      }`}
                    >
                      {row.up ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                      {row.value}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[13px] text-site-ink-soft">
                Setas e cores mostram o que sobe e o que cai.
              </p>
            </div>
          </Reveal>

          <Reveal delay={160}>
            <div className="h-full rounded-2xl border border-site-line bg-site-surface p-4">
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-site-ink-soft">
                Assistente
              </p>
              <div className="mt-3 space-y-2">
                <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-site-sand px-3 py-2 text-[13px] text-site-ink">
                  O que devo produzir este mês?
                </p>
                <div className="w-fit max-w-[92%] rounded-2xl rounded-bl-md border border-site-line bg-site-apricot/50 px-3 py-2 text-[13px] text-site-ink">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold text-site-clay">
                    <Sparkles className="h-3 w-3" /> Assistente da TRAMA
                  </span>
                  <p className="mt-1 leading-relaxed text-site-ink-soft">
                    Short jeans cresceu 24% em 3 meses. Vale produzir mais.
                  </p>
                </div>
              </div>
              <p className="mt-3 text-[13px] text-site-ink-soft">
                Respostas curtas, com base nas suas vendas.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}