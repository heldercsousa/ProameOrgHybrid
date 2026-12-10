// Admin rules: administrators, settings, the "Hoje" to-do list and the sign-in return path.
// Pure functions (no storage, no DOM). Stand in for the API's admin, settings and dashboard services.
import { projectState } from './projects.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Prototype-only stand-in for a PostgreSQL `citext` column: the final code compares e-mails in the database. */
const sameEmail = (a, b) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase();

/** The admin with this e-mail (trimmed, case-insensitive), or null. */
export function findAdminByEmail(admins, email) {
  if (!String(email ?? '').trim()) return null;
  return admins.find((a) => sameEmail(a.email, email)) ?? null;
}

/** Name and e-mail required; e-mail valid and unique among the other admins. */
export function validateAdmin(draft, admins) {
  const errors = {};
  const name = String(draft.name ?? '').trim();
  const email = String(draft.email ?? '').trim();
  if (!name) errors.name = 'Informe o nome.';
  if (!email) errors.email = 'Informe o e-mail.';
  else if (!EMAIL.test(email)) errors.email = 'Use um e-mail válido, como nome@exemplo.org.';
  else if (findAdminByEmail(admins.filter((a) => a.id !== draft.id), email)) errors.email = 'Já existe um administrador com este e-mail.';
  return { ok: Object.keys(errors).length === 0, errors, value: { name, email } };
}

/** The edital cap is a whole number of MB from 1 to 50. */
export function validateSettings(draft) {
  const raw = draft.editalMaxMb;
  const n = typeof raw === 'number' ? raw : String(raw ?? '').trim() === '' ? NaN : Number(String(raw).trim());
  if (!Number.isInteger(n) || n < 1 || n > 50) return { ok: false, errors: { editalMaxMb: 'Use um número inteiro de 1 a 50.' } };
  return { ok: true, errors: {}, value: { editalMaxMb: n } };
}

const dayNumber = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86400000;
const dm = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** Open projects whose signup deadline is today or within the next 7 days. */
export const DEADLINE_WINDOW_DAYS = 7;

/**
 * The "Hoje" to-do rows, in order: new inscrições, unanswered ofertas, draft documents, close deadlines.
 * Each row: { kind, text, sub, warn, href, label, icon }. Empty array = "Tudo em dia".
 */
export function todayTasks({ signups, offers, editais, projects, todayIso, countFn }) {
  const rows = [];
  const ns = signups.filter((s) => s.status === 'nova').length;
  if (ns) rows.push({ kind: 'inscricoes', text: `${count(ns, 'inscrição nova', 'inscrições novas')} para revisar`, sub: 'Confira os dados e mude a situação.', warn: true, href: '#/admin/inscricoes?situacao=nova', label: 'Revisar', icon: 'i-inbox' });
  const no = offers.filter((o) => o.status === 'nova').length;
  if (no) rows.push({ kind: 'ofertas', text: `${count(no, 'oferta de ajuda', 'ofertas de ajuda')} sem resposta`, sub: 'Quem quer ajudar espera um retorno.', warn: true, href: '#/admin/ofertas?situacao=nova', label: 'Responder', icon: 'i-heart' });
  const nd = editais.filter((e) => e.status === 'draft').length;
  if (nd) rows.push({ kind: 'editais', text: `${count(nd, 'documento em rascunho', 'documentos em rascunho')}`, sub: 'Rascunhos não aparecem em Transparência.', warn: false, href: '#/admin/editais', label: 'Abrir documentos', icon: 'i-doc' });
  for (const p of projects) {
    const d = p.signup?.deadline;
    if (!d || projectState(p, todayIso, countFn(p.id)) !== 'open') continue;
    const left = dayNumber(d) - dayNumber(todayIso);
    if (left < 0 || left > DEADLINE_WINDOW_DAYS) continue;
    const v = p.signup.vacancies ? Math.max(0, p.signup.vacancies - countFn(p.id)) : null;
    rows.push({ kind: 'prazo', text: `Inscrições de ${p.title} terminam em ${dm(d)}`, sub: v === null ? 'Sem limite de vagas.' : `${count(v, 'vaga restante', 'vagas restantes')}.`, warn: false, href: `#/admin/projetos/${p.id}`, label: 'Ver projeto', icon: 'i-clock' });
  }
  return rows;
}

/** One meter per project with signups open (open or full) and a vacancy limit: { id, title, taken, vacancies }. */
export function vacancyMeters(projects, todayIso, countFn) {
  return projects
    .filter((p) => p.signup?.vacancies && ['open', 'full'].includes(projectState(p, todayIso, countFn(p.id))))
    .map((p) => ({ id: p.id, title: p.title, taken: Math.min(countFn(p.id), p.signup.vacancies), vacancies: p.signup.vacancies }));
}

/** The sign-in return path: only an admin route (never the sign-in page itself); anything else → null. */
export function safeReturn(volta) {
  if (typeof volta !== 'string' || !/^#\/admin\/[A-Za-z0-9\-/?=&%._]*$/.test(volta)) return null;
  if (volta === '#/admin/entrar' || volta.startsWith('#/admin/entrar?')) return null;
  return volta;
}
