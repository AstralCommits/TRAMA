import { useEffect, useState } from "react";
import { Cookie } from "lucide-react";

const KEY = "trama.cookie-choice";

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  const choose = (value) => {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      /* preferência apenas local */
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div id="cookies" className="fixed inset-x-3 bottom-3 z-50 sm:inset-x-auto sm:left-6 sm:max-w-md">
      <div className="rounded-2xl border border-site-line bg-site-surface/95 p-4 shadow-[0_24px_60px_-30px_rgba(122,74,48,0.7)] backdrop-blur">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-site-apricot text-site-clay">
            <Cookie className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[14px] font-semibold text-site-ink">Sua privacidade faz parte da trama.</p>
            <p className="mt-1 text-[13px] leading-relaxed text-site-ink-soft">
              Usamos cookies essenciais para o site funcionar. Os outros são opcionais e você escolhe.
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <button
            onClick={() => choose("all")}
            className="press min-h-[44px] flex-1 rounded-full bg-site-clay px-4 text-[13px] font-semibold text-site-cream hover:bg-site-clay-deep"
          >
            Aceitar todos
          </button>
          <button
            onClick={() => choose("essential")}
            className="press min-h-[44px] flex-1 rounded-full border border-site-line-strong bg-white px-4 text-[13px] font-semibold text-site-ink hover:bg-site-sand"
          >
            Só os essenciais
          </button>
        </div>
      </div>
    </div>
  );
}