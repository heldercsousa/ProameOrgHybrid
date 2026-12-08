// Collaborator offer rules: statuses, help types, validation and filtering.
// Stands in for the API's offer service. Pages only render and bind.
import { fold } from './signups.js';

/** Ordered statuses. <!-- MudChip T="string" Color per status --> */
export const OFFER_STATUSES = [
  { id: 'nova', label: 'Nova', cls: 'chip--new', icon: 'warn' },
  { id: 'contato', label: 'Em contato', cls: 'chip--soon', icon: 'clock' },
  { id: 'combinada', label: 'Combinada', cls: 'chip--ok', icon: 'check-c' },
  { id: 'encerrada', label: 'Encerrada', cls: 'chip--closed', icon: 'close' },
];

export const offerStatusInfo = (id) => OFFER_STATUSES.find((s) => s.id === id) ?? OFFER_STATUSES[0];

export const shownTypes = (types) => types.filter((t) => t.shown);

/** Label of the offer's type, shown or hidden; a type that no longer exists reads "Tipo removido". */
export const typeLabel = (offer, types) => types.find((t) => t.id === offer.typeId)?.label || 'Tipo removido';

/** Brazilian phone: digits only, an optional leading 55 country code dropped, then DDD + 8 or 9 digits. */
export function phoneDigits(phone) {
  let d = String(phone ?? '').replace(/\D/g, '');
  if ((d.length === 12 || d.length === 13) && d.startsWith('55')) d = d.slice(2);
  return d;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Field errors in pt-BR, keyed by field. Telefone is required; e-mail is optional but checked when filled. */
export function validateOffer({ typeId, name, phone, email, consent } = {}, types = []) {
  const errors = {};
  if (!shownTypes(types).some((t) => t.id === typeId)) errors.typeId = 'Escolha um tipo de ajuda.';
  if (!String(name ?? '').trim()) errors.name = 'Escreva seu nome.';
  const d = phoneDigits(phone);
  if (d.length < 10 || d.length > 11) errors.phone = 'Escreva um telefone com DDD.';
  const mail = String(email ?? '').trim();
  if (mail && !EMAIL.test(mail)) errors.email = 'Confira o e-mail.';
  if (!consent) errors.consent = 'Para enviar, aceite o termo.';
  return { ok: !Object.keys(errors).length, errors };
}

/** Admin save rule: every type has a name, and at least one type stays visible on the site. */
export function validateColaborarPage(page) {
  const errors = {};
  const types = page?.types ?? [];
  for (const t of types) if (!String(t.label ?? '').trim()) errors[t.id] = 'Dê um nome a este tipo.';
  if (!shownTypes(types).length) errors.types = 'Deixe pelo menos um tipo de ajuda visível no site.';
  return { ok: !Object.keys(errors).length, errors };
}

/** First free generated id: tipo-1, tipo-2, … */
export function newTypeId(types) {
  const used = new Set(types.map((t) => t.id));
  let n = 1;
  while (used.has(`tipo-${n}`)) n += 1;
  return `tipo-${n}`;
}

/** The Pix/bank block shows only for money offers, and only when the admin wrote a text. */
export const showPix = (page, typeId) => typeId === 'dinheiro' && !!String(page?.pix ?? '').trim();

export const firstName = (name) => String(name ?? '').trim().split(/\s+/)[0] ?? '';

/**
 * Newest first (createdOn desc, then id desc). Prototype only: JS fold search and no paging for the seed rows;
 * final code filters in PostgreSQL (ILIKE + immutable_unaccent) and uses the shared list base with server paging.
 */
export function filterOffers(list, { typeId, status, query } = {}) {
  const needle = query ? fold(query) : '';
  return list
    .filter((o) => (!typeId || o.typeId === typeId) && (!status || o.status === status))
    .filter((o) => !needle || fold(o.name).includes(needle))
    .sort((a, b) => b.createdOn.localeCompare(a.createdOn) || b.id.localeCompare(a.id));
}
