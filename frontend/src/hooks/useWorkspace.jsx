import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import {
  DEMO_TEAM,
  endDemoSession,
  getDemoSession,
  loadDemoData,
  resetDemoData,
  saveDemoData,
  setDemoProfile,
} from "@/lib/demoStore";
import { sortSalesByRecency } from "@/lib/format";

const WorkspaceContext = createContext(null);

export const PROFILE_LABELS = {
  admin: "Administrador",
  manager: "Responsável por setor",
  staff: "Funcionário",
};

export const ACCESS_MATRIX = {
  admin: { inicio: "edit", vendas: "edit", catalogo: "edit", indicadores: "edit", tendencias: "edit", comparar: "edit", simular: "edit", empresa: "edit", estoque: "edit", clientes: "edit", producao: "edit" },
  manager: { inicio: "view", vendas: "edit", catalogo: "edit", indicadores: "view", tendencias: "view", comparar: "view", simular: "view", empresa: "none", estoque: "edit", clientes: "edit", producao: "edit" },
  staff: { inicio: "view", vendas: "view", catalogo: "view", indicadores: "none", tendencias: "view", comparar: "none", simular: "none", empresa: "none", estoque: "view", clientes: "view", producao: "view" },
};

const emptyData = {
  company: null,
  owner: { name: "", email: "" },
  team: [],
  categories: [],
  products: [],
  sales: [],
  simulations: [],
  inventory: [],
  contacts: [],
  production: [],
};

const PENDING_COMPANY_KEY = "trama.signup.company";

function readPendingCompany() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PENDING_COMPANY_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const makeCode = () => `FIO-${Math.floor(1000 + Math.random() * 9000)}`;

async function fetchReal(user) {
  const [productsPage, salesPage, categoriesPage, simulationsPage, companiesPage, inventoryPage, contactsPage, productionPage] =
    await Promise.all([
      api.entities.Product.list({ sort: "-created_date", limit: 300 }),
      api.entities.Sale.list({ sort: "-date", limit: 1000 }),
      api.entities.Category.list({ sort: "name", limit: 200 }),
      api.entities.Simulation.list({ sort: "-created_date", limit: 100 }),
      api.entities.Company.list({ limit: 1 }),
      api.entities.InventoryItem.list({ sort: "product_name", limit: 300 }),
      api.entities.Contact.list({ sort: "name", limit: 300 }),
      api.entities.ProductionOrder.list({ sort: "-created_date", limit: 300 }),
    ]);

  let company = companiesPage.items[0] || null;

  // Primeiro acesso depois do cadastro: cria a empresa com os dados informados.
  const pending = readPendingCompany();
  if (!company && pending) {
    try {
      company = await api.entities.Company.create({
        access_code: makeCode(),
        share_enabled: false,
        ...pending,
      });
      window.localStorage.removeItem(PENDING_COMPANY_KEY);
    } catch {
      /* segue sem empresa criada */
    }
  }

  return {
    company,
    owner: { name: user.full_name || "", email: user.email || "" },
    team: [{ name: user.full_name || "Você", email: user.email || "", role: "Administrador", area: "Tudo" }],
    categories: categoriesPage.items.map((item) => item.name),
    products: productsPage.items.map((item) => ({ ...item, photos: item.photos || [], tags: item.tags || [], sizes: item.sizes || [] })),
    sales: salesPage.items,
    simulations: simulationsPage.items,
    inventory: inventoryPage.items,
    contacts: contactsPage.items,
    production: productionPage.items,
  };
}

export function WorkspaceProvider({ children }) {
  const { user, isLoadingAuth } = useAuth();
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState(null);
  const [session, setSession] = useState(null);
  const [data, setData] = useState(emptyData);

  useEffect(() => {
    if (isLoadingAuth) return undefined;
    let alive = true;

    const load = async () => {
      const demo = getDemoSession();
      if (demo) {
        const demoData = loadDemoData();
        if (!alive) return;
        setSession(demo);
        setMode("demo");
        setData({ ...demoData, company: { ...demoData.company, id: "demo-company" } });
        setReady(true);
        return;
      }
      if (!user) {
        if (!alive) return;
        setMode(null);
        setReady(true);
        return;
      }
      const real = await fetchReal(user);
      if (!alive) return;
      setMode("real");
      setData(real);
      setReady(true);
    };

    load();
    return () => {
      alive = false;
    };
  }, [isLoadingAuth, user]);

  const refresh = useCallback(async () => {
    if (mode === "real" && user) setData(await fetchReal(user));
  }, [mode, user]);

  const persistDemo = useCallback((updater) => {
    setData((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveDemoData(next);
      return next;
    });
  }, []);

  const profile = session?.profile || "admin";
  const demo = mode === "demo";

  const permission = useCallback(
    (area) => {
      if (mode === "real") return "edit";
      return ACCESS_MATRIX[profile]?.[area] || "view";
    },
    [mode, profile]
  );

  const addSales = useCallback(
    async (rows) => {
      if (demo) {
        persistDemo((prev) => ({
          ...prev,
          sales: [
            ...rows.map((row) => ({ id: crypto.randomUUID(), created_date: new Date().toISOString(), ...row })),
            ...prev.sales,
          ],
        }));
        return;
      }
      await api.entities.Sale.bulkCreate(rows);
      await refresh();
    },
    [demo, persistDemo, refresh]
  );

  const addSale = useCallback((row) => addSales([row]), [addSales]);

  const addProduct = useCallback(
    async (payload) => {
      if (demo) {
        persistDemo((prev) => ({
          ...prev,
          products: [{ id: crypto.randomUUID(), ...payload }, ...prev.products],
          categories: Array.from(new Set([...prev.categories, payload.category].filter(Boolean))),
        }));
        return;
      }
      await api.entities.Product.create(payload);
      await refresh();
    },
    [demo, persistDemo, refresh]
  );

  const updateProduct = useCallback(
    async (id, patch) => {
      if (demo) {
        persistDemo((prev) => ({
          ...prev,
          products: prev.products.map((item) => (item.id === id ? { ...item, ...patch } : item)),
          categories: Array.from(new Set([...prev.categories, patch.category].filter(Boolean))),
        }));
        return;
      }
      await api.entities.Product.update(id, patch);
      await refresh();
    },
    [demo, persistDemo, refresh]
  );

  const deleteProduct = useCallback(
    async (id) => {
      if (demo) {
        persistDemo((prev) => ({ ...prev, products: prev.products.filter((item) => item.id !== id) }));
        return;
      }
      await api.entities.Product.delete(id);
      await refresh();
    },
    [demo, persistDemo, refresh]
  );

  const addCategory = useCallback(
    async (name) => {
      const clean = name.trim();
      if (!clean) return;
      if (demo) {
        persistDemo((prev) =>
          prev.categories.includes(clean) ? prev : { ...prev, categories: [...prev.categories, clean] }
        );
        return;
      }
      await api.entities.Category.create({ name: clean });
      await refresh();
    },
    [demo, persistDemo, refresh]
  );

  const renameCategory = useCallback(
    async (from, to) => {
      const clean = to.trim();
      if (!clean) return;
      if (demo) {
        persistDemo((prev) => ({
          ...prev,
          categories: prev.categories.map((item) => (item === from ? clean : item)),
          products: prev.products.map((item) => (item.category === from ? { ...item, category: clean } : item)),
        }));
        return;
      }
      const list = await api.entities.Category.list({ limit: 200 });
      const record = list.items.find((item) => item.name === from);
      if (record) await api.entities.Category.update(record.id, { name: clean });
      await api.entities.Product.updateMany({ category: from }, { $set: { category: clean } });
      await refresh();
    },
    [demo, persistDemo, refresh]
  );

  const deleteCategory = useCallback(
    async (name) => {
      if (demo) {
        persistDemo((prev) => ({ ...prev, categories: prev.categories.filter((item) => item !== name) }));
        return;
      }
      const list = await api.entities.Category.list({ limit: 200 });
      const record = list.items.find((item) => item.name === name);
      if (record) await api.entities.Category.delete(record.id);
      await refresh();
    },
    [demo, persistDemo, refresh]
  );

  const renameTag = useCallback(
    async (from, to) => {
      const clean = to.trim();
      if (!clean) return;
      const affected = data.products.filter((item) => item.tags.includes(from));
      if (demo) {
        persistDemo((prev) => ({
          ...prev,
          products: prev.products.map((item) =>
            item.tags.includes(from)
              ? { ...item, tags: Array.from(new Set(item.tags.map((t) => (t === from ? clean : t)))) }
              : item
          ),
        }));
        return;
      }
      for (const item of affected) {
        await api.entities.Product.update(item.id, {
          tags: Array.from(new Set(item.tags.map((t) => (t === from ? clean : t)))),
        });
      }
      await refresh();
    },
    [data.products, demo, persistDemo, refresh]
  );

  const deleteTag = useCallback(
    async (tag) => {
      const affected = data.products.filter((item) => item.tags.includes(tag));
      if (demo) {
        persistDemo((prev) => ({
          ...prev,
          products: prev.products.map((item) => ({ ...item, tags: item.tags.filter((t) => t !== tag) })),
        }));
        return;
      }
      for (const item of affected) {
        await api.entities.Product.update(item.id, { tags: item.tags.filter((t) => t !== tag) });
      }
      await refresh();
    },
    [data.products, demo, persistDemo, refresh]
  );

  const saveSimulation = useCallback(
    async (payload) => {
      if (demo) {
        persistDemo((prev) => ({
          ...prev,
          simulations: [{ id: crypto.randomUUID(), created_date: new Date().toISOString(), ...payload }, ...prev.simulations],
        }));
        return;
      }
      await api.entities.Simulation.create(payload);
      await refresh();
    },
    [demo, persistDemo, refresh]
  );

  const deleteSimulation = useCallback(
    async (id) => {
      if (demo) {
        persistDemo((prev) => ({ ...prev, simulations: prev.simulations.filter((item) => item.id !== id) }));
        return;
      }
      await api.entities.Simulation.delete(id);
      await refresh();
    },
    [demo, persistDemo, refresh]
  );

  const updateCompany = useCallback(
    async (patch) => {
      if (demo) {
        persistDemo((prev) => ({ ...prev, company: { ...prev.company, ...patch } }));
        return;
      }
      if (!data.company?.id) {
        await api.entities.Company.create({ access_code: makeCode(), share_enabled: false, ...patch });
        await refresh();
        return;
      }
      await api.entities.Company.update(data.company.id, patch);
      await refresh();
    },
    [data.company, demo, persistDemo, refresh]
  );

  const updateOwnerName = useCallback(
    async (name) => {
      if (demo) {
        persistDemo((prev) => ({ ...prev, owner: { ...prev.owner, name } }));
        return;
      }
      await api.auth.updateMe({ full_name: name });
      await refresh();
    },
    [demo, persistDemo, refresh]
  );

  const updateTeamMember = useCallback(
    async (email, patch) => {
      if (demo) {
        persistDemo((prev) => ({
          ...prev,
          team: (prev.team || DEMO_TEAM).map((member) => (member.email === email ? { ...member, ...patch } : member)),
        }));
      }
    },
    [demo, persistDemo]
  );

  const changeProfile = useCallback(
    (next) => {
      if (mode !== "demo") return;
      setDemoProfile(next);
      setSession((prev) => ({ ...prev, profile: next }));
    },
    [mode]
  );

  const resetDemo = useCallback(() => {
    resetDemoData();
    const fresh = loadDemoData();
    setData({ ...fresh, company: { ...fresh.company, id: "demo-company" } });
  }, []);

  const leaveDemo = useCallback(() => {
    endDemoSession();
    setMode(null);
    setSession(null);
  }, []);

  const collectionOps = useMemo(() => {
    const make = (entityName, key) => ({
      add: async (payload) => {
        if (demo) {
          persistDemo((prev) => ({
            ...prev,
            [key]: [{ id: crypto.randomUUID(), ...payload }, ...(prev[key] || [])],
          }));
          return;
        }
        await api.entities[entityName].create(payload);
        await refresh();
      },
      update: async (id, patch) => {
        if (demo) {
          persistDemo((prev) => ({
            ...prev,
            [key]: (prev[key] || []).map((item) => (item.id === id ? { ...item, ...patch } : item)),
          }));
          return;
        }
        await api.entities[entityName].update(id, patch);
        await refresh();
      },
      remove: async (id) => {
        if (demo) {
          persistDemo((prev) => ({ ...prev, [key]: (prev[key] || []).filter((item) => item.id !== id) }));
          return;
        }
        await api.entities[entityName].delete(id);
        await refresh();
      },
    });
    return {
      inventory: make("InventoryItem", "inventory"),
      contacts: make("Contact", "contacts"),
      production: make("ProductionOrder", "production"),
    };
  }, [demo, persistDemo, refresh]);

  // Toda tela recebe as vendas na mesma ordem: a mais recente primeiro.
  const sortedSales = useMemo(() => sortSalesByRecency(data.sales || []), [data.sales]);

  const value = useMemo(
    () => ({
      ready,
      mode,
      demo,
      profile,
      profileLabel: PROFILE_LABELS[profile],
      user,
      ...data,
      sales: sortedSales,
      team: data.team?.length ? data.team : demo ? DEMO_TEAM : [],
      permission,
      canEdit: (area) => permission(area) === "edit",
      addSale,
      addSales,
      addProduct,
      updateProduct,
      deleteProduct,
      addCategory,
      renameCategory,
      deleteCategory,
      renameTag,
      deleteTag,
      saveSimulation,
      deleteSimulation,
      updateCompany,
      updateOwnerName,
      updateTeamMember,
      changeProfile,
      resetDemo,
      leaveDemo,
      refresh,
      addInventoryItem: collectionOps.inventory.add,
      updateInventoryItem: collectionOps.inventory.update,
      deleteInventoryItem: collectionOps.inventory.remove,
      addContact: collectionOps.contacts.add,
      updateContact: collectionOps.contacts.update,
      deleteContact: collectionOps.contacts.remove,
      addProductionOrder: collectionOps.production.add,
      updateProductionOrder: collectionOps.production.update,
      deleteProductionOrder: collectionOps.production.remove,
    }),
    [
      ready, mode, demo, profile, user, data, sortedSales, permission, addSale, addSales, addProduct, updateProduct,
      deleteProduct, addCategory, renameCategory, deleteCategory, renameTag, deleteTag, saveSimulation,
      deleteSimulation, updateCompany, updateOwnerName, updateTeamMember, changeProfile, resetDemo, leaveDemo, refresh,
      collectionOps,
    ]
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace precisa estar dentro de WorkspaceProvider");
  return context;
}