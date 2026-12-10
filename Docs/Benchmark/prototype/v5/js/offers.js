// Collaborator offer rules: statuses, help types, validation and filtering.
// Stands in for the API's offer service. Pages only render and bind.
import { COLAB_FIELDS, isRequired, normalizeFields } from './fields.js';
import { phoneDigits, validPhone } from './masks.js';
import { fold } from './signups.js';

export { phoneDigits };

/** Built-in help type: always last, may be hidden, never deleted. */
export const OTHER_ID = 'outro';
export const otherType = () => ({ id: OTHER_ID, label: 'Outro', description: 'Outro jeito de ajudar.', shown: true });

/** `types` with "Outro" last, adding it when absent. */
export const withOther = (types) => [
  ...types.filter((t) => t.id !== OTHER_ID),
  types.find((t) => t.id === OTHER_ID) ?? otherType(),
];

/** Ordered statuses. <!-- MudChip T="string" Color per status --> */
export const OFFER_STATUSES = [
  { id: 'nova', label: 'Nova', cls: 'chip--new', icon: 'warn' },
  { id: 'contato', label: 'Em contato', cls: 'chip--soon', icon: 'clock' },
  { id: 'combinada', label: 'Combinada', cls: 'chip--ok', icon: 'check-c' },
  { id: 'encerrada', label: 'Encerrada', cls: 'chip--closed', icon: 'close' },
];

export const offerStatusInfo = (id) => OFFER_STATUSES.find((s) => s.id === id) ?? OFFER_STATUSES[0];

export const shownTypes = (types) => types.filter((t) => t.shown);

/** Label of the offer's type, shown or hidden; no type (field off or optional) reads "Sem tipo". */
export const typeLabel = (offer, types) => (offer.typeId ? types.find((t) => t.id === offer.typeId)?.label || 'Tipo removido' : 'Sem tipo');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Field errors in pt-BR, keyed by field. Hidden fields are not validated; filled optional ones are. */
export function validateOffer(data = {}, types = [], fields = normalizeFields(undefined, COLAB_FIELDS)) {
  const errors = {};
  const { typeId, consent } = data;
  if (fields.type.show && (typeId ? !shownTypes(types).some((t) => t.id === typeId) : isRequired(fields, 'type'))) {
    errors.typeId = 'Escolha um tipo de ajuda.';
  }
  const check = (key, emptyText, isValid, badText) => {
    if (!fields[key].show) return;
    const value = String(data[key] ?? '').trim();
    if (!value) { if (isRequired(fields, key)) errors[key] = emptyText; }
    else if (isValid && !isValid(value)) errors[key] = badText;
  };
  check('name', 'Escreva seu nome.');
  check('phone', 'Escreva um telefone com DDD.', validPhone, 'Escreva um telefone com DDD.');
  check('email', 'Escreva seu e-mail.', (v) => EMAIL.test(v), 'Confira o e-mail.');
  check('note', 'Escreva uma observação.');
  if (!consent) errors.consent = 'Para enviar, aceite o termo.';
  return { ok: !Object.keys(errors).length, errors };
}

/** Admin save rule: every type has a name, and at least one type stays visible on the site. */
export function validateColaborarPage(page) {
  const errors = {};
  const types = page?.types ?? [];
  for (const t of types) if (!String(t.label ?? '').trim()) errors[t.id] = 'Dê um nome a este tipo.';
  if (page?.fields?.type?.show !== false && !shownTypes(types).length) errors.types = 'Deixe pelo menos um tipo de ajuda visível no site.';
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
