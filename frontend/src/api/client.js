// Cliente de dados da TRAMA no navegador.
//
// O protótipo nasceu no Base44, onde contas e tabelas ficavam no servidor da plataforma.
// Fora dele, este cliente mantém a mesma interface (api.auth e api.entities.<Nome>) e guarda
// tudo no localStorage: cada conta criada aqui vale só neste navegador. Quando o front for
// ligado à API Spring Boot (pasta backend/), é este arquivo que troca de implementação.

const DB_KEY = "trama.local.db.v1";

const emptyDb = () => ({ users: [], sessionUserId: null, tables: {} });

function readDb() {
  if (typeof window === "undefined") return emptyDb();
  try {
    const raw = window.localStorage.getItem(DB_KEY);
    return raw ? { ...emptyDb(), ...JSON.parse(raw) } : emptyDb();
  } catch {
    return emptyDb();
  }
}

function writeDb(db) {
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    throw new Error("Não foi possível salvar no navegador. Libere espaço ou saia da janela anônima.");
  }
}

const newId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

async function hashPassword(email, password) {
  const data = new TextEncoder().encode(`trama:${email.toLowerCase()}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

const publicUser = (user) => (user ? { id: user.id, email: user.email, full_name: user.full_name || "" } : null);

function currentUser(db = readDb()) {
  return db.users.find((user) => user.id === db.sessionUserId) || null;
}

function requireUser(db) {
  const user = currentUser(db);
  if (!user) throw Object.assign(new Error("Sessão expirada. Entre de novo."), { status: 401 });
  return user;
}

// Ordena por "campo" (crescente) ou "-campo" (decrescente).
function sortRows(rows, sort) {
  if (!sort) return rows;
  const desc = sort.startsWith("-");
  const field = desc ? sort.slice(1) : sort;
  return [...rows].sort((a, b) => {
    const x = a[field] ?? "";
    const y = b[field] ?? "";
    const order = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "pt-BR");
    return desc ? -order : order;
  });
}

const matches = (row, filter = {}) => Object.entries(filter).every(([key, value]) => row[key] === value);

function table(name) {
  const mutate = (fn) => {
    const db = readDb();
    const user = requireUser(db);
    const tables = (db.tables[user.id] ||= {});
    const rows = (tables[name] ||= []);
    const result = fn(rows, tables);
    writeDb(db);
    return result;
  };

  const stamp = (data) => {
    const now = new Date().toISOString();
    return { ...data, id: newId(), created_date: now, updated_date: now };
  };

  return {
    async list({ sort, limit } = {}) {
      const db = readDb();
      const user = requireUser(db);
      const rows = sortRows(db.tables[user.id]?.[name] || [], sort);
      return { items: limit ? rows.slice(0, limit) : rows };
    },
    async create(data) {
      return mutate((rows) => {
        const row = stamp(data);
        rows.push(row);
        return row;
      });
    },
    async bulkCreate(list) {
      return mutate((rows) => {
        const created = list.map(stamp);
        rows.push(...created);
        return created;
      });
    },
    async update(id, patch) {
      return mutate((rows) => {
        const row = rows.find((item) => item.id === id);
        if (!row) throw new Error("Registro não encontrado.");
        Object.assign(row, patch, { updated_date: new Date().toISOString() });
        return row;
      });
    },
    async updateMany(filter, { $set = {} } = {}) {
      return mutate((rows) => {
        const hits = rows.filter((row) => matches(row, filter));
        hits.forEach((row) => Object.assign(row, $set, { updated_date: new Date().toISOString() }));
        return { updated: hits.length };
      });
    },
    async delete(id) {
      return mutate((rows, tables) => {
        tables[name] = rows.filter((item) => item.id !== id);
        return { id };
      });
    },
  };
}

const tables = {};

export const api = {
  auth: {
    hasToken: () => Boolean(currentUser()),
    async me() {
      return publicUser(requireUser(readDb()));
    },
    async register({ email, password }) {
      const db = readDb();
      const clean = String(email).trim().toLowerCase();
      if (db.users.some((user) => user.email === clean)) throw new Error("Account already exists");
      db.users.push({ id: newId(), email: clean, full_name: "", passwordHash: await hashPassword(clean, password) });
      writeDb(db);
    },
    async loginViaEmailPassword(email, password) {
      const db = readDb();
      const clean = String(email).trim().toLowerCase();
      const user = db.users.find((item) => item.email === clean);
      if (!user || user.passwordHash !== (await hashPassword(clean, password))) {
        throw new Error("Invalid email or password");
      }
      db.sessionUserId = user.id;
      writeDb(db);
      return publicUser(user);
    },
    async updateMe(patch) {
      const db = readDb();
      const user = requireUser(db);
      if (typeof patch.full_name === "string") user.full_name = patch.full_name;
      writeDb(db);
      return publicUser(user);
    },
    logout(redirectTo) {
      const db = readDb();
      db.sessionUserId = null;
      writeDb(db);
      if (redirectTo) window.location.href = redirectTo;
    },
    redirectToLogin(returnTo) {
      const search = returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : "";
      window.location.href = `/login${search}`;
    },
  },
  entities: new Proxy(tables, {
    get(target, name) {
      if (typeof name !== "string") return undefined;
      return (target[name] ||= table(name));
    },
  }),
};
