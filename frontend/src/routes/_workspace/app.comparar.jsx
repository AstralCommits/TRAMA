import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeftRight, Building2, Info, Lock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useWorkspace } from "@/hooks/useWorkspace";
import { PARTNER_BENCHMARK, kpis, productStats, regionPercentile } from "@/lib/analytics";
import { brl, num, pctLabel } from "@/lib/format";
import PageHeader from "@/components/app/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/_workspace/app/comparar")({
  head: () => ({ meta: [{ title: "Comparar · TRAMA" }] }),
  component: ComparePage,
});

function CompareBar({ label, a, b, format }) {
  const max = Math.max(a, b, 1);
  return (
    <div className="py-2.5">
      <div className="flex items-center justify-between text-[12px]">
        <span className="font-medium text-foreground">{format(a)}</span>
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium text-foreground">{format(b)}</span>
      </div>
      <div className="mt-1.5 flex items-center gap-2">
        <div className="flex flex-1 justify-end overflow-hidden rounded-full bg-secondary">
          <div className="h-1.5 rounded-full bg-primary" style={{ width: `${(Math.max(a, 0) / max) * 100}%` }} />
        </div>
        <div className="flex flex-1 overflow-hidden rounded-full bg-secondary">
          <div className="h-1.5 rounded-full bg-accent" style={{ width: `${(Math.max(b, 0) / max) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}

function ComparePage() {
  const { sales, products, company, updateCompany } = useWorkspace();
  const stats = useMemo(
    () => productStats(sales, products).filter((item) => item.qty > 0).sort((a, b) => b.revenue - a.revenue),
    [sales, products]
  );
  const k = useMemo(() => kpis(sales, products), [sales, products]);
  const [leftId, setLeftId] = useState(stats[0]?.id || "");
  const [rightId, setRightId] = useState(stats[1]?.id || "");
  const [savingShare, setSavingShare] = useState(false);

  const left = stats.find((item) => item.id === leftId) || stats[0];
  const right = stats.find((item) => item.id === rightId) || stats[1];
  const percentile = regionPercentile(k.revenue);

  const toggleShare = async (value) => {
    setSavingShare(true);
    try {
      await updateCompany({ share_enabled: value });
      toast.success(value ? "Compartilhamento ligado" : "Compartilhamento desligado");
    } catch {
      toast.error("Não foi possível alterar agora.");
    } finally {
      setSavingShare(false);
    }
  };

  return (
    <div>
      <PageHeader title="Comparar" subtitle="Veja seus produtos lado a lado e como você está na região." />

      <Tabs defaultValue="produtos">
        <TabsList className="mb-4 h-11 rounded-xl bg-secondary p-1">
          <TabsTrigger value="produtos" className="h-9 rounded-lg px-4 text-[13px] font-semibold data-[state=active]:bg-white">
            Entre meus produtos
          </TabsTrigger>
          <TabsTrigger value="mercado" className="h-9 rounded-lg px-4 text-[13px] font-semibold data-[state=active]:bg-white">
            Com o mercado
          </TabsTrigger>
        </TabsList>

        <TabsContent value="produtos">
          {!left || !right ? (
            <div className="rounded-2xl border border-dashed border-border bg-card/60 px-5 py-10 text-center">
              <ArrowLeftRight className="mx-auto h-6 w-6 text-muted-foreground" />
              <p className="mt-3 text-[14px] font-semibold text-foreground">Precisa de dois produtos com vendas</p>
              <p className="mt-1 text-[13px] text-muted-foreground">
                Cadastre vendas de pelo menos duas peças para comparar.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-primary">Produto A</p>
                  <Select value={left.id} onValueChange={setLeftId}>
                    <SelectTrigger className="h-11 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="z-50">
                      {stats.map((item) => (
                        <SelectItem key={item.id} value={item.id} className="text-[13px]">
                          {item.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-accent">Produto B</p>
                  <Select value={right.id} onValueChange={setRightId}>
                    <SelectTrigger className="h-11 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="z-50">
                      {stats.map((item) => (
                        <SelectItem key={item.id} value={item.id} className="text-[13px]">
                          {item.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mt-4 divide-y divide-border/60">
                <CompareBar label="Peças vendidas (total)" a={left.qty} b={right.qty} format={num} />
                <CompareBar label="Faturamento (total)" a={left.revenue} b={right.revenue} format={brl} />
                <CompareBar label="Preço médio" a={left.avgPrice} b={right.avgPrice} format={brl} />
                <CompareBar label="Variação no mês" a={left.growth} b={right.growth} format={pctLabel} />
              </div>

              <p className="mt-4 rounded-xl bg-background/70 px-3 py-2.5 text-[13px] leading-relaxed text-foreground">
                <span className="font-semibold">{left.name}</span> faturou {brl(left.revenue)} e{" "}
                <span className="font-semibold">{right.name}</span> faturou {brl(right.revenue)}.{" "}
                {left.revenue >= right.revenue
                  ? `${left.name} está na frente.`
                  : `${right.name} está na frente.`}
              </p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="mercado" className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-heading text-[15px] font-semibold text-foreground">Média da região</h2>
                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                  Seus números entram somados e arredondados. Ninguém vê o nome da sua empresa.
                </p>
              </div>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-secondary text-muted-foreground">
                <Lock className="h-4 w-4" />
              </span>
            </div>

            <div className="mt-4 rounded-xl bg-primary px-4 py-4 text-primary-foreground">
              <p className="text-[12px] uppercase tracking-[0.12em] text-primary-foreground/60">Sua posição</p>
              <p className="mt-1 font-heading text-[19px] font-semibold leading-snug">
                Seu faturamento é maior que o de {percentile}% das confecções da região.
              </p>
              <p className="mt-1 text-[12px] text-primary-foreground/70">
                Baseado no faturamento de {brl(k.revenue)} neste mês.
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 px-3.5 py-3">
              <div>
                <p className="text-[13px] font-semibold text-foreground">Ligar compartilhamento</p>
                <p className="text-[11px] text-muted-foreground">Desligável a qualquer momento.</p>
              </div>
              <Switch
                checked={Boolean(company?.share_enabled)}
                onCheckedChange={toggleShare}
                disabled={savingShare}
                aria-label="Ligar compartilhamento"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <h2 className="font-heading text-[15px] font-semibold text-foreground">Empresas parceiras</h2>
            <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
              Só quem também compartilha entra. Aparece o porte e a cidade, nunca o nome.
            </p>
            <ul className="mt-3 space-y-2">
              {PARTNER_BENCHMARK.map((partner, index) => (
                <li key={index} className="flex items-center gap-3 rounded-xl border border-border bg-background/60 px-3 py-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-secondary text-muted-foreground">
                    <Building2 className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium text-foreground">Confecção {partner.size.toLowerCase()}</p>
                    <p className="text-[11px] text-muted-foreground">{partner.city}</p>
                  </div>
                  <span className="text-[12px] font-semibold text-foreground">{brl(partner.revenue)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-secondary/60 px-3 py-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <p className="text-[12px] leading-relaxed text-muted-foreground">
                Números de exemplo. Na versão real, a média é calculada só com empresas que autorizaram.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-border bg-card/60 px-3 py-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <p className="text-[12px] leading-relaxed text-muted-foreground">
              A posição na região usa o faturamento do mês atual, contado até hoje.
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}