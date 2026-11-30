import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import Logo from "@/components/site/Logo";

// Tela cheia compartilhada pelas páginas de acesso, na identidade da TRAMA.
// O conteúdo começa no topo no celular: assim o teclado do aparelho nunca
// esconde os campos nem o botão de enviar.
export function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <div className="relative min-h-[100svh] overflow-y-auto bg-background px-4 pb-10 pt-20 sm:px-6 sm:pb-12 sm:pt-24">
      <Link
        to="/"
        aria-label="Voltar ao site da TRAMA"
        className="press absolute left-4 top-4 z-10 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] font-semibold text-foreground shadow-sm hover:bg-secondary sm:left-6 sm:top-5"
      >
        <ArrowLeft className="h-4 w-4" /> Voltar
      </Link>

      <div className="relative mx-auto w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <Link to="/" aria-label="Início da TRAMA">
            <Logo />
          </Link>
          <h1 className="mt-5 font-serif text-[clamp(1.6rem,4vw,1.9rem)] font-semibold leading-tight text-foreground">{title}</h1>
          {subtitle && <p className="mt-1.5 max-w-sm text-[13.5px] leading-relaxed text-muted-foreground">{subtitle}</p>}
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_24px_60px_-40px_rgba(80,50,30,0.45)] sm:p-7">
          {children}
        </div>
        {footer && <p className="mt-6 text-center text-[13px] text-muted-foreground">{footer}</p>}
        <p className="mt-6 text-center text-[11.5px] leading-relaxed text-muted-foreground">
          Feita no Agreste · Santa Cruz do Capibaribe, Toritama e Caruaru
        </p>
      </div>
    </div>
  );
}