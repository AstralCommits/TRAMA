import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Copy, KeyRound, Pencil, Plus, Tag, Trash2, Users, X } from "lucide-react";
import { toast } from "sonner";
import { ACCESS_MATRIX, PROFILE_LABELS, useWorkspace } from "@/hooks/useWorkspace";
import PageHeader from "@/components/app/PageHeader";
import FormDialog from "@/components/app/FormDialog";
import ConfirmDialog from "@/components/app/ConfirmDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_workspace/app/empresa")({
  head: () => ({ meta: [{ title: "Empresa · TRAMA" }] }),
  component: CompanyPage,
});

const AREAS = [
  ["inicio", "Início"],
  ["vendas", "Vendas"],
  ["catalogo", "Catálogo"],
  ["indicadores", "Indicadores"],
  ["tendencias", "Tendências"],
  ["comparar", "Comparar"],
  ["simular", "Simular"],
  ["empresa", "Empresa"],
];

const LEVEL_LABEL = { edit: "Vê e altera", view: "Só vê", none: "Não vê" };
const ROLES = ["Administrador", "Responsável por setor", "Funcionário"];

const maskCnpj = (value) =>
  String(value || "")
    .replace(/\D/g, "")
    .slice(0, 14)
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");

function CompanyPage() {
  const {
    company, team, products, categories, demo, profile, profileLabel, changeProfile,
    updateCompany, updateTeamMember, addCategory, renameCategory, deleteCategory, renameTag, deleteTag, canEdit,
  } = useWorkspace();

  const [newCategory, setNewCategory] = useState("");
  const [editCat, setEditCat] = useState(null);
  const [editTag, setEditTag] = useState(null);
  const [confirmCat, setConfirmCat] = useState(null);
  const [codeOpen, setCodeOpen] = useState(false);
  const [newCode, setNewCode] = useState("");
  const [form, setForm] = useState({ name: "", cnpj: "", city: "" });

  useEffect(() => {
    setForm({ name: company?.name || "", cnpj: company?.cnpj || "", city: company?.city || "" });
  }, [company?.id, company?.name, company?.cnpj, company?.city]);

  const tagCounts = useMemo(() => {
    const map = new Map();
    products.forEach((product) => (product.tags || []).forEach((tag) => map.set(tag, (map.get(tag) || 0) + 1)));
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [products]);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(company?.access_code || "");
      toast.success("Código copiado");
    } catch {
      toast.error("Não foi possível copiar.");
    }
  };

  const saveCompany = async () => {
    if (!form.name.trim()) {
      toast.error("Dê um nome para a confecção.");
      return;
    }
    await updateCompany({ name: form.name.trim(), cnpj: form.cnpj, city: form.city.trim() });
    toast.success("Dados da confecção salvos");
  };

  return (
    <div>
      <PageHeader title="Empresa" subtitle="Equipe, código de acesso, categorias e os dados da confecção." />

      <Tabs defaultValue="equipe">
        <TabsList className="mb-4 h-11 w-full justify-start overflow-x-auto rounded-xl bg-secondary p-1 sm:w-auto">
          <TabsTrigger value="equipe" className="h-9 shrink-0 rounded-lg px-4 text-[13px] font-semibold data-[state=active]:bg-white">
            Equipe e acesso
          </TabsTrigger>
          <TabsTrigger value="categorias" className="h-9 shrink-0 rounded-lg px-4 text-[13px] font-semibold data-[state=active]:bg-white">
            Categorias
          </TabsTrigger>
          <TabsTrigger value="confeccao" className="h-9 shrink-0 rounded-lg px-4 text-[13px] font-semibold data-[state=active]:bg-white">
            Confecção
          </TabsTrigger>
        </TabsList>

        <TabsContent value="equipe" className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  Código de acesso da empresa
                </p>
                <p className="mt-1 font-mono text-[22px] font-semibold tracking-[0.08em] text-foreground">
                  {company?.access_code || "FIO-0000"}
                </p>
                <p className="mt-1 max-w-sm text-[12px] text-muted-foreground">
                  Com a TRAMA ligada ao servidor, só quem tem este código consegue se cadastrar na sua empresa.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={copyCode}
                  className="press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-white px-3.5 text-[13px] font-semibold text-foreground hover:bg-secondary"
                >
                  <Copy className="h-4 w-4" /> Copiar
                </button>
                {canEdit("empresa") && (
                  <button
                    onClick={() => {
                      setNewCode(company?.access_code || "");
                      setCodeOpen(true);
                    }}
                    className="press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-primary px-3.5 text-[13px] font-semibold text-primary-foreground hover:bg-primary/90"
                  >
                    <KeyRound className="h-4 w-4" /> Trocar o código
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="flex items-center gap-2 border-b border-border/70 px-4 py-3">
              <Users className="h-4 w-4 text-muted-foreground" />
              <h2 className="font-heading text-[15px] font-semibold text-foreground">Equipe</h2>
            </div>
            <ul className="divide-y divide-border/60">
              {team.map((member) => (
                <li key={member.email} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-foreground">{member.name}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{member.email}</p>
                  </div>
                  {demo ? (
                    <Select
                      value={member.role}
                      onValueChange={(role) => updateTeamMember(member.email, { role })}
                    >
                      <SelectTrigger className="h-10 w-[200px] rounded-xl text-[12px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="z-50">
                        {ROLES.map((role) => (
                          <SelectItem key={role} value={role} className="text-[13px]">
                            {role}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                      {member.role}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <h2 className="font-heading text-[15px] font-semibold text-foreground">O que cada perfil pode fazer</h2>
            <p className="mt-1 text-[12px] text-muted-foreground">
              {demo ? "Você está vendo como: " : "Perfis da equipe. "}
              <span className="font-semibold text-foreground">{profileLabel}</span>
            </p>

            {demo && (
              <div className="mt-3 flex flex-wrap gap-2">
                {Object.entries(PROFILE_LABELS).map(([value, label]) => (
                  <button
                    key={value}
                    onClick={() => changeProfile(value)}
                    className={`min-h-[38px] rounded-xl border px-3 text-[12px] font-semibold transition-colors ${
                      profile === value
                        ? "border-accent bg-accent-soft text-accent"
                        : "border-border bg-white text-muted-foreground hover:border-primary/25"
                    }`}
                  >
                    Ver como {label}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-[12px]">
                <thead className="text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Área</th>
                    {Object.entries(PROFILE_LABELS).map(([value, label]) => (
                      <th key={value} className="py-2 pr-3 font-semibold">
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {AREAS.map(([area, label]) => (
                    <tr key={area}>
                      <td className="py-2 pr-3 font-medium text-foreground">{label}</td>
                      {Object.keys(PROFILE_LABELS).map((value) => {
                        const level = ACCESS_MATRIX[value]?.[area] || "view";
                        return (
                          <td key={value} className="py-2 pr-3">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                level === "edit"
                                  ? "bg-success/10 text-success"
                                  : level === "view"
                                    ? "bg-warning/10 text-warning"
                                    : "bg-secondary text-muted-foreground"
                              }`}
                            >
                              {LEVEL_LABEL[level]}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="categorias" className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <h2 className="font-heading text-[15px] font-semibold text-foreground">Categorias</h2>
            <p className="mt-1 text-[12px] text-muted-foreground">As categorias organizam o catálogo e os filtros.</p>

            {canEdit("empresa") && (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  addCategory(newCategory);
                  setNewCategory("");
                }}
                className="mt-3 flex gap-2"
              >
                <Input
                  value={newCategory}
                  onChange={(event) => setNewCategory(event.target.value)}
                  placeholder="Ex.: Shorts"
                  className="h-11 rounded-xl"
                />
                <button
                  type="submit"
                  disabled={!newCategory.trim()}
                  className="press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 text-[13px] font-semibold text-accent-foreground disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" /> Adicionar
                </button>
              </form>
            )}

            <ul className="mt-3 divide-y divide-border/60">
              {categories.map((category) => (
                <li key={category} className="flex items-center gap-2 py-2.5">
                  {editCat?.from === category ? (
                    <>
                      <Input
                        value={editCat.value}
                        onChange={(event) => setEditCat({ from: category, value: event.target.value })}
                        className="h-10 rounded-xl"
                      />
                      <button
                        onClick={() => {
                          renameCategory(category, editCat.value);
                          setEditCat(null);
                        }}
                        aria-label="Salvar nome"
                        className="grid h-10 w-10 place-items-center rounded-lg bg-success/10 text-success"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setEditCat(null)}
                        aria-label="Cancelar"
                        className="grid h-10 w-10 place-items-center rounded-lg text-muted-foreground hover:bg-secondary"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="flex-1 text-[13px] font-medium text-foreground">{category}</span>
                      {canEdit("empresa") && (
                        <>
                          <button
                            onClick={() => setEditCat({ from: category, value: category })}
                            aria-label={`Renomear ${category}`}
                            className="grid h-10 w-10 place-items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setConfirmCat(category)}
                            aria-label={`Excluir ${category}`}
                            className="grid h-10 w-10 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </>
                  )}
                </li>
              ))}
              {categories.length === 0 && (
                <li className="py-4 text-[13px] text-muted-foreground">Nenhuma categoria cadastrada.</li>
              )}
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <h2 className="font-heading text-[15px] font-semibold text-foreground">Etiquetas</h2>
            <p className="mt-1 text-[12px] text-muted-foreground">
              Vêm das peças do catálogo. Renomear aqui atualiza todas as peças.
            </p>
            <ul className="mt-3 divide-y divide-border/60">
              {tagCounts.map(([tag, count]) => (
                <li key={tag} className="flex items-center gap-2 py-2.5">
                  {editTag?.from === tag ? (
                    <>
                      <Input
                        value={editTag.value}
                        onChange={(event) => setEditTag({ from: tag, value: event.target.value })}
                        className="h-10 rounded-xl"
                      />
                      <button
                        onClick={() => {
                          renameTag(tag, editTag.value);
                          setEditTag(null);
                        }}
                        aria-label="Salvar etiqueta"
                        className="grid h-10 w-10 place-items-center rounded-lg bg-success/10 text-success"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setEditTag(null)}
                        aria-label="Cancelar"
                        className="grid h-10 w-10 place-items-center rounded-lg text-muted-foreground hover:bg-secondary"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <Tag className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="flex-1 text-[13px] font-medium text-foreground">{tag}</span>
                      <span className="text-[11px] text-muted-foreground">{count} peças</span>
                      {canEdit("empresa") && (
                        <>
                          <button
                            onClick={() => setEditTag({ from: tag, value: tag })}
                            aria-label={`Renomear ${tag}`}
                            className="grid h-10 w-10 place-items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => deleteTag(tag)}
                            aria-label={`Excluir ${tag}`}
                            className="grid h-10 w-10 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </>
                  )}
                </li>
              ))}
              {tagCounts.length === 0 && (
                <li className="py-4 text-[13px] text-muted-foreground">Nenhuma etiqueta cadastrada.</li>
              )}
            </ul>
          </div>
        </TabsContent>

        <TabsContent value="confeccao">
          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <h2 className="font-heading text-[15px] font-semibold text-foreground">Dados da confecção</h2>
            <p className="mt-1 text-[12px] text-muted-foreground">Aparecem no topo da plataforma.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="company-name" className="text-[13px]">Nome da confecção</Label>
                <Input
                  id="company-name"
                  value={form.name}
                  onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                  className="mt-1.5 h-11 rounded-xl"
                />
              </div>
              <div>
                <Label htmlFor="company-cnpj" className="text-[13px]">CNPJ</Label>
                <Input
                  id="company-cnpj"
                  value={form.cnpj}
                  onChange={(event) => setForm((prev) => ({ ...prev, cnpj: maskCnpj(event.target.value) }))}
                  placeholder="00.000.000/0000-00"
                  inputMode="numeric"
                  className="mt-1.5 h-11 rounded-xl"
                />
              </div>
              <div>
                <Label htmlFor="company-city" className="text-[13px]">Cidade</Label>
                <Input
                  id="company-city"
                  value={form.city}
                  onChange={(event) => setForm((prev) => ({ ...prev, city: event.target.value }))}
                  placeholder="Santa Cruz do Capibaribe"
                  className="mt-1.5 h-11 rounded-xl"
                />
              </div>
            </div>
            {canEdit("empresa") && (
              <button
                onClick={saveCompany}
                className="press mt-4 inline-flex min-h-[46px] items-center rounded-xl bg-accent px-5 text-[14px] font-semibold text-accent-foreground hover:bg-accent/90"
              >
                Salvar alterações
              </button>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <FormDialog
        open={codeOpen}
        onOpenChange={setCodeOpen}
        title="Trocar o código de acesso"
        description="Quem já entrou continua na equipe. O código novo vale para os próximos cadastros."
        footer={
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setCodeOpen(false)}
              className="press min-h-[46px] rounded-xl border border-border bg-white px-4 text-[14px] font-semibold text-foreground hover:bg-secondary"
            >
              Cancelar
            </button>
            <button
              onClick={async () => {
                await updateCompany({ access_code: newCode.trim().toUpperCase() });
                setCodeOpen(false);
                toast.success("Código atualizado");
              }}
              disabled={!newCode.trim()}
              className="press min-h-[46px] rounded-xl bg-accent px-5 text-[14px] font-semibold text-accent-foreground disabled:opacity-50"
            >
              Salvar código
            </button>
          </div>
        }
      >
        <Label htmlFor="access-code" className="text-[13px]">Código de acesso</Label>
        <Input
          id="access-code"
          value={newCode}
          onChange={(event) => setNewCode(event.target.value)}
          placeholder="Ex.: FIO-4821"
          className="mt-1.5 h-11 rounded-xl font-mono"
        />
      </FormDialog>

      <ConfirmDialog
        open={Boolean(confirmCat)}
        onOpenChange={(value) => !value && setConfirmCat(null)}
        title="Excluir esta categoria?"
        description="As peças continuam no catálogo, mas ficam sem categoria até você escolher outra."
        confirmLabel="Excluir categoria"
        onConfirm={() => {
          const target = confirmCat;
          setConfirmCat(null);
          deleteCategory(target);
          toast.success("Categoria excluída", {
            action: { label: "Desfazer", onClick: () => addCategory(target) },
          });
        }}
      />
    </div>
  );
}