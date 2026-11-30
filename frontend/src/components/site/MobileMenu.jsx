import { ArrowRight } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import Logo from "./Logo";

const LINKS = [
  { href: "#conhecer", label: "A Trama" },
  { href: "#recursos", label: "Recursos" },
  { href: "#como-funciona", label: "Como funciona" },
];

export default function MobileMenu({ open, onOpenChange, onEnter, onSignUp }) {
  const close = () => onOpenChange(false);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[86vw] max-w-[320px] border-l border-site-line bg-site-canvas p-0">
        <SheetHeader className="sr-only">
          <SheetTitle>Menu do site</SheetTitle>
        </SheetHeader>

        <div className="flex h-full flex-col p-5">
          <Logo />

          <nav className="mt-6 space-y-1" aria-label="Navegação do site">
            {LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={close}
                className="flex min-h-[46px] items-center rounded-xl px-3 text-[15px] font-semibold text-site-ink transition-colors hover:bg-site-sand"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-auto space-y-2">
            <button
              onClick={() => {
                close();
                onSignUp();
              }}
              className="press inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-site-clay px-5 text-[15px] font-semibold text-site-cream hover:bg-site-clay-deep"
            >
              Criar conta da empresa <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                close();
                onEnter();
              }}
              className="press inline-flex min-h-[46px] w-full items-center justify-center rounded-full border border-site-line-strong bg-site-surface px-5 text-[14px] font-semibold text-site-ink hover:bg-site-sand"
            >
              Já tenho conta
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}