// Signup review rules: statuses, display name, filtering and spreadsheet export.
// Stands in for the API's signup service. Pages only render and bind.

/** Ordered statuses. <!-- MudChip T="string" Color per status --> */
export const STATUSES = [
  { id: 'nova', label: 'Nova', cls: 'chip--new', icon: 'warn' },
  { id: 'aprovada', label: 'Aprovada', cls: 'chip--ok', icon: 'check-c' },
  { id: 'espera', label: 'Lista de espera', cls: 'chip--soon', icon: 'clock' },
  { id: 'cancelada', label: 'Cancelada', cls: 'chip--closed', icon: 'close' },
];

export const statusInfo = (id) => STATUSES.find((s) => s.id === id) ?? STATUSES[0];

/** A cancelled signup frees its vacancy; every other status holds one. */
export const countsTowardVacancy = (s) => s.status !== 'cancelada';

const questionsOf = (project) => project?.signup?.questions ?? [];

const filled = (v) => v !== undefined && v !== null && !(typeof v === 'string' && !v.trim()) && !(Array.isArray(v) && !v.length);

/** Display name: first `name` answer, else first `short` answer, else the protocol. */
export function signupName(s, project) {
  const qs = questionsOf(project);
  for (const kind of ['name', 'short']) {
    const q = qs.find((x) => x.kind === kind && filled(s.answers?.[x.id]));
    if (q) return String(s.answers[q.id]).trim();
  }
  return s.protocol;
}

export function signupPhone(s, project) {
  const q = questionsOf(project).find((x) => x.kind === 'phone' && filled(s.answers?.[x.id]));
  return q ? String(s.answers[q.id]) : '';
}

/** Text shown for an answer (detail page and spreadsheet), or null when empty. */
export function answerText(q, v) {
  if (!filled(v) && v !== false) return null;
  if (q.kind === 'yesno') return v ? 'Sim' : 'Não';
  if (q.kind === 'address') return [v.cep, v.street].filter((x) => String(x ?? '').trim()).join(', ') || null;
  if ((q.kind === 'birthdate' || q.kind === 'date') && /^\d{4}-\d{2}-\d{2}$/.test(v)) return v.split('-').reverse().join('/');
  if (Array.isArray(v)) return v.join(', ');
  return String(v);
}

/** Answers whose question no longer exists in the project (shown apart, never dropped). */
export function removedAnswers(s, project) {
  const ids = new Set(questionsOf(project).map((q) => q.id));
  return Object.entries(s.answers ?? {}).filter(([id, v]) => !ids.has(id) && filled(v)).map(([, v]) => (Array.isArray(v) ? v.join(', ') : typeof v === 'object' ? Object.values(v).join(', ') : String(v)));
}

// Prototype only: substring match, accent- and case-insensitive in JS. Final code filters in PostgreSQL
// (ILIKE + immutable_unaccent, constraints registry), never with C#-side normalisation.
export const fold = (t) => String(t).normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

/**
 * Newest first (createdOn desc, then protocol desc). Prototype only: no paging for 12 seed rows;
 * final code uses the shared list base with server paging.
 */
export function filterSignups(list, { projectId, status, query } = {}, projects = []) {
  const byId = new Map(projects.map((p) => [p.id, p]));
  const needle = query ? fold(query) : '';
  return list
    .filter((s) => (!projectId || s.projectId === projectId) && (!status || s.status === status))
    .filter((s) => !needle || fold(signupName(s, byId.get(s.projectId))).includes(needle))
    .sort((a, b) => b.createdOn.localeCompare(a.createdOn) || b.protocol.localeCompare(a.protocol));
}

/** Formula guard (leading = + - @ TAB CR) and quoting (; " CR LF), quotes doubled. */
function cell(v) {
  let t = v === null || v === undefined ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`;
  return /[;"\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
}

/**
 * Spreadsheet for pt-BR Excel: UTF-8 BOM, `;` separators, CRLF. One column per question label of the
 * projects present in `list` (project order, then question order; a repeated label is one column) and a last column for answers
 * to removed questions. The team's internal note is never exported.
 */
export function toCsv(list, projects) {
  const byId = new Map(projects.map((p) => [p.id, p]));
  const labels = [];
  const used = new Set(list.map((s) => s.projectId));
  for (const p of projects.filter((x) => used.has(x.id))) for (const q of questionsOf(p)) if (q.label && !labels.includes(q.label)) labels.push(q.label);
  const header = ['Protocolo', 'Projeto', 'Enviada em', 'Situação', 'Consentimento', ...labels, 'Respostas a perguntas removidas'];
  const rows = list.map((s) => {
    const p = byId.get(s.projectId);
    const qs = questionsOf(p);
    const byLabel = labels.map((l) => {
      const q = qs.find((x) => x.label === l);
      return q ? answerText(q, s.answers?.[q.id]) : '';
    });
    return [s.protocol, p?.title ?? s.projectId, s.createdOn.split('-').reverse().join('/'), statusInfo(s.status).label,
      s.consentVersion ?? '', ...byLabel, removedAnswers(s, p).join(' | ')];
  });
  return `﻿${[header, ...rows].map((r) => r.map(cell).join(';')).join('\r\n')}\r\n`;
}
