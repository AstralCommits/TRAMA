import { beforeEach, describe, expect, it } from "vitest";

// localStorage em memória: o cliente roda no navegador, o teste roda no Node.
const store = new Map();
globalThis.window = {
  localStorage: {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
  },
  location: { href: "" },
};

const { api } = await import("@/api/client");

describe("cliente local", () => {
  beforeEach(() => store.clear());

  it("cria conta, entra e lê o usuário", async () => {
    await api.auth.register({ email: "Maria@Exemplo.com", password: "segredo123" });
    expect(api.auth.hasToken()).toBe(false);
    await api.auth.loginViaEmailPassword("maria@exemplo.com", "segredo123");
    expect(api.auth.hasToken()).toBe(true);
    await api.auth.updateMe({ full_name: "Maria" });
    expect(await api.auth.me()).toMatchObject({ email: "maria@exemplo.com", full_name: "Maria" });
    expect(JSON.stringify([...store.values()])).not.toContain("segredo123");
  });

  it("recusa senha errada e e-mail repetido", async () => {
    await api.auth.register({ email: "a@b.com", password: "12345678" });
    await expect(api.auth.loginViaEmailPassword("a@b.com", "errada")).rejects.toThrow(/Invalid email or password/);
    await expect(api.auth.register({ email: "A@B.com", password: "x" })).rejects.toThrow(/already exists/);
  });

  it("salva, ordena, edita e apaga registros de cada conta", async () => {
    await api.auth.register({ email: "a@b.com", password: "12345678" });
    await api.auth.loginViaEmailPassword("a@b.com", "12345678");
    const { Product } = api.entities;
    await Product.bulkCreate([{ name: "Saia", category: "Saias" }, { name: "Blusa", category: "Saias" }]);
    const created = await Product.create({ name: "Calça", category: "Calças" });
    expect((await Product.list({ sort: "name" })).items.map((p) => p.name)).toEqual(["Blusa", "Calça", "Saia"]);
    await Product.updateMany({ category: "Saias" }, { $set: { category: "Moda" } });
    await Product.update(created.id, { price: 99 });
    await Product.delete(created.id);
    const items = (await Product.list()).items;
    expect(items).toHaveLength(2);
    expect(items.every((p) => p.category === "Moda")).toBe(true);

    api.auth.logout();
    await api.auth.register({ email: "outra@b.com", password: "12345678" });
    await api.auth.loginViaEmailPassword("outra@b.com", "12345678");
    expect((await Product.list()).items).toHaveLength(0);
  });

  it("sem sessão, os dados não abrem", async () => {
    await expect(api.entities.Sale.list()).rejects.toMatchObject({ status: 401 });
  });
});
