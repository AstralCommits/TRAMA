import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle, Calculator, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useWorkspace } from "@/hooks/useWorkspace";
import { kpis } from "@/lib/analytics";
import { brl } from "@/lib/format";
import PageHeader from "@/components/app/PageHeader";
import CountUp from "@/components/app/CountUp";
import { Slider } from "@/components/ui/slider";

export const Route = createFileRoute("/_workspace/app/simular")({
  head: () => ({ meta: [{ title: "Simular · TRAMA" }] }),
  component: SimulatePage,
});

function SimulatePage() {
  const { sales, products, simulations, saveSimulation, deleteSimulation, canEdit } = useWorkspace();
  const k = useMemo(() => kpis(sales, products), [sales, products]);
  const [drop, setDrop] = useState(20);
  const [saving, setSaving] = useState(false);

  const current = k.revenue;
  const simulated = current * (1 - drop / 100);
  const difference = current - simulated;

  const save = async () => {
    setSaving(true);
    try {
      await saveSimulation({
        drop_percent: drop,
        current_revenue: Number(current.toFixed(2)),
        simulated_revenue: Number(simulated.toFixed(2)),
        label: `Queda de ${drop}%`,
      });
      toast.success("Simulação salva");
    } catch {
      toast.error("Não foi possível salvar agora.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Simular"
        subtitle="Quanto você perderia se vendesse menos?"
      />

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <div className="flex items-baseline justify-between">
            <p className="text-[13px] font-medium text-foreground">Queda nas vendas</p>
            <p className="font-heading text-[22px] font-semibold text-accent">{drop}%</p>
          </div>
          <div className="mt-4">
            <Slider value={[drop]} onValueChange={(value) => setDrop(value[0])} max={80} step={5} aria-label="Percentual de queda" />
            <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
              <span>0%</span>
              <span>40%</span>
              <span>80%</span>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-background/70 p-4">
              <p className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground">Faturamento atual</p>
              <p className="mt-1 font-heading text-[22px] font-semibold text-foreground">
                <CountUp value={current} format={brl} />
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">Com base no mês atual.</p>
            </div>
            <div className="rounded-xl border border-accent/30 bg-accent-soft/50 p-4">
              <p className="text-[11px] uppercase tracking-[0.1em] text-accent">Faturamento simulado</p>
              <p className="mt-1 font-heading text-[22px] font-semibold text-foreground">
                <CountUp value={simulated} format={brl} />
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">Diferença de {brl(difference)}.</p>
            </div>
          </div>

          {canEdit("simular") && (
            <button
              onClick={save}
              disabled={saving || current === 0}
              className="press mt-4 inline-flex min-h-[46px] items-center gap-1.5 rounded-xl bg-accent px-5 text-[14px] font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-50"
            >
              <Save className="h-4 w-4" /> {saving ? "Salvando..." : "Salvar simulação"}
            </button>
          )}

          <div className="mt-4 flex items-start gap-2 rounded-xl bg-secondary/60 px-3 py-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <p className="text-[12px] leading-relaxed text-muted-foreground">
              É só uma conta para ajudar a planejar, não uma previsão.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <h2 className="font-heading text-[15px] font-semibold text-foreground">Simulações salvas</h2>
          <p className="text-[12px] text-muted-foreground">Ficam guardadas para você comparar depois.</p>

          {simulations.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-border px-4 py-8 text-center">
              <Calculator className="mx-auto h-5 w-5 text-muted-foreground" />
              <p className="mt-2 text-[13px] text-muted-foreground">Nenhuma simulação salva ainda.</p>
            </div>
          ) : (
            <ul className="mt-3 space-y-2">
              {simulations.map((simulation) => (
                <li key={simulation.id} className="flex items-center gap-3 rounded-xl border border-border bg-background/60 px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-foreground">
                      {simulation.label || `Queda de ${simulation.drop_percent}%`}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {brl(simulation.current_revenue)} → {brl(simulation.simulated_revenue)}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteSimulation(simulation.id)}
                    aria-label="Excluir simulação"
                    className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}