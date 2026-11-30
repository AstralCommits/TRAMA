import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Shirt, SlidersHorizontal, X } from "lucide-react";
import { toast } from "sonner";
import { useWorkspace } from "@/hooks/useWorkspace";
import { productStats } from "@/lib/analytics";
import PageHeader from "@/components/app/PageHeader";
import EmptyState from "@/components/app/EmptyState";
import ProductCard from "@/components/app/ProductCard";
import ProductDialog from "@/components/app/ProductDialog";
import ProductDetailDialog from "@/components/app/ProductDetailDialog";
import ConfirmDialog from "@/components/app/ConfirmDialog";

export const Route = createFileRoute("/_workspace/app/catalogo")({
  head: () => ({ meta: [{ title: "Catálogo · TRAMA" }] }),
  component: CatalogPage,
});

const PRICE_RANGES = [
  { id: "low", label: "Até R$ 30", test: (price) => price <= 30 },
  { id: "mid", label: "R$ 30 a R$ 60", test: (price) => price > 30 && price <= 60 },
  { id: "high", label: "Acima de R$ 60", test: (price) => price > 60 },
];

const EMPTY_FILTERS = { category: "", tag: "", size: "", price: "" };

function Chip({ active, children, onClick }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-[36px] shrink-0 rounded-full border px-3 text-[12px] font-semibold transition-colors ${
        active
          ? "border-accent bg-accent-soft text-accent"
          : "border-border bg-card text-muted-foreground hover:border-accent/30 hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function FilterRow({ label, children }) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 scroll-slim">
      <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

function CatalogPage() {
  const { products, sales, categories, canEdit, deleteProduct, addProduct } = useWorkspace();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [detail, setDetail] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const stats = useMemo(() => productStats(sales, products), [sales, products]);
  const statMap = useMemo(() => new Map(stats.map((item) => [item.id, item])), [stats]);

  const badges = useMemo(() => {
    const map = new Map();
    const top = [...stats].filter((item) => item.current > 0).sort((a, b) => b.current - a.current)[0];
    if (top) map.set(top.id, { tone: "top", label: "Mais vendido" });
    stats.forEach((item) => {
      if (item.growth > 15 && item.current > 0 && item.id !== top?.id) map.set(item.id, { tone: "up", label: "Em alta" });
    });
    return map;
  }, [stats]);

  const tags = useMemo(() => [...new Set(products.flatMap((product) => product.tags || []))].sort(), [products]);
  const sizes = useMemo(() => [...new Set(products.flatMap((product) => product.sizes || []))], [products]);

  const filtered = products.filter((product) => {
    if (filters.category && product.category !== filters.category) return false;
    if (filters.tag && !(product.tags || []).includes(filters.tag)) return false;
    if (filters.size && !(product.sizes || []).includes(filters.size)) return false;
    if (filters.price) {
      const range = PRICE_RANGES.find((item) => item.id === filters.price);
      if (range && !range.test(Number(product.price) || 0)) return false;
    }
    return true;
  });

  const activeFilters = Object.values(filters).filter(Boolean).length;

  const remove = async (product) => {
    await deleteProduct(product.id);
    setDetail(null);
    toast.success("Peça excluída", {
      action: { label: "Desfazer", onClick: () => addProduct({ ...product, photos: product.photos || [] }) },
    });
  };

  const detailStat = detail ? statMap.get(detail.id) : null;
  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };

  return (
    <div>
      <PageHeader title="Catálogo" subtitle="As peças da sua confecção, com foto, preço e quanto já venderam.">
        {canEdit("catalogo") && (
          <button
            onClick={openNew}
            className="press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 text-[13px] font-semibold text-accent-foreground hover:bg-accent/90"
          >
            <Plus className="h-4 w-4" /> Cadastrar peça
          </button>
        )}
      </PageHeader>

      {products.length > 0 && (
        <div className="mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setFiltersOpen((prev) => !prev)}
              aria-expanded={filtersOpen}
              className={`press inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-3.5 text-[13px] font-semibold transition-colors ${
                activeFilters || filtersOpen
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border bg-card text-foreground hover:bg-secondary"
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filtros
              {activeFilters > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-foreground">
                  {activeFilters}
                </span>
              )}
            </button>
            {activeFilters > 0 && (
              <button
                onClick={() => setFilters(EMPTY_FILTERS)}
                className="inline-flex min-h-[42px] items-center gap-1 text-[12.5px] font-semibold text-accent hover:underline"
              >
                <X className="h-3.5 w-3.5" /> Limpar filtros
              </button>
            )}
            <p className="ml-auto text-[12px] text-muted-foreground">
              {filtered.length} de {products.length} peças
            </p>
          </div>

          {filtersOpen && (
            <div className="mt-2 space-y-2.5 rounded-2xl border border-border bg-card p-3.5">
              <FilterRow label="Categoria">
                <Chip active={!filters.category} onClick={() => setFilters((prev) => ({ ...prev, category: "", tag: "" }))}>
                  Todas
                </Chip>
                {categories.map((category) => (
                  <Chip
                    key={category}
                    active={filters.category === category}
                    onClick={() => setFilters((prev) => ({ ...prev, category, tag: "" }))}
                  >
                    {category}
                  </Chip>
                ))}
              </FilterRow>

              <FilterRow label="Etiquetas">
                <Chip active={!filters.tag} onClick={() => setFilters((prev) => ({ ...prev, tag: "" }))}>
                  Todas
                </Chip>
                {tags.map((tag) => (
                  <Chip key={tag} active={filters.tag === tag} onClick={() => setFilters((prev) => ({ ...prev, tag }))}>
                    {tag}
                  </Chip>
                ))}
              </FilterRow>

              <FilterRow label="Tamanho">
                <Chip active={!filters.size} onClick={() => setFilters((prev) => ({ ...prev, size: "" }))}>
                  Todos
                </Chip>
                {sizes.map((size) => (
                  <Chip key={size} active={filters.size === size} onClick={() => setFilters((prev) => ({ ...prev, size }))}>
                    {size}
                  </Chip>
                ))}
              </FilterRow>

              <FilterRow label="Preço">
                {PRICE_RANGES.map((range) => (
                  <Chip
                    key={range.id}
                    active={filters.price === range.id}
                    onClick={() => setFilters((prev) => ({ ...prev, price: range.id }))}
                  >
                    {range.label}
                  </Chip>
                ))}
              </FilterRow>
            </div>
          )}
        </div>
      )}

      {products.length === 0 ? (
        <EmptyState
          icon={Shirt}
          title="Nenhuma peça no catálogo"
          text="Cadastre sua primeira peça com foto para reconhecer as vendas depois."
          action={
            canEdit("catalogo") && (
              <button
                onClick={openNew}
                className="press inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 text-[13px] font-semibold text-accent-foreground"
              >
                <Plus className="h-4 w-4" /> Cadastrar peça
              </button>
            )
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Shirt}
          title="Nenhuma peça com esses filtros"
          text="Tente outra combinação ou limpe os filtros."
          action={
            <button
              onClick={() => setFilters(EMPTY_FILTERS)}
              className="press inline-flex min-h-[44px] items-center rounded-xl border border-border bg-card px-4 text-[13px] font-semibold text-foreground"
            >
              Limpar filtros
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              sold={statMap.get(product.id)?.qty || 0}
              badge={badges.get(product.id)}
              onClick={() => setDetail(product)}
            />
          ))}
        </div>
      )}

      <ProductDialog open={formOpen} onOpenChange={setFormOpen} product={editing} />
      <ProductDetailDialog
        open={Boolean(detail)}
        onOpenChange={(value) => !value && setDetail(null)}
        product={detail}
        sold={detailStat?.qty || 0}
        revenue={detailStat?.revenue || 0}
        canEdit={canEdit("catalogo")}
        onEdit={() => {
          setEditing(detail);
          setDetail(null);
          setFormOpen(true);
        }}
        onDelete={() => setConfirm(detail)}
      />
      <ConfirmDialog
        open={Boolean(confirm)}
        onOpenChange={(value) => !value && setConfirm(null)}
        title="Excluir esta peça?"
        description="As vendas já registradas continuam nos seus indicadores."
        confirmLabel="Excluir peça"
        onConfirm={() => {
          const target = confirm;
          setConfirm(null);
          remove(target);
        }}
      />
    </div>
  );
}