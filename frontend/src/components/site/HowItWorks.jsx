import Reveal from "./Reveal";

const steps = [
  {
    n: "1",
    title: "Cadastre ou importe",
    text: "Cadastre suas peças e vendas, ou importe sua planilha.",
  },
  {
    n: "2",
    title: "Acompanhe as tendências",
    text: "Veja seus números e tendências explicados em frases curtas.",
  },
  {
    n: "3",
    title: "Decida o que produzir",
    text: "Peça uma sugestão ao assistente e decida com segurança.",
  },
];

export default function HowItWorks() {
  return (
    <section id="como-funciona" className="relative bg-site-canvas py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal>
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-site-olive">
            Como funciona
          </p>
          <h2 className="mt-3 max-w-xl font-serif text-[clamp(1.7rem,3.4vw,2.5rem)] font-semibold leading-tight text-site-ink">
            Três passos, sem planilha complicada.
          </h2>
        </Reveal>

        <div className="relative mt-12">
          <div className="pointer-events-none absolute left-0 right-0 top-7 hidden border-t border-dashed border-site-line-strong lg:block" />
          <div className="grid gap-8 lg:grid-cols-3 lg:gap-10">
            {steps.map((step, index) => (
              <Reveal key={step.n} delay={index * 100}>
                <div className="relative">
                  <span className="relative z-10 grid h-14 w-14 place-items-center rounded-full bg-site-clay font-serif text-xl font-semibold text-site-cream shadow-[0_10px_24px_-14px_rgba(143,69,41,0.9)]">
                    {step.n}
                  </span>
                  <h3 className="mt-5 font-serif text-[18px] font-semibold text-site-ink">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 max-w-sm text-[14px] leading-relaxed text-site-ink-soft">
                    {step.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}