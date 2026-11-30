import Logo from "./Logo";

export default function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-site-ink text-site-cream">
      <div className="pointer-events-none absolute inset-0 thread-field-light" />
      <div className="relative mx-auto max-w-6xl px-5 py-12">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xs">
            <Logo tone="light" />
            <p className="mt-4 text-[14px] leading-relaxed text-site-cream/70">
              Valorizando o Agreste pernambucano com informação.
            </p>
          </div>

          <nav className="flex flex-col gap-2.5 text-[14px] sm:items-end" aria-label="Rodapé">
            <a href="#como-funciona" className="text-site-cream/75 transition-colors hover:text-site-apricot">
              Como funciona
            </a>
            <a href="#recursos" className="text-site-cream/75 transition-colors hover:text-site-apricot">
              Recursos
            </a>
            <a href="#cookies" className="text-site-cream/75 transition-colors hover:text-site-apricot">
              Cookies
            </a>
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-site-cream/15 pt-6 text-[13px] text-site-cream/60 sm:flex-row sm:items-center sm:justify-between">
          <p>Projeto Integrador · Senac PE · 2026</p>
          <p>TRAMA · Polo Têxtil do Agreste</p>
        </div>
      </div>
    </footer>
  );
}