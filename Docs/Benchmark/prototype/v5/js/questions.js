// Signup-form question kinds and answer rules. Stands in for the API's form-field validation service.
// Every question is fully editable by the admin: no locked fields, no either-or contact rule.

import { validPhone } from './masks.js';

/** Ordered kinds shown in "Adicionar pergunta". Ready kinds pre-fill the label; custom kinds start blank. */
export const KINDS = [
  { kind: 'name', label: 'Nome completo', group: 'ready', icon: 'person' },
  { kind: 'phone', label: 'Telefone', group: 'ready', icon: 'phone' },
  { kind: 'email', label: 'E-mail', group: 'ready', icon: 'mail' },
  { kind: 'cpf', label: 'CPF', group: 'ready', icon: 'badge' },
  { kind: 'nis', label: 'NIS / CadÚnico', group: 'ready', icon: 'badge' },
  { kind: 'address', label: 'CEP e endereço', group: 'ready', icon: 'home' },
  { kind: 'short', label: 'Resposta curta', group: 'custom', icon: 'short' },
  { kind: 'long', label: 'Resposta longa', group: 'custom', icon: 'long' },
  { kind: 'single', label: 'Escolha uma opção', group: 'custom', icon: 'radio' },
  { kind: 'multi', label: 'Várias opções', group: 'custom', icon: 'check' },
  { kind: 'yesno', label: 'Sim ou não', group: 'custom', icon: 'toggle' },
  { kind: 'number', label: 'Número', group: 'custom', icon: 'number' },
  { kind: 'date', label: 'Data', group: 'custom', icon: 'calendar' },
];

export const kindInfo = (kind) => KINDS.find((k) => k.kind === (kind === 'birthdate' ? 'date' : kind));

let seq = 0;
const newId = () => `q-${Date.now().toString(36)}-${(++seq).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

export function newQuestion(kind) {
  const info = kindInfo(kind);
  const q = { id: newId(), kind, label: info && info.group === 'ready' ? info.label : '', help: '', required: false };
  if (kind === 'single' || kind === 'multi') { q.options = ['Opção 1', 'Opção 2']; q.allowOther = false; }
  return q;
}

const digits = (v) => String(v ?? '').replace(/\D/g, '');

function isEmpty(q, v) {
  if (v === null || v === undefined) return true;
  if (q.kind === 'address') return !digits(v.cep) && !String(v.street ?? '').trim();
  if (Array.isArray(v)) return v.length === 0;
  if (typeof v === 'string') return v.trim() === '';
  return false; // numbers and booleans (Não = false) are answers
}

function validCpf(v) {
  const d = digits(v);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const check = (len) => {
    let sum = 0;
    for (let i = 0; i < len; i++) sum += Number(d[i]) * (len + 1 - i);
    const r = (sum * 10) % 11;
    return (r === 10 ? 0 : r) === Number(d[len]);
  };
  return check(9) && check(10);
}

function ageOn(birthIso, todayIso) {
  const [by, bm, bd] = birthIso.split('-').map(Number);
  const [ty, tm, td] = todayIso.split('-').map(Number);
  return ty - by - (tm < bm || (tm === bm && td < bd) ? 1 : 0);
}

/** pt-BR message for the first problem with `value`, or null when the answer is acceptable. */
export function validateAnswer(q, value, todayIso) {
  if (isEmpty(q, value)) return q.required ? 'Responda esta pergunta para continuar.' : null;
  switch (q.kind) {
    case 'phone':
      return validPhone(value) ? null : 'Digite o telefone com DDD, só números.';
    case 'email':
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value).trim()) ? null : 'Digite um e-mail como nome@exemplo.com.';
    case 'cpf':
      return validCpf(value) ? null : 'Este CPF não é válido. Confira os números.';
    case 'nis':
      return digits(value).length === 11 ? null : 'O NIS tem 11 números.';
    case 'address':
      if (digits(value.cep).length !== 8) return 'Digite os 8 números do CEP.';
      return String(value.street ?? '').trim() ? null : 'Digite a rua, quadra ou conjunto.';
    // 'birthdate' is what answers saved before the merge into 'date' still use.
    case 'birthdate':
    case 'date': {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'Digite uma data válida.';
      const hasMin = Number.isFinite(q.minAge); const hasMax = Number.isFinite(q.maxAge);
      // Without an age limit any date is accepted; with one, it is a birth date.
      if (q.kind === 'date' && !hasMin && !hasMax) return null;
      if (value > todayIso) return 'Digite uma data de nascimento válida.';
      const age = ageOn(value, todayIso);
      if ((hasMin && age < q.minAge) || (hasMax && age > q.maxAge)) {
        if (hasMin && hasMax) return `A idade aceita é de ${q.minAge} a ${q.maxAge} anos.`;
        return hasMin ? `A idade mínima é ${q.minAge} anos.` : `A idade máxima é ${q.maxAge} anos.`;
      }
      return null;
    }
    case 'number': {
      const n = typeof value === 'number' ? value : Number(String(value).replace(',', '.'));
      if (!Number.isFinite(n)) return 'Digite só números.';
      const hasMin = Number.isFinite(q.min); const hasMax = Number.isFinite(q.max);
      if ((hasMin && n < q.min) || (hasMax && n > q.max)) {
        if (hasMin && hasMax) return `Digite um número de ${q.min} a ${q.max}.`;
        return hasMin ? `Digite um número a partir de ${q.min}.` : `Digite um número até ${q.max}.`;
      }
      return null;
    }
    default:
      return null;
  }
}

/** Closed-card line: kind, then options (choice kinds), then "Obrigatória" when required. */
export function summary(q) {
  const parts = [kindInfo(q.kind)?.label ?? q.kind];
  if ((q.kind === 'single' || q.kind === 'multi') && q.options?.length) parts.push(q.options.join(', '));
  if (q.required) parts.push('Obrigatória');
  return parts.join(' · ');
}
