import { useEffect, useState } from "react";
import { ArrowRight, Building2, PlayCircle, Users } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

const profiles = [
  { id: "admin", label: "Administrador", hint: "Vê e altera tudo" },
  { id: "manager", label: "Responsável por setor", hint: "Vê e altera a sua área" },
  { id: "staff", label: "Funcionário", hint: "Só vê o que foi liberado" },
];

const tabs = [
  { id: "demo", label: "Demonstração", icon: PlayCircle },
  { id: "owner", label: "Sou dono(a)", icon: Building2 },
  { id: "staff", label: "Tenho um código", icon: Users },
];

export default function EntryDialog({ open, initialTab = "demo", onOpenChange, onStartDemo, onGoRegister, onGoLogin }) {
  const [tab, setTab] = useState(initialTab);
  const [profile, setProfile] = useState("admin");

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] w-[calc(100vw-1.5rem)] max-w-lg overflow-y-auto rounded-2xl border-site-line bg-site-surface p-0 scroll-slim">
        <div className="p-6 sm:p-7">
          <DialogHeader className="text-left">
            <DialogTitle className="font-serif text-[23px] font-semibold text-site-ink">
              Entrar na TRAMA
            </DialogTitle>
            <DialogDescription className="text-[14px] text-site-ink-soft">
              Leva menos de um minuto.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-5 grid grid-cols-3 gap-1 rounded-xl bg-site-sand p-1">
            {tabs.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-lg px-1 text-[11px] font-semibold transition-colors sm:flex-row sm:gap-1.5 sm:text-[12px] ${
                  tab === item.id
                    ? "bg-site-surface text-site-ink shadow-sm"
                    : "text-site-ink-soft hover:text-site-ink"
                }`}
              >
                <item.icon className="h-4 w-4" strokeWidth={1.7} />
                {item.label}
              </button>
            ))}
          </div>

          {tab === "demo" && (
            <div className="mt-5">
              <p className="text-[14px] leading-relaxed text-site-ink-soft">
                Experimente todos os módulos com uma confecção e dados de exemplo, sem usar
                informações reais da sua empresa.
              </p>

              <p className="mt-5 text-[12px] font-semibold uppercase tracking-[0.12em] text-site-olive">
                Escolha um perfil
              </p>
              <div className="mt-2 space-y-2">
                {profiles.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setProfile(item.id)}
                    aria-pressed={profile === item.id}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                      profile === item.id
                        ? "border-site-clay bg-site-clay-soft"
                        : "border-site-line bg-white hover:border-site-clay/40"
                    }`}
                  >
                    <span>
                      <span className="block text-[14px] font-semibold text-site-ink">
                        {item.label}
                      </span>
                      <span className="block text-[12px] text-site-ink-soft">{item.hint}</span>
                    </span>
                    <span
                      className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                        profile === item.id ? "border-site-clay bg-site-clay" : "border-site-line-strong"
                      }`}
                    />
                  </button>
                ))}
              </div>

              <button
                onClick={() => onStartDemo(profile)}
                className="press mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-site-clay px-5 text-[15px] font-semibold text-site-cream hover:bg-site-clay-deep"
              >
                Entrar na demonstração
                <ArrowRight className="h-4 w-4" />
              </button>
              <p className="mt-3 text-center text-[12px] text-site-ink-soft">
                Dados de exemplo. Nada da sua empresa é usado.
              </p>
            </div>
          )}

          {tab === "owner" && (
            <div className="mt-5">
              <p className="text-[14px] leading-relaxed text-site-ink-soft">
                Crie a conta da sua confecção. Depois de entrar, você cadastra o nome da empresa, o
                CNPJ e o código de acesso da equipe.
              </p>
              <button
                onClick={onGoRegister}
                className="press mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-site-clay px-5 text-[15px] font-semibold text-site-cream hover:bg-site-clay-deep"
              >
                Criar conta da empresa
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={onGoLogin}
                className="press mt-2 inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-site-line-strong bg-white px-5 text-[14px] font-semibold text-site-ink hover:bg-site-sand"
              >
                Já tenho conta
              </button>
            </div>
          )}

          {tab === "staff" && (
            <div className="mt-5">
              <p className="text-[14px] leading-relaxed text-site-ink-soft">
                Trabalha numa confecção? Com a TRAMA ligada ao servidor, você entra na empresa com o
                código de acesso que o responsável passar, como{" "}
                <span className="font-semibold text-site-ink">FIO-4821</span>. Nesta versão, veja como
                cada perfil da equipe usa a plataforma pela demonstração.
              </p>
              <button
                onClick={() => onStartDemo("staff")}
                className="press mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-site-clay px-5 text-[15px] font-semibold text-site-cream hover:bg-site-clay-deep"
              >
                Ver a demonstração como funcionário
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={onGoLogin}
                className="press mt-2 inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-site-line-strong bg-white px-5 text-[14px] font-semibold text-site-ink hover:bg-site-sand"
              >
                Já tenho conta
              </button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}