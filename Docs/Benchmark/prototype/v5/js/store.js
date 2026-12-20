// localStorage-backed store for prototype v5. Stands in for the ASP.NET Core API + PostgreSQL.
// Edital records keep name, size and SHA-256, never the bytes (downloads serve assets/edital-exemplo.pdf).

import { seedProjects, seedTypes, seedSignups } from './seed-projects.js';
import { toast } from './ui.js';
import { countsTowardVacancy } from './signups.js';
import { seedColaborarPage, seedOffers } from './seed-offers.js';
import { seedPages } from './seed-pages.js';
import { isPage, PAGE_IDS, newBlock } from './page-rules.js';
import { seedMoments } from './seed-moments.js';
import { seedContactPage, seedMessages } from './seed-contact.js';
import { COLAB_FIELDS, CONTACT_FIELDS, normalizeFields } from './fields.js';
import { LEGACY_OTHER_ID, offerTypeIds } from './offers.js';
import { DEFAULT_CATEGORY_ID, cleanCategoryName, seedCategories } from './categories.js';

const KEYS = {
  editais: 'proame-v5-editais', categories: 'proame-v5-categories', settings: 'proame-v5-settings',
  projects: 'proame-v5-projects', types: 'proame-v5-types', signups: 'proame-v5-signups', signupSeq: 'proame-v5-signup-seq',
  offers: 'proame-v5-offers', offerSeq: 'proame-v5-offer-seq', colaborar: 'proame-v5-colaborar',
  pages: 'proame-v5-pages', admins: 'proame-v5-admins',
  moments: 'proame-v5-moments',
  contact: 'proame-v5-contact', messages: 'proame-v5-messages', messageSeq: 'proame-v5-message-seq', round: 'proame-v5-round',
};

/** Bumped when saved data needs `upgradeSavedData`. */
const ROUND = '5';

/** sessionStorage key holding the signed-in admin id (closing the tab signs out). */
const SESSION = 'proame-v5-session';

const SAMPLE = { fileName: 'edital-exemplo.pdf', size: 643, sha256: '4ce1003b2501471bf7185ac12019439350af86fbff246cf2422e11a7ffb04ed6' };

const pub = (id, categoryId, title, publishedOn) => ({ id, categoryId, title, ...SAMPLE, status: 'published', publishedOn, createdOn: publishedOn });

function seedEditais() {
  return [
    pub('ed-2026-03', 'editais', 'Edital de chamamento 03/2026', '2026-03-14'),
    pub('ed-2026-pc', 'contas', 'Prestação de contas 2025', '2026-02-28'),
    { id: 'ed-2026-04', categoryId: 'editais', title: 'Edital de chamamento 04/2026', ...SAMPLE, status: 'draft', publishedOn: null, createdOn: '2026-11-20' },
    pub('ed-2025-of', 'editais', 'Seleção de oficineiros 2025', '2025-11-03'),
    pub('ed-2025-02', 'editais', 'Edital de chamamento 02/2025', '2025-08-18'),
    pub('ed-2025-ra', 'institucional', 'Relatório de atividades 2024', '2025-04-30'),
    pub('ed-2025-me', 'termos', 'Termo de parceria 01/2025', '2025-02-10'),
  ];
}

const seedSettings = () => ({ editalMaxMb: 10 });

const seedAdmins = () => [
  { id: 'adm-1', name: 'Maria Aparecida', email: 'maria@proame.org' },
  { id: 'adm-2', name: 'João Pedro', email: 'joao@proame.org' },
];

const FULL = 'Não foi possível salvar: o navegador ficou sem espaço. Use uma foto menor.';

/** Writes the keys; a full localStorage says so and returns false, so the page keeps what the person typed. */
function trySet(...entries) {
  try {
    for (const [key, value] of entries) localStorage.setItem(key, JSON.stringify(value));
  } catch {
    toast(FULL);
    return false;
  }
  notify();
  return true;
}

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

const isCategory = (c) => typeof c?.id === 'string' && typeof c?.name === 'string';
export const getCategories = () => load(KEYS.categories, seedCategories, (v) => Array.isArray(v) && v.every(isCategory));

/** Documents without a known category (saved by the previous version) read as "Editais". */
export function getEditais() {
  const ids = getCategories().map((c) => c.id);
  const fallback = ids.includes(DEFAULT_CATEGORY_ID) ? DEFAULT_CATEGORY_ID : ids[0] ?? DEFAULT_CATEGORY_ID;
  return load(KEYS.editais, seedEditais, Array.isArray)
    .map((d) => (ids.includes(d.categoryId) ? d : { ...d, categoryId: fallback }));
}

/** Saves the documents, together with the category typed in the same form, if any. False when storage is full. */
export function saveEditais(list, newCategory) {
  if (!newCategory) return trySet([KEYS.editais, list]);
  const before = JSON.stringify(getCategories());
  if (trySet([KEYS.categories, [...getCategories(), newCategory]], [KEYS.editais, list])) return true;
  // never keep a category whose document was not saved (writing the shorter list back always fits)
  if (localStorage.getItem(KEYS.categories) !== before) localStorage.setItem(KEYS.categories, before);
  return false;
}

/** The name is already validated by categories.js `categoryNameError`. */
export function renameCategory(id, name) {
  return trySet([KEYS.categories, getCategories().map((c) => (c.id === id ? { ...c, name: cleanCategoryName(name) } : c))]);
}

/** False (nothing removed) while a document uses the category. */
export function deleteCategory(id) {
  if (getEditais().some((d) => d.categoryId === id)) return false;
  return trySet([KEYS.categories, getCategories().filter((c) => c.id !== id)]);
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
  return trySet([KEYS.projects, list]);
}

/** The project's moments stay, without the link. */
export function deleteProject(id) {
  localStorage.setItem(KEYS.projects, JSON.stringify(getProjects().filter((x) => x.id !== id)));
  localStorage.setItem(KEYS.moments, JSON.stringify(getMoments().map((m) => (m.projectId === id ? { ...m, projectId: '' } : m))));
  notify();
}

export function getMoments() {
  return load(KEYS.moments, seedMoments, Array.isArray);
}

/** Upsert by id; false (nothing written) when the browser storage is full. */
export function saveMoment(m) {
  const list = getMoments();
  const i = list.findIndex((x) => x.id === m.id);
  if (i >= 0) list[i] = m; else list.push(m);
  return trySet([KEYS.moments, list]);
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

/** Stores a signup and returns it with its protocol: PRO-<year>-<next sequence, 4 digits>; null when it cannot be saved.
 *  A deleted number is never reused. */
export function addSignup({ projectId, answers, consentVersion }) {
  const all = getSignups();
  const year = today().slice(0, 4);
  const high = Math.max(Number(localStorage.getItem(KEYS.signupSeq)) || 0, ...all.map((x) => seqOf(x.protocol)), 0) + 1;
  const signup = { protocol: `PRO-${year}-${String(high).padStart(4, '0')}`, projectId, createdOn: today(), answers, consentVersion, status: 'nova', note: '' };
  all.push(signup);
  if (!trySet([KEYS.signupSeq, high], [KEYS.signups, all])) return null;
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
  // Offers saved before multi-pick carry one `typeId` (and, for the retired "Outro" type, its text in `other`).
  return load(KEYS.offers, seedOffers, Array.isArray).map((x) => ({ status: 'nova', note: '', teamNote: '', email: '', other: '', ...x, typeIds: offerTypeIds(x) }));
}

const writeOffers = (all) => { localStorage.setItem(KEYS.offers, JSON.stringify(all)); notify(); };

/** Stores an offer and returns its id (OF-<year>-<4 digits>, never reused), or null when the save failed. */
export function addOffer({ typeIds, other, name, phone, email, consentVersion }) {
  const all = getOffers();
  const year = today().slice(0, 4);
  const high = Math.max(Number(localStorage.getItem(KEYS.offerSeq)) || 0, ...all.map((x) => seqOf(x.id)), 0) + 1;
  const id = `OF-${year}-${String(high).padStart(4, '0')}`;
  const text = (v) => String(v ?? '').trim();
  all.push({ id, typeIds: [...new Set(typeIds ?? [])], other: text(other), name: text(name), phone: text(phone), email: text(email),
    teamNote: '', createdOn: today(), status: 'nova', consentVersion });
  return trySet([KEYS.offers, all], [KEYS.offerSeq, high]) ? id : null;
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
  const page = load(KEYS.colaborar, seedColaborarPage, (v) => v && typeof v.intro === 'string' && Array.isArray(v.types) && typeof v.pix === 'string');
  return { ...page, types: page.types.filter((t) => t.id !== LEGACY_OTHER_ID), fields: normalizeFields(page.fields, COLAB_FIELDS) };
}

export const saveColaborarPage = (page) => trySet([KEYS.colaborar, page]);

/** Public contact data, intro and form settings. */
export function getContactPage() {
  const page = load(KEYS.contact, seedContactPage, (v) => v && typeof v.intro === 'string');
  return { ...page, fields: normalizeFields(page.fields, CONTACT_FIELDS) };
}

export const saveContactPage = (page) => trySet([KEYS.contact, page]);

/** Contact messages (personal data: admin only). */
export const getMessages = () => load(KEYS.messages, seedMessages, Array.isArray);

const writeMessages = (all) => { localStorage.setItem(KEYS.messages, JSON.stringify(all)); notify(); };

/** Stores a message and returns its id (MSG-<year>-<4 digits>, never reused), or null when the save failed. */
export function addMessage({ name, email, phone, message, consentVersion }) {
  const all = getMessages();
  const high = Math.max(Number(localStorage.getItem(KEYS.messageSeq)) || 0, ...all.map((x) => seqOf(x.id)), 0) + 1;
  const id = `MSG-${today().slice(0, 4)}-${String(high).padStart(4, '0')}`;
  const text = (v) => String(v ?? '').trim();
  all.push({ id, name: text(name), email: text(email), phone: text(phone), message: text(message), createdOn: today(), status: 'nova', consentVersion });
  return trySet([KEYS.messages, all], [KEYS.messageSeq, high]) ? id : null;
}

/** Merges `patch` (status) into the message; false when the id does not exist. */
export function updateMessage(id, patch) {
  const all = getMessages();
  const i = all.findIndex((x) => x.id === id);
  if (i < 0) return false;
  all[i] = { ...all[i], ...patch };
  writeMessages(all);
  return true;
}

export const deleteMessage = (id) => writeMessages(getMessages().filter((x) => x.id !== id));

export const newMessageCount = () => getMessages().filter((x) => x.status === 'nova').length;

/**
 * Round 2: the rewritten site pages are reseeded and the sample projects gain the new optional questions (signup
 * switches untouched). The collaboration settings gain "Outro" and the field switches on read.
 */
function upgradeToRound2() {
  localStorage.removeItem(KEYS.pages);
  if (localStorage.getItem(KEYS.colaborar) !== null) saveColaborarPage(getColaborarPage());
  if (localStorage.getItem(KEYS.projects) !== null) {
    const samples = seedProjects();
    const added = (p) => {
      const extra = samples.find((s) => s.id === p.id)?.signup.questions.filter((q) => (q.kind === 'address' || q.kind === 'nis')
        && !p.signup.questions.some((own) => own.kind === q.kind || own.id === q.id)) ?? [];
      return extra.length && p.signup.questions.length ? { ...p, signup: { ...p.signup, questions: [...p.signup.questions, ...extra] } } : p;
    };
    trySet([KEYS.projects, getProjects().map(added)]);
  }
}

/** Round 3: the saved Home gains the Momentos block and the saved projects gain the sample without a form. */
function upgradeToRound3() {
  if (localStorage.getItem(KEYS.pages) !== null) {
    const pages = getPages();
    const home = pages.find((p) => p.id === 'inicio');
    if (home && !home.blocks.some((b) => b.type === 'momentos')) {
      const after = home.blocks.findIndex((b) => b.type === 'projetos');
      home.blocks.splice(after < 0 ? home.blocks.length : after + 1, 0, newBlock('momentos', home));
      trySet([KEYS.pages, pages]);
    }
  }
  if (localStorage.getItem(KEYS.projects) !== null) {
    const projects = getProjects();
    if (!projects.some((p) => p.id === 'jiu-jitsu')) trySet([KEYS.projects, [...projects, seedProjects().find((p) => p.id === 'jiu-jitsu')]]);
  }
}

/** Round 5: moments belong to a project, so the reading fair gets the new Clube de leitura project and its type. */
function upgradeToRound5() {
  const id = 'clube-de-leitura';
  if (localStorage.getItem(KEYS.projects) !== null) {
    const projects = getProjects();
    if (!projects.some((p) => p.id === id)) trySet([KEYS.projects, [...projects, seedProjects().find((p) => p.id === id)]]);
  }
  if (localStorage.getItem(KEYS.types) !== null && !getTypes().includes('Leitura')) trySet([KEYS.types, [...getTypes(), 'Leitura']]);
  if (localStorage.getItem(KEYS.moments) !== null) {
    const moments = getMoments();
    const fair = moments.find((m) => m.id === 'feira-de-leitura' && !m.projectId);
    if (fair) { fair.projectId = id; trySet([KEYS.moments, moments]); }
  }
}

/** One-time upgrade of data saved by an earlier version. Missing contact, category and moment data is seeded on read. */
export function upgradeSavedData() {
  const saved = localStorage.getItem(KEYS.round);
  if (saved === ROUND) return;
  if (!['2', '3', '4'].includes(saved)) upgradeToRound2();
  if (saved !== '3' && saved !== '4') upgradeToRound3();
  upgradeToRound5();
  localStorage.removeItem(KEYS.pages); // rounds 4 and 5 rewrote the pages (round 5: Home sections); they are re-seeded on read
  localStorage.setItem(KEYS.round, ROUND);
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
  localStorage.setItem(KEYS.categories, JSON.stringify(seedCategories()));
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
  localStorage.setItem(KEYS.moments, JSON.stringify(seedMoments()));
  localStorage.setItem(KEYS.admins, JSON.stringify(seedAdmins()));
  localStorage.setItem(KEYS.contact, JSON.stringify(seedContactPage()));
  localStorage.setItem(KEYS.messages, JSON.stringify(seedMessages()));
  localStorage.setItem(KEYS.messageSeq, String(seedMessages().length));
  localStorage.setItem(KEYS.round, ROUND);
  notify();
}

export function onChange(fn) {
  listeners.push(fn);
}
