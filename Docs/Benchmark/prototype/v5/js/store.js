// localStorage-backed store for prototype v5. Stands in for the ASP.NET Core API + PostgreSQL.
// Edital records keep name, size and SHA-256, never the bytes (downloads serve assets/edital-exemplo.pdf).

import { seedProjects, seedTypes, seedSignups } from './seed-projects.js';
import { toast } from './ui.js';

const KEYS = {
  editais: 'proame-v5-editais', settings: 'proame-v5-settings',
  projects: 'proame-v5-projects', types: 'proame-v5-types', signups: 'proame-v5-signups',
};

const SAMPLE = { fileName: 'edital-exemplo.pdf', size: 643, sha256: '4ce1003b2501471bf7185ac12019439350af86fbff246cf2422e11a7ffb04ed6' };

const pub = (id, title, publishedOn) => ({ id, title, ...SAMPLE, status: 'published', publishedOn, createdOn: publishedOn });

function seedEditais() {
  return [
    pub('ed-2026-03', 'Edital de chamamento 03/2026', '2026-03-14'),
    pub('ed-2026-pc', 'Prestação de contas 2025', '2026-02-28'),
    { id: 'ed-2026-04', title: 'Edital de chamamento 04/2026', ...SAMPLE, status: 'draft', publishedOn: null, createdOn: '2026-11-20' },
    pub('ed-2025-of', 'Seleção de oficineiros 2025', '2025-11-03'),
    pub('ed-2025-02', 'Edital de chamamento 02/2025', '2025-08-18'),
    pub('ed-2025-ra', 'Relatório de atividades 2024', '2025-04-30'),
    pub('ed-2025-me', 'Compra de material esportivo', '2025-02-10'),
  ];
}

const seedSettings = () => ({ editalMaxMb: 10 });

const listeners = [];
const notify = () => listeners.forEach((fn) => fn());

/** Reads a key; invalid JSON, a missing key or a wrong shape falls back to the seed (and rewrites it). */
function load(key, seed, isValid) {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      const value = JSON.parse(raw);
      if (isValid(value)) return value;
    }
  } catch { /* corrupted value: fall through to the seed */ }
  const value = seed();
  localStorage.setItem(key, JSON.stringify(value));
  return value;
}

/** ISO "AAAA-MM-DD": a valid ?hoje= value, otherwise the local date. */
export function today() {
  const q = new URLSearchParams(location.search).get('hoje');
  if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) {
    const d = new Date(`${q}T00:00:00Z`);
    if (!Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === q) return q;
  }
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getEditais() {
  return load(KEYS.editais, seedEditais, Array.isArray);
}

export function saveEditais(list) {
  localStorage.setItem(KEYS.editais, JSON.stringify(list));
  notify();
}

export function getSettings() {
  return load(KEYS.settings, seedSettings, (v) => v && typeof v.editalMaxMb === 'number' && v.editalMaxMb > 0);
}

export function getProjects() {
  return load(KEYS.projects, seedProjects, Array.isArray);
}

/** Upsert by id. A full localStorage (big photos) leaves the stored list untouched and returns false. */
export function saveProject(p) {
  const list = getProjects();
  const i = list.findIndex((x) => x.id === p.id);
  if (i >= 0) list[i] = p; else list.push(p);
  try {
    localStorage.setItem(KEYS.projects, JSON.stringify(list));
  } catch {
    toast('Não foi possível salvar: o navegador ficou sem espaço. Use uma foto menor.');
    return false;
  }
  notify();
  return true;
}

export function deleteProject(id) {
  localStorage.setItem(KEYS.projects, JSON.stringify(getProjects().filter((x) => x.id !== id)));
  notify();
}

export function getTypes() {
  return load(KEYS.types, seedTypes, Array.isArray);
}

export function addType(name) {
  const types = getTypes();
  if (!types.includes(name)) {
    types.push(name);
    localStorage.setItem(KEYS.types, JSON.stringify(types));
    notify();
  }
}

export function getSignups(projectId) {
  const all = load(KEYS.signups, seedSignups, Array.isArray);
  return projectId ? all.filter((x) => x.projectId === projectId) : all;
}

/** Stores a signup and returns it with its protocol: PRO-<year>-<next sequence, 4 digits>. */
export function addSignup({ projectId, answers, consentVersion }) {
  const all = getSignups();
  const year = today().slice(0, 4);
  const max = all.reduce((m, x) => Math.max(m, Number(String(x.protocol).split('-')[2]) || 0), 0);
  const signup = { protocol: `PRO-${year}-${String(max + 1).padStart(4, '0')}`, projectId, createdOn: today(), answers, consentVersion };
  all.push(signup);
  localStorage.setItem(KEYS.signups, JSON.stringify(all));
  notify();
  return signup;
}

export const signupCount = (projectId) => getSignups(projectId).length;

const hasValue = (v) => v !== null && v !== undefined && !(typeof v === 'string' && !v.trim()) && !(Array.isArray(v) && !v.length);

/** Signups that answered `questionId` (used to warn before deleting or changing a question). */
export const answeredCount = (projectId, questionId) => getSignups(projectId).filter((x) => hasValue(x.answers?.[questionId])).length;

export function resetToSeed() {
  localStorage.setItem(KEYS.editais, JSON.stringify(seedEditais()));
  localStorage.setItem(KEYS.settings, JSON.stringify(seedSettings()));
  localStorage.setItem(KEYS.projects, JSON.stringify(seedProjects()));
  localStorage.setItem(KEYS.types, JSON.stringify(seedTypes()));
  localStorage.setItem(KEYS.signups, JSON.stringify(seedSignups()));
  notify();
}

export function onChange(fn) {
  listeners.push(fn);
}
