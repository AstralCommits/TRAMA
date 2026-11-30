import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import Logo from "./Logo";
import MobileMenu from "./MobileMenu";

export default function SiteHeader({ onEnter, onSignUp }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b transition-all duration-300 ${
        scrolled
          ? "border-site-line bg-site-canvas/92 shadow-[0_10px_30px_-24px_rgba(122,74,48,0.55)] backdrop-blur-xl"
          : "border-transparent bg-site-canvas/70 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-5">
        <a href="#top" className="shrink-0" aria-label="TRAMA, início">
          <Logo />
        </a>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navegação principal">
          <a href="#conhecer" className="rounded-full px-3.5 py-2 text-sm font-semibold text-site-ink-soft transition-colors hover:bg-site-sand hover:text-site-ink">
            A Trama
          </a>
          <a href="#recursos" className="rounded-full px-3.5 py-2 text-sm font-semibold text-site-ink-soft transition-colors hover:bg-site-sand hover:text-site-ink">
            Recursos
          </a>
          <a href="#como-funciona" className="rounded-full px-3.5 py-2 text-sm font-semibold text-site-ink-soft transition-colors hover:bg-site-sand hover:text-site-ink">
            Como funciona
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={onEnter}
            className="press hidden rounded-full px-4 py-2.5 text-sm font-semibold text-site-ink hover:bg-site-sand sm:inline-flex"
          >
            Entrar
          </button>
          <button
            onClick={onSignUp}
            className="press inline-flex min-h-[44px] items-center rounded-full bg-site-clay px-5 text-sm font-semibold text-site-cream shadow-[0_10px_24px_-14px_rgba(143,69,41,0.8)] hover:bg-site-clay-deep"
          >
            Cadastrar-se
          </button>
          <button
            onClick={() => setMenuOpen(true)}
            aria-label="Abrir menu"
            className="press grid h-11 w-11 place-items-center rounded-full text-site-ink hover:bg-site-sand md:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      <MobileMenu open={menuOpen} onOpenChange={setMenuOpen} onEnter={onEnter} onSignUp={onSignUp} />
    </header>
  );
}