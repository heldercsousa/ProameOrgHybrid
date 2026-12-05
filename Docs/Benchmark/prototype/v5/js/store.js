// localStorage-backed store for prototype v5. Stands in for the ASP.NET Core API + PostgreSQL.
// Edital records keep name, size and SHA-256, never the bytes (downloads serve assets/edital-exemplo.pdf).

const KEYS = { editais: 'proame-v5-editais', settings: 'proame-v5-settings' };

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

export function resetToSeed() {
  localStorage.setItem(KEYS.editais, JSON.stringify(seedEditais()));
  localStorage.setItem(KEYS.settings, JSON.stringify(seedSettings()));
  notify();
}

export function onChange(fn) {
  listeners.push(fn);
}
