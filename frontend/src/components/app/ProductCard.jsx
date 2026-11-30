import { ImageOff } from "lucide-react";
import { Image } from "@/components/ui/image";
import { brl, num } from "@/lib/format";

const BADGE_TONES = {
  top: "bg-gold text-[#3B2D23]",
  up: "bg-success text-white",
  low: "bg-destructive text-white",
};

export default function ProductCard({ product, sold, badge, onClick }) {
  return (
    <button
      onClick={onClick}
      className="press group flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-left hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-[0_20px_44px_-30px_rgba(80,50,30,0.55)]"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-secondary">
        {product.photos?.[0] ? (
          <Image
            src={product.photos[0]}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <ImageOff className="h-6 w-6" />
          </div>
        )}
        {badge && (
          <span className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold shadow-sm ${BADGE_TONES[badge.tone] || BADGE_TONES.top}`}>
            {badge.label}
          </span>
        )}
        {product.category && (
          <span className="absolute bottom-2 left-2 rounded-full bg-card/90 px-2 py-0.5 text-[10px] font-semibold text-primary backdrop-blur">
            {product.category}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3">
        <p className="line-clamp-2 text-[13px] font-semibold leading-snug text-foreground">{product.name}</p>
        <div className="mt-auto flex items-end justify-between pt-2">
          <span className="font-heading text-[15px] font-semibold text-foreground">{brl(product.price)}</span>
          <span className="text-[11px] text-muted-foreground">{num(sold)} vendidas</span>
        </div>
      </div>
    </button>
  );
}