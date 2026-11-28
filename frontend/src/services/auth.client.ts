import axios from 'axios';
import { clearApiToken, hasValidApiToken } from '@/services/apiToken';
import { getApiErrorMessage, isApiConfigured } from '@/services/api';
import { cadastroApi, getUsuarioLogado, loginApi } from '@/services/authService';
import type { Porte, TipoConfeccao } from '@/types/api';

export type TramaUser = {
  id: string;
  name: string;
  email: string;
  company: string;
  city: string;
  role: string;
  isDemo: boolean;
  createdAt: string;
  source?: 'api';
};

export function isApiUser(user: TramaUser | null): boolean {
  return user?.source === 'api';
}

type StoredAccount = {
  user: TramaUser;
  salt: string;
  passwordHash: string;
};

const ACCOUNTS_KEY = 'trama:accounts:v1';
const SESSION_KEY = 'trama:session:v1';

function readAccounts(): StoredAccount[] {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed as StoredAccount[] : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAccount[]) {
  window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return window.btoa(binary);
}

function base64ToBytes(value: string): Uint8Array {
  const binary = window.atob(value);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function hashPassword(password: string, salt: Uint8Array): Promise<string> {
  if (!window.crypto?.subtle) {
    throw new Error('Seu navegador não oferece criptografia segura. Abra o TRAMA em http://localhost:3000 ou em HTTPS.');
  }
  const key = await window.crypto.subtle.importKey(
    'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'],
  );
  const bits = await window.crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: 120_000, hash: 'SHA-256' }, key, 256,
  );
  return bytesToBase64(new Uint8Array(bits));
}

function createId(): string {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  if (!window.crypto?.getRandomValues) {
    throw new Error('Seu navegador não oferece criptografia segura. Abra o TRAMA em http://localhost:3000 ou em HTTPS.');
  }

  const bytes = window.crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0'));
  return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex.slice(6, 8).join('')}-${hex.slice(8, 10).join('')}-${hex.slice(10, 16).join('')}`;
}

export function saveSession(user: TramaUser) {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function getSession(): TramaUser | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const user = JSON.parse(raw) as TramaUser;
    if (!user?.id || !user.email) return null;
    if ((isApiUser(user) || user.id.startsWith('api-')) && !(isApiUser(user) && isApiConfigured() && hasValidApiToken())) {
      clearSession();
      return null;
    }
    return user;
  } catch {
    return null;
  }
}

export function clearSession() {
  window.localStorage.removeItem(SESSION_KEY);
  clearApiToken();
}

export async function registerAccount(input: {
  name: string;
  email: string;
  password: string;
  company: string;
  city: string;
  porte?: Porte;
  tipo?: TipoConfeccao;
}): Promise<TramaUser> {
  const email = input.email.trim().toLowerCase();
  if (isApiConfigured()) {
    try {
      await cadastroApi({
        nome: input.name.trim(),
        email,
        senha: input.password,
        nomeConfeccao: input.company.trim(),
        porte: input.porte ?? 'MICRO',
        tipo: input.tipo ?? 'CONFECCAO',
        cidade: input.city,
      });
      return await sessaoDaApi();
    } catch (error) {
      clearApiToken();
      if (!axios.isAxiosError(error)) throw error;
      throw new Error(getApiErrorMessage(error));
    }
  }
  const accounts = readAccounts();
  if (accounts.some((account) => account.user.email === email)) {
    throw new Error('Já existe uma conta cadastrada com este e-mail. Entre ou utilize outro endereço.');
  }
  if (input.password.length < 8) {
    throw new Error('A senha precisa ter pelo menos 8 caracteres.');
  }

  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const user: TramaUser = {
    id: createId(),
    name: input.name.trim(),
    email,
    company: input.company.trim(),
    city: input.city,
    role: 'Administrador',
    isDemo: false,
    createdAt: new Date().toISOString(),
  };
  const record: StoredAccount = {
    user,
    salt: bytesToBase64(salt),
    passwordHash: await hashPassword(input.password, salt),
  };
  writeAccounts([...accounts, record]);
  saveSession(user);
  return user;
}

async function authenticateWithApi(email: string, password: string): Promise<TramaUser> {
  await loginApi(email, password);
  return sessaoDaApi();
}

async function sessaoDaApi(): Promise<TramaUser> {
  const usuario = await getUsuarioLogado();
  const user: TramaUser = {
    id: `api-${usuario.idUsuario}`,
    name: usuario.nome,
    email: usuario.email,
    company: usuario.confeccao?.nome ?? 'Polo Têxtil do Agreste',
    city: usuario.confeccao?.cidade ?? '',
    role: usuario.perfil === 'ADMIN' ? 'Administrador' : 'Empresário',
    isDemo: false,
    createdAt: new Date().toISOString(),
    source: 'api',
  };
  saveSession(user);
  return user;
}

export async function authenticateAccount(emailValue: string, password: string): Promise<TramaUser> {
  const email = emailValue.trim().toLowerCase();
  if (isApiConfigured()) {
    try {
      return await authenticateWithApi(email, password);
    } catch (error) {
      clearApiToken();
      const local = readAccounts().some((item) => item.user.email === email);
      if (!local) {
        if (!axios.isAxiosError(error)) throw error;
        throw new Error(error.response?.status === 401 ? 'E-mail ou senha incorretos.' : getApiErrorMessage(error));
      }
    }
  }
  const account = readAccounts().find((item) => item.user.email === email);
  if (!account) throw new Error('E-mail ou senha incorretos.');
  const candidate = await hashPassword(password, base64ToBytes(account.salt));
  if (candidate !== account.passwordHash) throw new Error('E-mail ou senha incorretos.');
  clearApiToken();
  saveSession(account.user);
  return account.user;
}

export function startDemoSession(input: { name: string; role: string; city: string }): TramaUser {
  const user: TramaUser = {
    id: 'demo-' + createId(),
    name: input.name.trim() || 'Pessoa visitante',
    email: 'demo@trama.local',
    company: 'Confecção Fio do Agreste',
    city: input.city,
    role: input.role,
    isDemo: true,
    createdAt: new Date().toISOString(),
  };
  saveSession(user);
  return user;
}

export function updateAccountProfile(
  currentUser: TramaUser,
  input: { name: string; email: string; company: string; city: string },
): TramaUser {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const company = input.company.trim();
  if (!name || !email || !company || !input.city) {
    throw new Error('Preencha seu nome, e-mail, empresa e cidade.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Informe um endereço de e-mail válido.');
  }

  const updated: TramaUser = { ...currentUser, name, email, company, city: input.city };
  if (!currentUser.isDemo) {
    const accounts = readAccounts();
    const index = accounts.findIndex((account) => account.user.id === currentUser.id);
    if (index < 0) throw new Error('Não foi possível localizar esta conta neste navegador.');
    if (accounts.some((account, itemIndex) => itemIndex !== index && account.user.email === email)) {
      throw new Error('Este e-mail já está associado a outra conta.');
    }
    accounts[index] = { ...accounts[index], user: updated };
    writeAccounts(accounts);
  }
  saveSession(updated);
  return updated;
}
