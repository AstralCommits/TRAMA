import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Boxes, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useWorkspace } from "@/hooks/useWorkspace";
import { brl, num } from "@/lib/format";
import PageHeader from "@/components/app/PageHeader";
import EmptyState from "@/components/app/EmptyState";
import StatusPill from "@/components/app/StatusPill";
import FormDialog from "@/components/app/FormDialog";
import ConfirmDialog from "@/components/app/ConfirmDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_workspace/app/estoque")({
  head: () => ({ meta: [{ title: "Estoque · TRAMA" }] }),
  component: StockPage,
});

function stockStatus(item) {
  const quantity = Number(item.quantity) || 0;
  const min = Number(item.min_quantity) || 0;
  if (quantity < min) return { id: "baixo", label: "Abaixo do mínimo", tone: "danger" };
  if (min > 0 && quantity <= min * 1.2) return { id: "proximo", label: "Próximo do mínimo", tone: "warning" };
  return { id: "regular", label: "Regular", tone: "success" };
}

const FILTERS = [
  { id: "todos", label: "Todos" },
  { id: "baixo", label: "Abaixo do mínimo" },
  { id: "proximo", label: "Próximo do mínimo" },
  { id: "regular", label: "Regular" },
];

const EMPTY = { product_name: "", category: "", unit: "peça", cost: 0, quantity: 0, min_quantity: 10 };

function StockPage() {
  const { inventory, products, addInventoryItem, updateInventoryItem, deleteInventoryItem, canEdit } = useWorkspace();
  const [filter, setFilter] = useState("todos");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [confirm, setConfirm] = useState(null);

  const photoMap = useMemo(() => new Map(products.map((item) => [item.id, item.photos?.[0]])), [products]);
  const photoByName = useMemo(() => new Map(products.map((item) => [item.name, item.photos?.[0]])), [products]);

  const rows = useMemo(
    () => inventory.map((item) => ({ ...item, status: stockStatus(item) })),
    [inventory]
  );
  const visible = rows.filter((item) => filter === "todos" || item.status.id === filter);
  const lowCount = rows.filter((item) => item.status.id === "baixo").length;
  const stockValue = rows.reduce((sum, item) => sum + (Number(item.cost) || 0) * (Number(item.quantity) || 0), 0);

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY);
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      product_name: item.product_name,
      category: item.category || "",
      unit: item.unit || "peça",
      cost: item.cost || 0,
      quantity: item.quantity || 0,
      min_quantity: item.min_quantity || 0,
    });
    setFormOpen(true);
  };

  const save = async () => {
    if (!form.product_name.trim()) return;
    const payload = {
      ...form,
      cost: Number(form.cost) || 0,
      quantity: Number(form.quantity) || 0,
      min_quantity: Number(form.min_quantity) || 0,
      product_id: products.find((item) => item.name === form.product_name)?.id || editing?.product_id || "",
    };
    try {
      if (editing) await updateInventoryItem(editing.id, payload);
      else await addInventoryItem(payload);
      toast.success(editing ? "Item atualizado" : "Item adicionado ao estoque");
      setFormOpen(false);
    } catch {
      toast.error("Não foi possível salvar o item.");
    }
  };

  const remove = async (item) => {
    try {
      await deleteInventoryItem(item.id);
      toast.success("Item removido do estoque");
    } catch {
      toast.error("Não foi possível remover o item.");
    }
  };

  return (
    <div>
      <PageHeader title="Estoque" subtitle="O que você tem pronto, o custo de cada peça e o que está acabando.">
        {canEdit("estoque") && (
          <button
            onClick={openNew}
            className="press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 text-[13px] font-semibold text-accent-foreground hover:bg-accent/90"
          >
            <Plus className="h-4 w-4" /> Adicionar item
          </button>
        )}
      </PageHeader>

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Itens no estoque</p>
          <p className="mt-1 font-heading text-[22px] font-semibold text-foreground">{num(rows.length)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Valor em estoque (custo)</p>
          <p className="mt-1 font-heading text-[22px] font-semibold text-foreground">{brl(stockValue)}</p>
        </div>
        <div className={`rounded-2xl border p-4 ${lowCount ? "border-destructive/25 bg-destructive/5" : "border-border bg-card"}`}>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            {lowCount ? <AlertTriangle className="h-3.5 w-3.5 text-destructive" /> : null} Abaixo do mínimo
          </p>
          <p className={`mt-1 font-heading text-[22px] font-semibold ${lowCount ? "text-destructive" : "text-foreground"}`}>
            {num(lowCount)}
          </p>
        </div>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            onClick={() => setFilter(item.id)}
            aria-pressed={filter === item.id}
            className={`min-h-[36px] rounded-full border px-3 text-[12px] font-semibold transition-colors ${
              filter === item.id
                ? "border-accent bg-accent-soft text-accent"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={Boxes}
          title="Seu estoque está vazio"
          text="Adicione as peças que você já tem prontas para acompanhar o mínimo."
          action={
            canEdit("estoque") && (
              <button
                onClick={openNew}
                className="press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 text-[13px] font-semibold text-accent-foreground"
              >
                <Plus className="h-4 w-4" /> Adicionar item
              </button>
            )
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-[13px]">
              <thead className="bg-background/60 text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Peça</th>
                  <th className="px-4 py-2.5 font-semibold">Categoria</th>
                  <th className="px-4 py-2.5 font-semibold">Unidade</th>
                  <th className="px-4 py-2.5 font-semibold">Custo</th>
                  <th className="px-4 py-2.5 font-semibold">Atual</th>
                  <th className="px-4 py-2.5 font-semibold">Mínimo</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {visible.map((item) => {
                  const photo = photoMap.get(item.product_id) || photoByName.get(item.product_name);
                  return (
                    <tr key={item.id} className="hover:bg-secondary/40">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-secondary">
                            {photo ? <img src={photo} alt="" className="h-full w-full object-cover" /> : null}
                          </span>
                          <span className="font-medium text-foreground">{item.product_name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">{item.category || "—"}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{item.unit || "peça"}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{brl(item.cost)}</td>
                      <td className="px-4 py-2.5 font-semibold text-foreground">{num(item.quantity)}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{num(item.min_quantity)}</td>
                      <td className="px-4 py-2.5">
                        <StatusPill tone={item.status.tone}>{item.status.label}</StatusPill>
                      </td>
                      <td className="px-4 py-2.5">
                        {canEdit("estoque") && (
                          <div className="flex justify-end gap-1">
                            <button
                              onClick={() => openEdit(item)}
                              aria-label={`Editar ${item.product_name}`}
                              className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => setConfirm(item)}
                              aria-label={`Remover ${item.product_name}`}
                              className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {visible.length === 0 && (
            <p className="px-4 py-8 text-center text-[13px] text-muted-foreground">Nenhum item com esse status.</p>
          )}
        </div>
      )}

      <FormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        title={editing ? "Editar item do estoque" : "Adicionar item ao estoque"}
        description="Custo, quantidade atual e estoque mínimo da peça."
        footer={
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setFormOpen(false)}
              className="press min-h-[44px] rounded-xl border border-border bg-card px-4 text-[13px] font-semibold text-foreground hover:bg-secondary"
            >
              Cancelar
            </button>
            <button
              onClick={save}
              disabled={!form.product_name.trim()}
              className="press min-h-[44px] rounded-xl bg-accent px-4 text-[13px] font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-50"
            >
              Salvar
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <Label className="text-[13px]">Peça</Label>
            <Select
              value={form.product_name}
              onValueChange={(value) => {
                const product = products.find((item) => item.name === value);
                setForm((prev) => ({ ...prev, product_name: value, category: product?.category || prev.category }));
              }}
            >
              <SelectTrigger className="mt-1.5 h-11 rounded-xl">
                <SelectValue placeholder="Escolha a peça" />
              </SelectTrigger>
              <SelectContent className="z-50">
                {products.map((product) => (
                  <SelectItem key={product.id} value={product.name} className="text-[13px]">
                    {product.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {products.length === 0 && (
              <p className="mt-1.5 text-[12px] text-muted-foreground">Cadastre a peça no catálogo primeiro.</p>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="stock-unit" className="text-[13px]">Unidade</Label>
              <Input
                id="stock-unit"
                value={form.unit}
                onChange={(event) => setForm((prev) => ({ ...prev, unit: event.target.value }))}
                className="mt-1.5 h-11 rounded-xl"
              />
            </div>
            <div>
              <Label htmlFor="stock-cost" className="text-[13px]">Custo por unidade</Label>
              <Input
                id="stock-cost"
                type="number"
                min={0}
                step="0.01"
                value={form.cost}
                onChange={(event) => setForm((prev) => ({ ...prev, cost: event.target.value }))}
                className="mt-1.5 h-11 rounded-xl"
              />
            </div>
            <div>
              <Label htmlFor="stock-quantity" className="text-[13px]">Quantidade atual</Label>
              <Input
                id="stock-quantity"
                type="number"
                min={0}
                value={form.quantity}
                onChange={(event) => setForm((prev) => ({ ...prev, quantity: event.target.value }))}
                className="mt-1.5 h-11 rounded-xl"
              />
            </div>
            <div>
              <Label htmlFor="stock-min" className="text-[13px]">Estoque mínimo</Label>
              <Input
                id="stock-min"
                type="number"
                min={0}
                value={form.min_quantity}
                onChange={(event) => setForm((prev) => ({ ...prev, min_quantity: event.target.value }))}
                className="mt-1.5 h-11 rounded-xl"
              />
            </div>
          </div>
        </div>
      </FormDialog>

      <ConfirmDialog
        open={Boolean(confirm)}
        onOpenChange={(value) => !value && setConfirm(null)}
        title="Remover do estoque?"
        description="A peça continua no catálogo. Só o controle de estoque será apagado."
        confirmLabel="Remover"
        onConfirm={() => {
          const target = confirm;
          setConfirm(null);
          remove(target);
        }}
      />
    </div>
  );
}