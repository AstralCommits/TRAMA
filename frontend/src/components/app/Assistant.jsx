import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, RotateCcw, Send, Sparkles, X } from "lucide-react";
import { useWorkspace } from "@/hooks/useWorkspace";
import { assistantAnswer, businessTrends, currentMonthKey, kpis as computeKpis, monthLongOf, productStats } from "@/lib/analytics";

const suggestions = () => [
  `Qual foi meu produto mais vendido em ${monthLongOf(currentMonthKey()).split(" de ")[0]}?`,
  "O que devo produzir este mês?",
  "Qual cidade mais compra de mim?",
  "Tem estoque acabando?",
];

export default function Assistant() {
  const { sales, products, inventory, company } = useWorkspace();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [pulse, setPulse] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [thinking, setThinking] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    try {
      if (!localStorage.getItem("trama.assistant.seen")) {
        setPulse(true);
        localStorage.setItem("trama.assistant.seen", "1");
      }
    } catch {
      /* preferência local indisponível */
    }
  }, []);

  const ctx = useMemo(() => {
    const stats = productStats(sales, products);
    return { sales, products, inventory, kpis: computeKpis(sales, products), stats, trends: businessTrends(stats) };
  }, [sales, products, inventory]);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([
        {
          role: "assistant",
          summary: `Olá! Posso ajudar com os números da ${company?.name || "sua confecção"}.`,
          bullets: ["Pergunte sobre produção, vendas, cidade, estoque ou mercado."],
          followUps: suggestions().slice(0, 3),
        },
      ]);
    }
  }, [open, messages.length, company]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, thinking]);

  useEffect(() => {
    const handler = () => {
      setOpen(true);
      setPulse(false);
      ask("O que devo produzir este mês?");
    };
    window.addEventListener("trama:assistant", handler);
    return () => window.removeEventListener("trama:assistant", handler);
  });

  const ask = (text) => {
    const question = (text ?? input).trim();
    if (!question) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setThinking(true);
    window.setTimeout(() => {
      try {
        const answer = assistantAnswer(question, ctx);
        setMessages((prev) => [...prev, { role: "assistant", ...answer }]);
      } catch {
        setMessages((prev) => [
          ...prev,
          { role: "error", text: "Não consegui responder agora. Seus dados estão salvos.", retry: { text: question } },
        ]);
      } finally {
        setThinking(false);
      }
    }, 320);
  };

  const go = (to) => {
    setOpen(false);
    navigate({ to });
  };

  return (
    <>
      <button
        onClick={() => {
          setOpen(true);
          setPulse(false);
        }}
        aria-label="Abrir assistente da TRAMA"
        className={`press fixed bottom-5 right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_16px_40px_-16px_rgba(60,60,35,0.8)] hover:bg-primary/90 sm:bottom-6 sm:right-6 ${
          pulse ? "ring-pulse" : ""
        }`}
      >
        <Sparkles className="h-5 w-5 text-gold" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[600px] sm:w-[400px]">
          <div className="absolute inset-0 bg-foreground/20 backdrop-blur-[2px] sm:hidden" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 flex h-[88vh] flex-col overflow-hidden rounded-t-3xl border border-border bg-card shadow-2xl sm:h-full sm:rounded-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-border/70 bg-background/60 px-4 py-3.5">
              <div>
                <p className="flex items-center gap-1.5 font-heading text-[14px] font-semibold text-foreground">
                  <Sparkles className="h-3.5 w-3.5 text-accent" /> Assistente da TRAMA
                </p>
                <p className="text-[11px] text-muted-foreground">Responde com base nas suas vendas.</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Fechar assistente"
                className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 scroll-slim">
              {messages.map((message, index) => {
                if (message.role === "user") {
                  return (
                    <p
                      key={index}
                      className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-secondary px-3.5 py-2.5 text-[13px] leading-relaxed text-foreground"
                    >
                      {message.text}
                    </p>
                  );
                }
                if (message.role === "error") {
                  return (
                    <div key={index} className="w-fit max-w-[92%] rounded-2xl rounded-bl-md border border-destructive/30 bg-destructive/5 px-3.5 py-2.5">
                      <p className="text-[13px] text-foreground">{message.text}</p>
                      <button
                        onClick={() => ask(message.retry.text)}
                        className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-semibold text-accent hover:underline"
                      >
                        <RotateCcw className="h-3 w-3" /> Tentar de novo
                      </button>
                    </div>
                  );
                }
                return (
                  <div key={index} className="max-w-[94%] rounded-2xl rounded-bl-md border border-border bg-background px-3.5 py-3">
                    <p className="text-[13.5px] font-semibold leading-snug text-foreground">{message.summary}</p>
                    {message.bullets?.length > 0 && (
                      <ul className="mt-2 space-y-1.5">
                        {message.bullets.map((bullet) => (
                          <li key={bullet} className="flex gap-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                            <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent" />
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    )}
                    {message.action && (
                      <button
                        onClick={() => go(message.action.to)}
                        className="press mt-3 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-accent px-3 text-[12px] font-semibold text-accent-foreground hover:bg-accent/90"
                      >
                        {message.action.label}
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                    {message.followUps?.length > 0 && (
                      <div className="mt-3">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                          Pergunte também
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {message.followUps.map((followUp) => (
                            <button
                              key={followUp}
                              onClick={() => ask(followUp)}
                              className="rounded-full border border-border bg-background px-2.5 py-1 text-left text-[11px] text-foreground transition-colors hover:border-accent/40 hover:text-accent"
                            >
                              {followUp}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {thinking && (
                <div className="flex items-center gap-1.5 rounded-2xl border border-border bg-background px-3 py-2.5">
                  {[0, 1, 2].map((dot) => (
                    <span
                      key={dot}
                      className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground"
                      style={{ animationDelay: `${dot * 120}ms` }}
                    />
                  ))}
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <div className="flex gap-1.5 overflow-x-auto px-4 pb-2 scroll-slim">
              {suggestions().map((item) => (
                <button
                  key={item}
                  onClick={() => ask(item)}
                  className="shrink-0 rounded-full border border-border bg-background px-2.5 py-1.5 text-[11px] font-medium text-foreground transition-colors hover:border-accent/40 hover:text-accent"
                >
                  {item}
                </button>
              ))}
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                ask();
              }}
              className="flex items-center gap-2 border-t border-border/70 bg-background/60 p-3"
            >
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Pergunte sobre suas vendas"
                aria-label="Sua pergunta"
                className="h-11 flex-1 rounded-xl border border-border bg-card px-3 text-[13px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <button
                type="submit"
                aria-label="Enviar pergunta"
                disabled={!input.trim()}
                className="press grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}