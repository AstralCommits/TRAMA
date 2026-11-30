import { ArrowUpRight, Sparkles, TrendingUp } from "lucide-react";

const bars = [34, 46, 39, 58, 52, 71];
const trend = [
  { name: "Short jeans", value: "+24%" },
  { name: "Cropped moletom", value: "+12%" },
  { name: "Camiseta básica", value: "−6%" },
];

export default function DashboardMock() {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-site-apricot/40 blur-2xl" />
      <div className="relative rounded-[1.6rem] border border-site-line bg-site-surface/90 p-4 shadow-[0_30px_70px_-40px_rgba(122,74,48,0.55)] backdrop-blur-xl sm:p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-site-clay" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-site-ink-soft">
              Painel · Boa Trama
            </span>
          </div>
          <span className="rounded-full bg-site-olive-soft px-2 py-0.5 text-[11px] font-semibold text-site-olive">
            exemplo
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-site-line bg-site-canvas/70 p-3">
            <p className="text-[11px] font-medium text-site-ink-soft">Faturamento do mês</p>
            <p className="mt-1 font-serif text-xl font-semibold text-site-ink">R$ 18.420</p>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-success">
              <ArrowUpRight className="h-3 w-3" /> 12% vs. mês anterior
            </p>
          </div>
          <div className="rounded-2xl border border-site-line bg-site-canvas/70 p-3">
            <p className="text-[11px] font-medium text-site-ink-soft">Peças vendidas</p>
            <p className="mt-1 font-serif text-xl font-semibold text-site-ink">742</p>
            <p className="mt-0.5 text-[11px] font-medium text-site-ink-soft">preço médio R$ 24,82</p>
          </div>
        </div>

        <div className="mt-3 rounded-2xl border border-site-line bg-white p-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-site-ink">Últimos 6 meses</p>
            <TrendingUp className="h-3.5 w-3.5 text-site-clay" />
          </div>
          <div className="mt-3 flex h-20 items-end gap-2">
            {bars.map((h, i) => (
              <div key={i} className="flex-1">
                <div
                  className="w-full rounded-t-md bg-site-clay"
                  style={{ height: `${h}px` }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3 rounded-2xl border border-site-line bg-site-canvas/70 p-3">
          <p className="text-[11px] font-semibold text-site-ink">Em alta no seu negócio</p>
          <ul className="mt-2 space-y-1.5">
            {trend.map((t) => (
              <li key={t.name} className="flex items-center justify-between text-[11px]">
                <span className="text-site-ink-soft">{t.name}</span>
                <span
                  className={`font-semibold ${
                    t.value.startsWith("−") ? "text-destructive" : "text-success"
                  }`}
                >
                  {t.value}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-2xl bg-site-olive-deep px-3 py-2.5 text-site-cream">
          <Sparkles className="h-3.5 w-3.5 text-site-apricot" />
          <p className="text-[11px] leading-snug">
            Sugestão: produza mais <strong className="font-semibold">short jeans</strong> este mês.
          </p>
        </div>
      </div>
    </div>
  );
}