// localStorage-backed store for prototype v5. Stands in for the ASP.NET Core API + PostgreSQL.
// Edital records keep name, size and SHA-256, never the bytes (downloads serve assets/edital-exemplo.pdf).

import { seedProjects, seedTypes, seedSignups } from './seed-projects.js';
import { toast } from './ui.js';
import { countsTowardVacancy } from './signups.js';
import { seedColaborarPage, seedOffers } from './seed-offers.js';
import { seedPages } from './seed-pages.js';
import { isPage, PAGE_IDS } from './page-rules.js';

const KEYS = {
  editais: 'proame-v5-editais', settings: 'proame-v5-settings',
  projects: 'proame-v5-projects', types: 'proame-v5-types', signups: 'proame-v5-signups', signupSeq: 'proame-v5-signup-seq',
  offers: 'proame-v5-offers', offerSeq: 'proame-v5-offer-seq', colaborar: 'proame-v5-colaborar',
  pages: 'proame-v5-pages', admins: 'proame-v5-admins',
};

/** sessionStorage key holding the signed-in admin id (closing the tab signs out). */
const SESSION = 'proame-v5-session';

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

const seedAdmins = () => [
  { id: 'adm-1', name: 'Maria Aparecida', email: 'maria@proame.org' },
  { id: 'adm-2', name: 'João Pedro', email: 'joao@proame.org' },
];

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

/** Settings already validated by admin-rules.js `validateSettings`. */
export function saveSettings(settings) {
  localStorage.setItem(KEYS.settings, JSON.stringify({ ...getSettings(), ...settings }));
  notify();
}

const validAdmins = (v) => Array.isArray(v) && v.length > 0
  && v.every((a) => a && typeof a.id === 'string' && typeof a.name === 'string' && typeof a.email === 'string');
export const getAdmins = () => load(KEYS.admins, seedAdmins, validAdmins);

export function saveAdmins(list) {
  localStorage.setItem(KEYS.admins, JSON.stringify(list));
  notify();
}

/** Adds an admin already validated by `validateAdmin`; returns it with the next `adm-N` id. */
export function addAdmin({ name, email }) {
  const list = getAdmins();
  const high = list.reduce((m, a) => Math.max(m, Number(a.id.replace('adm-', '')) || 0), 0);
  const admin = { id: `adm-${high + 1}`, name, email };
  saveAdmins([...list, admin]);
  return admin;
}

export const removeAdmin = (id) => saveAdmins(getAdmins().filter((a) => a.id !== id));

/** The signed-in admin, or null (no session, or the admin was removed). Final code: ASP.NET Core Identity cookie. */
export function getSession() {
  const id = sessionStorage.getItem(SESSION);
  return id ? getAdmins().find((a) => a.id === id) ?? null : null;
}

export const signIn = (id) => sessionStorage.setItem(SESSION, id);
export const signOut = () => sessionStorage.removeItem(SESSION);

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

/** Signups with `status` (default 'nova') and the team's internal `note` (default ''). */
export function getSignups(projectId) {
  const all = load(KEYS.signups, seedSignups, Array.isArray).map((x) => ({ status: 'nova', note: '', ...x }));
  return projectId ? all.filter((x) => x.projectId === projectId) : all;
}

const writeSignups = (all) => { localStorage.setItem(KEYS.signups, JSON.stringify(all)); notify(); };

const seqOf = (protocol) => Number(String(protocol).split('-')[2]) || 0;

/** Stores a signup and returns it with its protocol: PRO-<year>-<next sequence, 4 digits>. A deleted number is never reused. */
export function addSignup({ projectId, answers, consentVersion }) {
  const all = getSignups();
  const year = today().slice(0, 4);
  const high = Math.max(Number(localStorage.getItem(KEYS.signupSeq)) || 0, ...all.map((x) => seqOf(x.protocol)), 0) + 1;
  localStorage.setItem(KEYS.signupSeq, String(high));
  const signup = { protocol: `PRO-${year}-${String(high).padStart(4, '0')}`, projectId, createdOn: today(), answers, consentVersion, status: 'nova', note: '' };
  all.push(signup);
  writeSignups(all);
  return signup;
}

/** Merges `patch` (status and/or note) into the signup; false when the protocol does not exist. */
export function updateSignup(protocol, patch) {
  const all = getSignups();
  const i = all.findIndex((x) => x.protocol === protocol);
  if (i < 0) return false;
  all[i] = { ...all[i], ...patch };
  writeSignups(all);
  return true;
}

export function deleteSignup(protocol) {
  writeSignups(getSignups().filter((x) => x.protocol !== protocol));
}

/** Signups holding a vacancy (cancelled ones free theirs). */
export const signupCount = (projectId) => getSignups(projectId).filter(countsTowardVacancy).length;

export const newSignupCount = () => getSignups().filter((x) => x.status === 'nova').length;

const hasValue = (v) => v !== null && v !== undefined && !(typeof v === 'string' && !v.trim()) && !(Array.isArray(v) && !v.length);

/** Signups that answered `questionId` (used to warn before deleting or changing a question). */
export const answeredCount = (projectId, questionId) => getSignups(projectId).filter((x) => hasValue(x.answers?.[questionId])).length;

/** Collaborator offers with `status` (default 'nova') and the team's internal `teamNote` (default ''). */
export function getOffers() {
  return load(KEYS.offers, seedOffers, Array.isArray).map((x) => ({ status: 'nova', note: '', teamNote: '', email: '', ...x }));
}

const writeOffers = (all) => { localStorage.setItem(KEYS.offers, JSON.stringify(all)); notify(); };

/** Stores an offer and returns its id: OF-<year>-<next sequence, 4 digits>. A deleted number is never reused. */
export function addOffer({ typeId, name, phone, email, note, consentVersion }) {
  const all = getOffers();
  const year = today().slice(0, 4);
  const high = Math.max(Number(localStorage.getItem(KEYS.offerSeq)) || 0, ...all.map((x) => seqOf(x.id)), 0) + 1;
  localStorage.setItem(KEYS.offerSeq, String(high));
  const id = `OF-${year}-${String(high).padStart(4, '0')}`;
  all.push({ id, typeId, name: String(name).trim(), phone: String(phone).trim(), email: String(email ?? '').trim(), note: String(note ?? '').trim(),
    teamNote: '', createdOn: today(), status: 'nova', consentVersion });
  writeOffers(all);
  return id;
}

/** Merges `patch` (status and/or teamNote) into the offer; false when the id does not exist. */
export function updateOffer(id, patch) {
  const all = getOffers();
  const i = all.findIndex((x) => x.id === id);
  if (i < 0) return false;
  all[i] = { ...all[i], ...patch };
  writeOffers(all);
  return true;
}

export function deleteOffer(id) {
  writeOffers(getOffers().filter((x) => x.id !== id));
}

export const newOfferCount = () => getOffers().filter((x) => x.status === 'nova').length;

export function getColaborarPage() {
  return load(KEYS.colaborar, seedColaborarPage, (v) => v && typeof v.intro === 'string' && Array.isArray(v.types) && typeof v.pix === 'string');
}

export function saveColaborarPage(page) {
  localStorage.setItem(KEYS.colaborar, JSON.stringify(page));
  notify();
}

/** The fixed site pages (Início, Quem somos, O que realizamos), each a list of blocks. */
const validPages = (v) => Array.isArray(v) && v.every(isPage) && PAGE_IDS.every((id) => v.some((p) => p.id === id));
export const getPages = () => load(KEYS.pages, seedPages, validPages);
export const getPage = (id) => getPages().find((p) => p.id === id) ?? null;

export function savePage(page) {
  localStorage.setItem(KEYS.pages, JSON.stringify(getPages().map((p) => (p.id === page.id ? page : p))));
  notify();
}

export function resetToSeed() {
  localStorage.setItem(KEYS.editais, JSON.stringify(seedEditais()));
  localStorage.setItem(KEYS.settings, JSON.stringify(seedSettings()));
  localStorage.setItem(KEYS.projects, JSON.stringify(seedProjects()));
  localStorage.setItem(KEYS.types, JSON.stringify(seedTypes()));
  localStorage.setItem(KEYS.signups, JSON.stringify(seedSignups()));
  localStorage.setItem(KEYS.signupSeq, String(seedSignups().length));
  localStorage.setItem(KEYS.offers, JSON.stringify(seedOffers()));
  localStorage.setItem(KEYS.offerSeq, String(seedOffers().length));
  localStorage.setItem(KEYS.colaborar, JSON.stringify(seedColaborarPage()));
  localStorage.setItem(KEYS.pages, JSON.stringify(seedPages()));
  localStorage.setItem(KEYS.admins, JSON.stringify(seedAdmins()));
  notify();
}

export function onChange(fn) {
  listeners.push(fn);
}
