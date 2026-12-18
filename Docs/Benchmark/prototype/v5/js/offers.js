// Collaborator offer rules: statuses, help types, validation and filtering.
// Stands in for the API's offer service. Pages only render and bind.
import { COLAB_FIELDS, isRequired, normalizeFields } from './fields.js';
import { phoneDigits, validPhone } from './masks.js';
import { fold } from './signups.js';

export { phoneDigits };

/** Retired built-in type: "Outro" is now the always-present "Outro / observações" text field. */
export const LEGACY_OTHER_ID = 'outro';

/** Up to this many shown types are cards; more become a multi-select list (dropdown). */
export const MAX_CARD_TYPES = 4;

/** Ids of the offer's types: `typeIds`, or the legacy single `typeId`. */
export const offerTypeIds = (o) => (Array.isArray(o.typeIds) ? o.typeIds : (o.typeId && o.typeId !== LEGACY_OTHER_ID ? [o.typeId] : []));

/** Ordered statuses. <!-- MudChip T="string" Color per status --> */
export const OFFER_STATUSES = [
  { id: 'nova', label: 'Nova', cls: 'chip--new', icon: 'warn' },
  { id: 'contato', label: 'Em contato', cls: 'chip--soon', icon: 'clock' },
  { id: 'combinada', label: 'Combinada', cls: 'chip--ok', icon: 'check-c' },
  { id: 'encerrada', label: 'Encerrada', cls: 'chip--closed', icon: 'close' },
];

export const offerStatusInfo = (id) => OFFER_STATUSES.find((s) => s.id === id) ?? OFFER_STATUSES[0];

export const shownTypes = (types) => types.filter((t) => t.shown);

/** Labels of the offer's types, shown or hidden, joined; no type reads "Sem tipo". */
export const typeLabel = (offer, types) => {
  const ids = offerTypeIds(offer);
  return ids.length ? ids.map((id) => types.find((t) => t.id === id)?.label || 'Tipo removido').join(', ') : 'Sem tipo';
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Field errors in pt-BR, keyed by field. Hidden fields are not validated; filled optional ones are. */
export function validateOffer(data = {}, types = [], fields = normalizeFields(undefined, COLAB_FIELDS)) {
  const errors = {};
  const { consent } = data;
  const ids = data.typeIds ?? [];
  // At least one type, or text in "Outro / observações" (or both). An unknown or hidden type never counts.
  if (ids.some((id) => !shownTypes(types).some((t) => t.id === id))) errors.typeIds = 'Escolha só tipos da lista.';
  else if (!ids.length && !String(data.other ?? '').trim()) errors.typeIds = 'Escolha um tipo de ajuda ou escreva em “Outro / observações”.';
  const check = (key, emptyText, isValid, badText) => {
    if (!fields[key].show) return;
    const value = String(data[key] ?? '').trim();
    if (!value) { if (isRequired(fields, key)) errors[key] = emptyText; }
    else if (isValid && !isValid(value)) errors[key] = badText;
  };
  check('name', 'Escreva seu nome.');
  check('phone', 'Escreva um telefone com DDD.', validPhone, 'Escreva um telefone com DDD.');
  check('email', 'Escreva seu e-mail.', (v) => EMAIL.test(v), 'Confira o e-mail.');
  if (!consent) errors.consent = 'Para enviar, aceite o termo.';
  return { ok: !Object.keys(errors).length, errors };
}

/** Admin save rule: every type has a name, and at least one type stays visible on the site. */
export function validateColaborarPage(page) {
  const errors = {};
  const types = page?.types ?? [];
  for (const t of types) if (!String(t.label ?? '').trim()) errors[t.id] = 'Dê um nome a este tipo.';
  return { ok: !Object.keys(errors).length, errors };
}

/** First free generated id: tipo-1, tipo-2, … */
export function newTypeId(types) {
  const used = new Set(types.map((t) => t.id));
  let n = 1;
  while (used.has(`tipo-${n}`)) n += 1;
  return `tipo-${n}`;
}

/** The Pix/bank block shows when "money" is among the picks, and only when the admin wrote a text. */
export const showPix = (page, typeIds) => (typeIds ?? []).includes('dinheiro') && !!String(page?.pix ?? '').trim();

export const firstName = (name) => String(name ?? '').trim().split(/\s+/)[0] ?? '';

/**
 * Newest first (createdOn desc, then id desc). Prototype only: JS fold search and no paging for the seed rows;
 * final code filters in PostgreSQL (ILIKE + immutable_unaccent) and uses the shared list base with server paging.
 */
export function filterOffers(list, { typeId, status, query } = {}) {
  const needle = query ? fold(query) : '';
  return list
    .filter((o) => (!typeId || offerTypeIds(o).includes(typeId)) && (!status || o.status === status))
    .filter((o) => !needle || fold(o.name).includes(needle))
    .sort((a, b) => b.createdOn.localeCompare(a.createdOn) || b.id.localeCompare(a.id));
}
