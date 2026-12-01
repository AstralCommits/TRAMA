import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Check, Factory, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useWorkspace } from "@/hooks/useWorkspace";
import { dateBR, todayISO } from "@/lib/format";
import PageHeader from "@/components/app/PageHeader";
import EmptyState from "@/components/app/EmptyState";
import StatusPill from "@/components/app/StatusPill";
import FormDialog from "@/components/app/FormDialog";
import ConfirmDialog from "@/components/app/ConfirmDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_workspace/app/producao")({
  head: () => ({ meta: [{ title: "Produção · TRAMA" }] }),
  component: ProductionPage,
});

const COLUMNS = [
  { id: "a_produzir", label: "A produzir", tone: "neutral" },
  { id: "em_producao", label: "Em produção", tone: "warning" },
  { id: "concluido", label: "Concluído", tone: "success" },
];

const NEXT = { a_produzir: "em_producao", em_producao: "concluido", concluido: null };

const EMPTY = { product_name: "", quantity: 0, status: "a_produzir", due_date: "", notes: "" };

function ProductionPage() {
  const { production, products, addProductionOrder, updateProductionOrder, deleteProductionOrder, canEdit } = useWorkspace();
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [confirm, setConfirm] = useState(null);

  const grouped = useMemo(() => {
    const map = { a_produzir: [], em_producao: [], concluido: [] };
    production.forEach((order) => {
      (map[order.status] || map.a_produzir).push(order);
    });
    return map;
  }, [production]);

  const totalPieces = production
    .filter((order) => order.status !== "concluido")
    .reduce((sum, order) => sum + (Number(order.quantity) || 0), 0);

  const advance = async (order) => {
    const next = NEXT[order.status];
    if (!next) return;
    try {
      await updateProductionOrder(order.id, { status: next });
      toast.success(next === "concluido" ? "Ordem concluída" : "Ordem em produção");
    } catch {
      toast.error("Não foi possível atualizar a ordem.");
    }
  };

  const save = async () => {
    if (!form.product_name.trim()) return;
    try {
      await addProductionOrder({
        ...form,
        quantity: Number(form.quantity) || 0,
        due_date: form.due_date || todayISO(),
      });
      toast.success("Ordem criada");
      setFormOpen(false);
      setForm(EMPTY);
    } catch {
      toast.error("Não foi possível criar a ordem.");
    }
  };

  const remove = async (order) => {
    try {
      await deleteProductionOrder(order.id);
      toast.success("Ordem removida");
    } catch {
      toast.error("Não foi possível remover a ordem.");
    }
  };

  return (
    <div>
      <PageHeader title="Produção" subtitle="Acompanhe as ordens do corte à entrega, em três colunas simples.">
        {canEdit("producao") && (
          <button
            onClick={() => {
              setForm(EMPTY);
              setFormOpen(true);
            }}
            className="press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 text-[13px] font-semibold text-accent-foreground hover:bg-accent/90"
          >
            <Plus className="h-4 w-4" /> Nova ordem
          </button>
        )}
      </PageHeader>

      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3">
        <p className="text-[12.5px] text-muted-foreground">
          <span className="font-heading text-[18px] font-semibold text-foreground">{totalPieces}</span> peças a produzir ou em produção
        </p>
        <p className="text-[12.5px] text-muted-foreground">
          <span className="font-heading text-[18px] font-semibold text-foreground">{production.length}</span> ordens no total
        </p>
      </div>

      {production.length === 0 ? (
        <EmptyState
          icon={Factory}
          title="Nenhuma ordem de produção"
          text="Crie a primeira ordem para acompanhar o que está sendo feito."
          action={
            canEdit("producao") && (
              <button
                onClick={() => {
                  setForm(EMPTY);
                  setFormOpen(true);
                }}
                className="press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 text-[13px] font-semibold text-accent-foreground"
              >
                <Plus className="h-4 w-4" /> Nova ordem
              </button>
            )
          }
        />
      ) : (
        <div className="grid gap-3 lg:grid-cols-3">
          {COLUMNS.map((column) => (
            <section key={column.id} className="rounded-2xl border border-border bg-card p-3">
              <div className="mb-2 flex items-center justify-between px-1">
                <h2 className="font-heading text-[13.5px] font-semibold text-foreground">{column.label}</h2>
                <StatusPill tone={column.tone}>{grouped[column.id].length}</StatusPill>
              </div>
              <ul className="space-y-2">
                {grouped[column.id].length === 0 && (
                  <li className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-[12px] text-muted-foreground">
                    Nada aqui.
                  </li>
                )}
                {grouped[column.id].map((order) => (
                  <li key={order.id} className="rounded-xl border border-border bg-background/60 p-3">
                    <p className="text-[13px] font-semibold leading-snug text-foreground">{order.product_name}</p>
                    <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                      {order.quantity} peças
                      {order.due_date ? ` · prazo ${dateBR(order.due_date)}` : ""}
                    </p>
                    {order.notes && <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">{order.notes}</p>}
                    {canEdit("producao") && (
                      <div className="mt-2 flex items-center justify-between gap-2">
                        {NEXT[order.status] ? (
                          <button
                            onClick={() => advance(order)}
                            className="press inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-primary px-2.5 text-[11.5px] font-semibold text-primary-foreground hover:bg-primary/90"
                          >
                            {NEXT[order.status] === "concluido" ? (
                              <>
                                <Check className="h-3 w-3" /> Concluir
                              </>
                            ) : (
                              <>
                                Iniciar <ArrowRight className="h-3 w-3" />
                              </>
                            )}
                          </button>
                        ) : (
                          <span className="text-[11px] font-semibold text-success">Entregue</span>
                        )}
                        <button
                          onClick={() => setConfirm(order)}
                          aria-label={`Remover ordem de ${order.product_name}`}
                          className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <FormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        title="Nova ordem de produção"
        description="O que produzir, quanto e para quando."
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
              Criar ordem
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <Label className="text-[13px]">Peça</Label>
            <Select
              value={form.product_name}
              onValueChange={(value) => setForm((prev) => ({ ...prev, product_name: value }))}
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
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="order-quantity" className="text-[13px]">Quantidade</Label>
              <Input
                id="order-quantity"
                type="number"
                min={0}
                value={form.quantity}
                onChange={(event) => setForm((prev) => ({ ...prev, quantity: event.target.value }))}
                className="mt-1.5 h-11 rounded-xl"
              />
            </div>
            <div>
              <Label htmlFor="order-due" className="text-[13px]">Prazo</Label>
              <Input
                id="order-due"
                type="date"
                value={form.due_date}
                onChange={(event) => setForm((prev) => ({ ...prev, due_date: event.target.value }))}
                className="mt-1.5 h-11 rounded-xl"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="order-notes" className="text-[13px]">Observações</Label>
            <Input
              id="order-notes"
              value={form.notes}
              onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
              className="mt-1.5 h-11 rounded-xl"
              placeholder="Ex.: tons areia e oliva"
            />
          </div>
        </div>
      </FormDialog>

      <ConfirmDialog
        open={Boolean(confirm)}
        onOpenChange={(value) => !value && setConfirm(null)}
        title="Remover esta ordem?"
        description="A ordem sai do acompanhamento de produção."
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