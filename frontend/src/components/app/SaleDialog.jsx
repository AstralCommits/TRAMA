import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import FormDialog from "./FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useWorkspace } from "@/hooks/useWorkspace";
import { CHANNELS, CITIES } from "@/lib/analytics";
import { brl, todayISO } from "@/lib/format";

export default function SaleDialog({ open, onOpenChange, productId }) {
  const { products, addSale } = useWorkspace();
  const [form, setForm] = useState({
    product_id: "",
    quantity: 1,
    unit_price: 0,
    date: todayISO(),
    city: CITIES[0],
    channel: CHANNELS[0],
  });
  const [saving, setSaving] = useState(false);

  const selected = useMemo(() => products.find((item) => item.id === form.product_id), [products, form.product_id]);
  const total = (Number(form.quantity) || 0) * (Number(form.unit_price) || 0);

  useEffect(() => {
    if (!open) return;
    const initial = products.find((item) => item.id === productId) || products[0];
    setForm({
      product_id: initial?.id || "",
      quantity: 1,
      unit_price: Number(initial?.price) || 0,
      date: todayISO(),
      city: CITIES[0],
      channel: CHANNELS[0],
    });
  }, [open, productId, products]);

  const changeProduct = (id) => {
    const product = products.find((item) => item.id === id);
    setForm((prev) => ({ ...prev, product_id: id, unit_price: Number(product?.price) || 0 }));
  };

  const save = async () => {
    if (!selected || form.quantity < 1) return;
    setSaving(true);
    try {
      await addSale({
        product_id: selected.id,
        product_name: selected.name,
        category: selected.category || "",
        quantity: Number(form.quantity),
        unit_price: Number(form.unit_price),
        date: form.date,
        city: form.city,
        channel: form.channel,
        total: Number(total.toFixed(2)),
        source: "manual",
      });
      toast.success("Venda salva");
      onOpenChange(false);
    } catch {
      toast.error("Não foi possível salvar a venda.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Cadastrar venda"
      description="Escolha a peça, a quantidade e o valor. Leva menos de um minuto."
      footer={
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground">Total desta venda</p>
            <p className="font-heading text-[20px] font-semibold text-foreground">{brl(total)}</p>
          </div>
          <button
            onClick={save}
            disabled={saving || !selected || form.quantity < 1}
            className="press min-h-[46px] rounded-xl bg-accent px-5 text-[14px] font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-50"
          >
            {saving ? "Salvando..." : "Salvar venda"}
          </button>
        </div>
      }
    >
      {products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-6 text-center">
          <p className="text-[14px] font-semibold text-foreground">Cadastre uma peça primeiro</p>
          <p className="mt-1 text-[13px] text-muted-foreground">A venda precisa estar ligada a uma peça do catálogo.</p>
          <Link
            to="/app/catalogo"
            onClick={() => onOpenChange(false)}
            className="mt-3 inline-flex min-h-[44px] items-center rounded-xl bg-primary px-4 text-[13px] font-semibold text-primary-foreground"
          >
            Ir para o catálogo
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <Label className="text-[13px]">Produto</Label>
            <Select value={form.product_id} onValueChange={changeProduct}>
              <SelectTrigger className="mt-1.5 h-11 rounded-xl">
                <SelectValue placeholder="Escolha a peça" />
              </SelectTrigger>
              <SelectContent className="z-50">
                {products.map((product) => (
                  <SelectItem key={product.id} value={product.id} className="text-[13px]">
                    {product.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selected?.category && (
              <p className="mt-1.5 text-[12px] text-muted-foreground">Categoria: {selected.category}</p>
            )}
          </div>

          <div>
            <Label className="text-[13px]">Quantidade</Label>
            <div className="mt-1.5 flex items-center gap-2">
              <button
                onClick={() => setForm((prev) => ({ ...prev, quantity: Math.max(1, prev.quantity - 1) }))}
                aria-label="Diminuir quantidade"
                className="press grid h-11 w-11 place-items-center rounded-xl border border-border bg-white text-foreground hover:bg-secondary"
              >
                <Minus className="h-4 w-4" />
              </button>
              <Input
                type="number"
                min={1}
                value={form.quantity}
                onChange={(event) => setForm((prev) => ({ ...prev, quantity: Math.max(1, Number(event.target.value) || 1) }))}
                className="h-11 rounded-xl text-center text-[15px] font-semibold"
              />
              <button
                onClick={() => setForm((prev) => ({ ...prev, quantity: prev.quantity + 1 }))}
                aria-label="Aumentar quantidade"
                className="press grid h-11 w-11 place-items-center rounded-xl border border-border bg-white text-foreground hover:bg-secondary"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="text-[13px]">Cidade do cliente</Label>
              <Select value={form.city} onValueChange={(value) => setForm((prev) => ({ ...prev, city: value }))}>
                <SelectTrigger className="mt-1.5 h-11 rounded-xl">
                  <SelectValue placeholder="Escolha a cidade" />
                </SelectTrigger>
                <SelectContent className="z-50">
                  {CITIES.map((city) => (
                    <SelectItem key={city} value={city} className="text-[13px]">
                      {city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-[13px]">Canal da venda</Label>
              <Select value={form.channel} onValueChange={(value) => setForm((prev) => ({ ...prev, channel: value }))}>
                <SelectTrigger className="mt-1.5 h-11 rounded-xl">
                  <SelectValue placeholder="Escolha o canal" />
                </SelectTrigger>
                <SelectContent className="z-50">
                  {CHANNELS.map((channel) => (
                    <SelectItem key={channel} value={channel} className="text-[13px]">
                      {channel}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="sale-price" className="text-[13px]">Valor por peça</Label>
              <Input
                id="sale-price"
                type="number"
                min={0}
                step="0.01"
                value={form.unit_price}
                onChange={(event) => setForm((prev) => ({ ...prev, unit_price: Number(event.target.value) || 0 }))}
                className="mt-1.5 h-11 rounded-xl"
              />
            </div>
            <div>
              <Label htmlFor="sale-date" className="text-[13px]">Data</Label>
              <Input
                id="sale-date"
                type="date"
                max={todayISO()}
                value={form.date}
                onChange={(event) => setForm((prev) => ({ ...prev, date: event.target.value }))}
                className="mt-1.5 h-11 rounded-xl"
              />
            </div>
          </div>
        </div>
      )}
    </FormDialog>
  );
}