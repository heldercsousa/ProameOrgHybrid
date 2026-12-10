// Contact message rules: statuses, validation and filtering.
// Stands in for the API's contact service. Messages are personal data: admin only. Pages only render and bind.
import { CONTACT_FIELDS, isRequired, normalizeFields } from './fields.js';
import { validPhone } from './masks.js';
import { fold } from './signups.js';

/** <!-- MudChip T="string" Color per status --> */
export const MESSAGE_STATUSES = [
  { id: 'nova', label: 'Nova', cls: 'chip--new', icon: 'warn' },
  { id: 'respondida', label: 'Respondida', cls: 'chip--ok', icon: 'check-c' },
];

export const messageStatusInfo = (id) => MESSAGE_STATUSES.find((s) => s.id === id) ?? MESSAGE_STATUSES[0];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Field errors in pt-BR, keyed by field in form order. Hidden fields are not validated; filled optional ones are. */
export function validateMessage(data = {}, fields = normalizeFields(undefined, CONTACT_FIELDS)) {
  const errors = {};
  const check = (key, emptyText, isValid, badText) => {
    if (!fields[key]?.show) return;
    const value = String(data[key] ?? '').trim();
    if (!value) { if (isRequired(fields, key)) errors[key] = emptyText; }
    else if (isValid && !isValid(value)) errors[key] = badText;
  };
  check('name', 'Escreva seu nome.');
  check('email', 'Escreva seu e-mail.', (v) => EMAIL.test(v), 'Confira o e-mail.');
  check('phone', 'Escreva um telefone com DDD.', validPhone, 'Escreva um telefone com DDD.');
  check('message', 'Escreva sua mensagem.');
  if (!data.consent) errors.consent = 'Para enviar, aceite o termo.';
  return { ok: !Object.keys(errors).length, errors };
}

/** Newest first. Prototype only: final code filters in PostgreSQL and pages on the server. */
export function filterMessages(list, { status, query } = {}) {
  const needle = query ? fold(query) : '';
  return list
    .filter((m) => !status || m.status === status)
    .filter((m) => !needle || fold(m.name).includes(needle))
    .sort((a, b) => b.createdOn.localeCompare(a.createdOn) || b.id.localeCompare(a.id));
}
