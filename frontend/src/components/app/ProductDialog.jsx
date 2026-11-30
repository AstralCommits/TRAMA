import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import FormDialog from "./FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useWorkspace } from "@/hooks/useWorkspace";
import { prepareProductPhoto } from "@/lib/imageUpload";

const SIZE_OPTIONS = ["P", "M", "G", "GG", "XG"];

export default function ProductDialog({ open, onOpenChange, product }) {
  const { categories, addProduct, updateProduct } = useWorkspace();
  const [form, setForm] = useState({ name: "", category: "", tags: "", sizes: [], price: "", description: "", photos: [] });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setForm({
      name: product?.name || "",
      category: product?.category || "",
      tags: (product?.tags || []).join(", "),
      sizes: product?.sizes || [],
      price: product?.price ?? "",
      description: product?.description || "",
      photos: product?.photos || [],
    });
  }, [open, product]);

  const addPhotos = async (files) => {
    const list = Array.from(files || []).slice(0, 6 - form.photos.length);
    if (!list.length) return;
    setUploading(true);
    try {
      const urls = [];
      for (const file of list) {
        urls.push(await prepareProductPhoto(file));
      }
      setForm((prev) => ({ ...prev, photos: [...prev.photos, ...urls].slice(0, 6) }));
    } catch {
      toast.error("Não foi possível carregar a foto.");
    } finally {
      setUploading(false);
    }
  };

  const toggleSize = (size) => {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(size) ? prev.sizes.filter((item) => item !== size) : [...prev.sizes, size],
    }));
  };

  const save = async () => {
    if (!form.name.trim()) {
      toast.error("Dê um nome para a peça.");
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      category: form.category.trim() || "Sem categoria",
      tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      sizes: form.sizes,
      price: Number(form.price) || 0,
      description: form.description.trim(),
      photos: form.photos,
    };
    try {
      if (product) {
        await updateProduct(product.id, payload);
        toast.success("Peça atualizada");
      } else {
        await addProduct(payload);
        toast.success("Peça cadastrada");
      }
      onOpenChange(false);
    } catch {
      toast.error("Não foi possível salvar a peça.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={product ? "Editar peça" : "Cadastrar peça"}
      description="A foto ajuda a reconhecer a peça depois, nas vendas e nas buscas."
      footer={
        <div className="flex justify-end gap-2">
          <button
            onClick={() => onOpenChange(false)}
            className="press min-h-[46px] rounded-xl border border-border bg-white px-4 text-[14px] font-semibold text-foreground hover:bg-secondary"
          >
            Cancelar
          </button>
          <button
            onClick={save}
            disabled={saving}
            className="press min-h-[46px] rounded-xl bg-accent px-5 text-[14px] font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-50"
          >
            {saving ? "Salvando..." : "Salvar peça"}
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <div>
          <Label className="text-[13px]">Fotos da peça</Label>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {form.photos.map((photo) => (
              <div key={photo} className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-border">
                <img src={photo} alt="Foto da peça" className="h-full w-full object-cover" />
                <button
                  onClick={() => setForm((prev) => ({ ...prev, photos: prev.photos.filter((item) => item !== photo) }))}
                  aria-label="Remover foto"
                  className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-foreground/70 text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            {form.photos.length < 6 && (
              <button
                onClick={() => inputRef.current?.click()}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  addPhotos(event.dataTransfer.files);
                }}
                className="flex aspect-[3/4] flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border bg-background/60 px-2 text-center transition-colors hover:border-accent/50 hover:bg-accent-soft/40"
              >
                {uploading ? <Loader2 className="h-5 w-5 animate-spin text-accent" /> : <ImagePlus className="h-5 w-5 text-muted-foreground" />}
                <span className="text-[11px] leading-tight text-muted-foreground">
                  Arraste aqui ou toque para escolher do celular · até 6
                </span>
              </button>
            )}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(event) => addPhotos(event.target.files)}
          />
        </div>

        <div>
          <Label htmlFor="product-name" className="text-[13px]">Nome da peça</Label>
          <Input
            id="product-name"
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="Ex.: Short jeans cintura alta"
            className="mt-1.5 h-11 rounded-xl"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="product-category" className="text-[13px]">Categoria</Label>
            <Input
              id="product-category"
              list="product-categories"
              value={form.category}
              onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
              placeholder="Ex.: Shorts"
              className="mt-1.5 h-11 rounded-xl"
            />
            <datalist id="product-categories">
              {categories.map((category) => (
                <option key={category} value={category} />
              ))}
            </datalist>
          </div>
          <div>
            <Label htmlFor="product-price" className="text-[13px]">Preço</Label>
            <Input
              id="product-price"
              type="number"
              min={0}
              step="0.01"
              value={form.price}
              onChange={(event) => setForm((prev) => ({ ...prev, price: event.target.value }))}
              placeholder="0,00"
              className="mt-1.5 h-11 rounded-xl"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="product-tags" className="text-[13px]">Etiquetas</Label>
          <Input
            id="product-tags"
            value={form.tags}
            onChange={(event) => setForm((prev) => ({ ...prev, tags: event.target.value }))}
            placeholder="Separe por vírgula: short jeans, cintura alta"
            className="mt-1.5 h-11 rounded-xl"
          />
        </div>

        <div>
          <Label className="text-[13px]">Tamanhos</Label>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {SIZE_OPTIONS.map((size) => (
              <button
                key={size}
                onClick={() => toggleSize(size)}
                className={`min-h-[40px] min-w-[48px] rounded-xl border px-3 text-[13px] font-semibold transition-colors ${
                  form.sizes.includes(size)
                    ? "border-accent bg-accent-soft text-accent"
                    : "border-border bg-white text-muted-foreground hover:border-primary/20"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label htmlFor="product-description" className="text-[13px]">Descrição</Label>
          <Textarea
            id="product-description"
            value={form.description}
            onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
            placeholder="Tecido, caimento, detalhes..."
            className="mt-1.5 min-h-[80px] rounded-xl"
          />
        </div>

        {form.photos.length > 0 && (
          <button
            onClick={() => setForm((prev) => ({ ...prev, photos: [] }))}
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-destructive hover:underline"
          >
            <Trash2 className="h-3.5 w-3.5" /> Remover todas as fotos
          </button>
        )}
      </div>
    </FormDialog>
  );
}