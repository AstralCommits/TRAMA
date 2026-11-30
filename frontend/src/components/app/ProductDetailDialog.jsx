import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pencil, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { brl, dateBR, num } from "@/lib/format";

export default function ProductDetailDialog({ open, onOpenChange, product, sold, revenue, onEdit, onDelete, canEdit }) {
  const [index, setIndex] = useState(0);
  const photos = product?.photos?.length ? product.photos : [];

  useEffect(() => {
    setIndex(0);
  }, [product?.id]);

  if (!product) return null;

  const move = (direction) => {
    if (photos.length < 2) return;
    setIndex((prev) => (prev + direction + photos.length) % photos.length);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92vh] w-full flex-col gap-0 overflow-hidden rounded-t-2xl rounded-b-none border-border bg-card p-0 sm:max-w-2xl sm:rounded-2xl">
        <DialogTitle className="sr-only">{product.name}</DialogTitle>
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-secondary sm:aspect-[16/9]">
          {photos.length > 0 ? (
            <img src={photos[index]} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-[13px] text-muted-foreground">Sem foto</div>
          )}
          {photos.length > 1 && (
            <>
              <button
                onClick={() => move(-1)}
                aria-label="Foto anterior"
                className="absolute left-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-foreground backdrop-blur hover:bg-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => move(1)}
                aria-label="Próxima foto"
                className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-foreground backdrop-blur hover:bg-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
                {photos.map((photo, dot) => (
                  <span
                    key={photo}
                    className={`h-1.5 w-1.5 rounded-full ${dot === index ? "bg-white" : "bg-white/50"}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 scroll-slim">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">{product.category}</p>
              <h3 className="mt-1 font-heading text-[20px] font-semibold leading-tight text-foreground">{product.name}</h3>
            </div>
            <span className="font-heading text-[18px] font-semibold text-foreground">{brl(product.price)}</span>
          </div>

          {product.description && (
            <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">{product.description}</p>
          )}

          <div className="mt-4 flex flex-wrap gap-1.5">
            {(product.sizes || []).map((size) => (
              <span key={size} className="rounded-lg border border-border bg-background px-2.5 py-1 text-[12px] font-semibold text-foreground">
                {size}
              </span>
            ))}
            {(product.tags || []).map((tag) => (
              <span key={tag} className="rounded-lg bg-secondary px-2.5 py-1 text-[12px] text-muted-foreground">
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-border bg-background/60 p-3">
            <div>
              <p className="text-[11px] text-muted-foreground">Vendidas</p>
              <p className="font-heading text-[16px] font-semibold text-foreground">{num(sold)}</p>
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">Faturamento</p>
              <p className="font-heading text-[16px] font-semibold text-foreground">{brl(revenue)}</p>
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">Última venda</p>
              <p className="font-heading text-[16px] font-semibold text-foreground">
                {product.lastSale ? dateBR(product.lastSale) : "—"}
              </p>
            </div>
          </div>
        </div>

        {canEdit && (
          <div className="flex gap-2 border-t border-border/70 px-5 py-3.5">
            <button
              onClick={onEdit}
              className="press inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-white text-[13px] font-semibold text-foreground hover:bg-secondary"
            >
              <Pencil className="h-3.5 w-3.5" /> Editar peça
            </button>
            <button
              onClick={onDelete}
              className="press inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-destructive/30 bg-destructive/5 px-4 text-[13px] font-semibold text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="h-3.5 w-3.5" /> Excluir
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}