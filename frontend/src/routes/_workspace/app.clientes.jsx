import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Pencil, Phone, Plus, Search, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { useWorkspace } from "@/hooks/useWorkspace";
import PageHeader from "@/components/app/PageHeader";
import EmptyState from "@/components/app/EmptyState";
import StatusPill from "@/components/app/StatusPill";
import FormDialog from "@/components/app/FormDialog";
import ConfirmDialog from "@/components/app/ConfirmDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_workspace/app/clientes")({
  head: () => ({ meta: [{ title: "Clientes e fornecedores · TRAMA" }] }),
  component: ContactsPage,
});

const EMPTY = { name: "", type: "cliente", city: "", phone: "", notes: "" };

const FILTERS = [
  { id: "todos", label: "Todos" },
  { id: "cliente", label: "Clientes" },
  { id: "fornecedor", label: "Fornecedores" },
];

function ContactsPage() {
  const { contacts, addContact, updateContact, deleteContact, canEdit } = useWorkspace();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("todos");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [confirm, setConfirm] = useState(null);

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return contacts
      .filter((item) => filter === "todos" || item.type === filter)
      .filter((item) => !term || `${item.name} ${item.city} ${item.phone}`.toLowerCase().includes(term))
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  }, [contacts, filter, query]);

  const clients = contacts.filter((item) => item.type === "cliente").length;
  const suppliers = contacts.filter((item) => item.type === "fornecedor").length;

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY);
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({ name: item.name, type: item.type || "cliente", city: item.city || "", phone: item.phone || "", notes: item.notes || "" });
    setFormOpen(true);
  };

  const save = async () => {
    if (!form.name.trim()) return;
    try {
      if (editing) await updateContact(editing.id, form);
      else await addContact(form);
      toast.success(editing ? "Cadastro atualizado" : "Cadastro criado");
      setFormOpen(false);
    } catch {
      toast.error("Não foi possível salvar o cadastro.");
    }
  };

  const remove = async (item) => {
    try {
      await deleteContact(item.id);
      toast.success("Cadastro removido");
    } catch {
      toast.error("Não foi possível remover o cadastro.");
    }
  };

  return (
    <div>
      <PageHeader title="Clientes e fornecedores" subtitle="Quem compra de você e quem te vende tecido, linha e aviamento.">
        {canEdit("clientes") && (
          <button
            onClick={openNew}
            className="press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 text-[13px] font-semibold text-accent-foreground hover:bg-accent/90"
          >
            <Plus className="h-4 w-4" /> Novo cadastro
          </button>
        )}
      </PageHeader>

      <div className="mb-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Clientes</p>
          <p className="mt-1 font-heading text-[22px] font-semibold text-foreground">{clients}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Fornecedores</p>
          <p className="mt-1 font-heading text-[22px] font-semibold text-foreground">{suppliers}</p>
        </div>
      </div>

      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por nome, cidade ou telefone"
            className="h-11 rounded-xl pl-9"
            aria-label="Buscar cadastro"
          />
        </div>
        <div className="inline-flex rounded-xl border border-border bg-card p-1">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              onClick={() => setFilter(item.id)}
              aria-pressed={filter === item.id}
              className={`min-h-[36px] rounded-lg px-3 text-[12px] font-semibold transition-colors ${
                filter === item.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {contacts.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Nenhum cadastro ainda"
          text="Cadastre clientes e fornecedores para não perder contato."
          action={
            canEdit("clientes") && (
              <button
                onClick={openNew}
                className="press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 text-[13px] font-semibold text-accent-foreground"
              >
                <Plus className="h-4 w-4" /> Novo cadastro
              </button>
            )
          }
        />
      ) : rows.length === 0 ? (
        <EmptyState icon={Search} title="Nada encontrado" text="Tente outro nome ou limpe a busca." />
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {rows.map((item) => (
            <li key={item.id} className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-semibold text-foreground">{item.name}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px] text-muted-foreground">
                    {item.city && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {item.city}
                      </span>
                    )}
                    {item.phone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3 w-3" /> {item.phone}
                      </span>
                    )}
                  </div>
                </div>
                <StatusPill tone={item.type === "fornecedor" ? "info" : "success"}>
                  {item.type === "fornecedor" ? "Fornecedor" : "Cliente"}
                </StatusPill>
              </div>
              {item.notes && <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">{item.notes}</p>}
              {canEdit("clientes") && (
                <div className="mt-2 flex justify-end gap-1">
                  <button
                    onClick={() => openEdit(item)}
                    aria-label={`Editar ${item.name}`}
                    className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setConfirm(item)}
                    aria-label={`Remover ${item.name}`}
                    className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <FormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        title={editing ? "Editar cadastro" : "Novo cadastro"}
        description="Nome, tipo de contato e como falar com a pessoa."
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
              disabled={!form.name.trim()}
              className="press min-h-[44px] rounded-xl bg-accent px-4 text-[13px] font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-50"
            >
              Salvar
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <Label htmlFor="contact-name" className="text-[13px]">Nome</Label>
            <Input
              id="contact-name"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              className="mt-1.5 h-11 rounded-xl"
              placeholder="Ex.: Loja Bella Moda"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label className="text-[13px]">Tipo</Label>
              <Select value={form.type} onValueChange={(value) => setForm((prev) => ({ ...prev, type: value }))}>
                <SelectTrigger className="mt-1.5 h-11 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="z-50">
                  <SelectItem value="cliente" className="text-[13px]">Cliente</SelectItem>
                  <SelectItem value="fornecedor" className="text-[13px]">Fornecedor</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="contact-city" className="text-[13px]">Cidade</Label>
              <Input
                id="contact-city"
                value={form.city}
                onChange={(event) => setForm((prev) => ({ ...prev, city: event.target.value }))}
                className="mt-1.5 h-11 rounded-xl"
                placeholder="Ex.: Caruaru"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="contact-phone" className="text-[13px]">Telefone / WhatsApp</Label>
            <Input
              id="contact-phone"
              value={form.phone}
              onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
              className="mt-1.5 h-11 rounded-xl"
              placeholder="(81) 99999-0000"
            />
          </div>
          <div>
            <Label htmlFor="contact-notes" className="text-[13px]">Observações</Label>
            <Input
              id="contact-notes"
              value={form.notes}
              onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
              className="mt-1.5 h-11 rounded-xl"
              placeholder="Ex.: compra shorts toda quinzena"
            />
          </div>
        </div>
      </FormDialog>

      <ConfirmDialog
        open={Boolean(confirm)}
        onOpenChange={(value) => !value && setConfirm(null)}
        title="Remover cadastro?"
        description="O contato sai da sua lista. As vendas já registradas continuam."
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