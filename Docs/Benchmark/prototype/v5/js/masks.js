// Input masks (phone, CPF, NIS, CEP), applied as the person types.
// <!-- Final code: shared masked MudTextField (IMask) in Proame.UI; the API validates the same lengths. -->

export const PHONE_HINT = 'Número de fora do Brasil? Comece com +';

const digits = (v) => String(v ?? '').replace(/\D/g, '');
const isPlus = (v) => String(v ?? '').trimStart().startsWith('+');

/** Brazilian phone: digits only, an optional leading 55 country code dropped. */
export function phoneDigits(phone) {
  const d = digits(phone);
  return (d.length === 12 || d.length === 13) && d.startsWith('55') ? d.slice(2) : d;
}

/** Starting with "+": 8–15 digits. Otherwise DDD + 8 or 9 digits. */
export function validPhone(value) {
  const n = isPlus(value) ? digits(value).length : phoneDigits(value).length;
  return isPlus(value) ? n >= 8 && n <= 15 : n === 10 || n === 11;
}

const MAX = { phone: 11, cpf: 11, nis: 11, cep: 8 };

/** Splits `d` into `sizes`, writing each separator only when a digit follows it. */
function group(d, sizes, seps) {
  let out = '';
  let at = 0;
  sizes.forEach((size, i) => {
    const part = d.slice(at, at + size);
    if (part) out += (i ? seps[i - 1] : '') + part;
    at += size;
  });
  return out;
}

/** A number starting with "+" keeps only digits and spaces (15 digits at most). */
function plus(value) {
  let count = 0;
  let out = '+';
  for (const c of String(value).trimStart().slice(1)) {
    if (c === ' ') out += c;
    else if (/\d/.test(c) && count < 15) { out += c; count += 1; }
  }
  return out;
}

function layout(kind, d) {
  if (kind === 'cpf') return group(d, [3, 3, 3, 2], ['.', '.', '-']);
  if (kind === 'nis') return group(d, [3, 5, 2, 1], ['.', '.', '-']);
  if (kind === 'cep') return group(d, [5, 3], ['-']);
  if (!d) return '';
  if (d.length <= 2) return `(${d}`;
  const rest = d.slice(2);
  const head = d.length === 11 ? 5 : 4;
  return `(${d.slice(0, 2)}) ${group(rest, [head, 4], ['-'])}`;
}

/** The masked text for `value`; `kind` is 'phone', 'cpf', 'nis' or 'cep'. */
export function formatMask(kind, value) {
  if (kind === 'phone' && isPlus(value)) return plus(value);
  const d = kind === 'phone' ? phoneDigits(value) : digits(value);
  return layout(kind, d.slice(0, MAX[kind]));
}

/** Position right after the nth digit of `text` (just inside "(" when n is 0). */
function caretAfter(text, n) {
  if (!n) return text.startsWith('(') ? 1 : 0;
  let seen = 0;
  for (let i = 0; i < text.length; i += 1) {
    if (/\d/.test(text[i]) && (seen += 1) === n) return i + 1;
  }
  return text.length;
}

/**
 * Masks `input` while keeping the caret where the person is editing.
 * Attach it BEFORE the listener that reads the value.
 */
export function bindMask(input, kind) {
  input.inputMode = kind === 'phone' ? 'tel' : 'numeric';
  input.value = formatMask(kind, input.value);
  let prev = input.value;
  const set = (value, caret) => {
    input.value = value;
    prev = value;
    // Programmatic changes on an unfocused field must not steal the selection.
    if (caret !== null && document.activeElement === input) input.setSelectionRange(caret, caret);
  };
  input.addEventListener('focus', () => { prev = input.value; });
  input.addEventListener('input', (e) => {
    const raw = input.value;
    const pos = input.selectionStart ?? raw.length;
    const type = e.inputType ?? '';
    if (kind === 'phone' && isPlus(raw)) {
      const next = plus(raw);
      // A refused digit (more than 15) puts the caret back where it was.
      set(next, Math.min(plus(raw.slice(0, pos)).length, next.length));
      return;
    }
    let d = digits(raw);
    let n = digits(raw.slice(0, pos)).length;
    // Deleting only a separator removes the digit next to it, so the key is never "dead".
    if (type.startsWith('delete') && d === digits(prev) && raw !== prev) {
      const at = type === 'deleteContentForward' ? n : n - 1;
      if (at >= 0) {
        d = d.slice(0, at) + d.slice(at + 1);
        n = at;
      }
    }
    // The country code is dropped only from a pasted or filled number, never while typing.
    const bulk = raw.length - prev.length > 1;
    if (kind === 'phone' && bulk && phoneDigits(d) !== d) {
      d = phoneDigits(d);
      n = Math.max(0, n - 2);
    }
    if (d.length > MAX[kind]) {
      // Too long: refuse the edit rather than cut digits off. A first paste is kept so the error can explain it.
      if (prev && !isPlus(prev) && type.startsWith('insert')) set(prev, Math.max(0, pos - (raw.length - prev.length)));
      else prev = raw;
      return;
    }
    const next = layout(kind, d);
    set(next, caretAfter(next, n));
  });
}

/** `tel:` link target: "+" numbers keep their country code, Brazilian ones gain +55. */
export function telHref(phone) {
  if (isPlus(phone)) return `tel:+${digits(phone)}`;
  const d = phoneDigits(phone);
  return `tel:${d.length === 10 || d.length === 11 ? `+55${d}` : d}`;
}
