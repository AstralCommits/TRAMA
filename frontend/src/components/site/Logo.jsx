import { Image } from "@/components/ui/image";
import { LOGO_T_URL } from "@/lib/brand";

// A logo é um PNG com fundo transparente: nenhuma cor de fundo é aplicada aqui.
export function LogoMark({ className = "h-9 w-9" }) {
  return (
    <span className={`inline-block shrink-0 ${className}`}>
      <Image src={LOGO_T_URL} alt="TRAMA" className="h-full w-full object-contain" />
    </span>
  );
}

export default function Logo({ tone = "dark", className = "" }) {
  const light = tone === "light";
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className="h-9 w-9" />
      <span
        className={`font-display text-[1.3rem] font-semibold leading-none tracking-[0.18em] ${
          light ? "text-site-cream" : "text-site-ink"
        }`}
      >
        TRAMA
      </span>
    </span>
  );
}