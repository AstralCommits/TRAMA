import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";

const KEY = "trama.onboarding.done";

const STEPS = [
  { title: "Cadastre suas peças", text: "Foto, preço e categoria. É o que dá rosto aos números." },
  { title: "Registre as vendas", text: "Uma venda por vez ou importando a planilha que você já usa." },
  { title: "Decida com a TRAMA", text: "Veja o que está em alta e o que produzir no mês." },
];

export default function OnboardingTips() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      setVisible(!localStorage.getItem(KEY));
    } catch {
      /* preferência local indisponível */
    }
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* preferência local indisponível */
    }
    setVisible(false);
  };

  return (
    <section className="mb-4 rounded-2xl border border-accent/25 bg-accent-soft/70 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">Primeiros passos</p>
          <p className="mt-1 text-[14px] font-semibold text-foreground">Três passos para a TRAMA trabalhar por você</p>
        </div>
        <button
          onClick={dismiss}
          aria-label="Fechar dicas"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-card hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <ol className="mt-3 grid gap-2 sm:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step.title} className="rounded-xl border border-border bg-card/80 px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-[12px] font-semibold text-foreground">
              <span className="grid h-5 w-5 place-items-center rounded-full bg-primary text-[10px] text-primary-foreground">
                {index + 1}
              </span>
              {step.title}
            </p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">{step.text}</p>
          </li>
        ))}
      </ol>
      <button
        onClick={dismiss}
        className="mt-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-primary px-3 text-[12px] font-semibold text-primary-foreground hover:bg-primary/90"
      >
        <Check className="h-3.5 w-3.5" /> Entendi, vamos começar
      </button>
    </section>
  );
}