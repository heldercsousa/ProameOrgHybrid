// "Fale conosco" block (ContatoSecao.razor) at the end of Quem somos: contact data beside the message form (stacked when narrow).
// The routes /contato and /contato/mensagem open Quem somos scrolled to this block (see pagina.js).
// Rules live in contact.js / fields.js; the page only renders and binds. Messages are never shown back publicly.
import { setLeaveGuard } from '../router.js';
import { getContactPage, addMessage } from '../store.js';
import { validateMessage } from '../contact.js';
import { isRequired } from '../fields.js';
import { bindMask, PHONE_HINT } from '../masks.js';
import { icon, adorned, confirmDialog } from '../ui.js';
import { TERM_VERSION } from './termo.js';

const CONTACT_DATA = [['address', 'Endereço', 'place'], ['phone', 'Telefone', 'phone'], ['email', 'E-mail', 'mail'], ['instagram', 'Instagram', 'instagram'], ['youtube', 'YouTube', 'youtube']];
const FORM = [
  { key: 'name', label: 'Nome', icon: 'person', autocomplete: 'name' },
  { key: 'email', label: 'E-mail', icon: 'mail', type: 'email', autocomplete: 'email' },
  { key: 'phone', label: 'Telefone', icon: 'phone', type: 'tel', autocomplete: 'tel', help: PHONE_HINT, mask: 'phone' },
  { key: 'message', label: 'Mensagem', icon: 'chat', multiline: true },
];

let mounted = null;
let form = null;
let sent = false;
let saving = false;

/** True while a message is being stored: the page must not redraw (and lose the confirmation) for it. */
export const isSaving = () => saving;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

const blank = () => ({ name: '', email: '', phone: '', message: '', consent: false });

/** Draws the block into `host`. `reset` starts a fresh form (arriving at the page); a redraw keeps what was typed. */
export function contatoSection(host, reset) {
  mounted = host;
  if (reset || !form) openForm(); else if (sent) drawSent(false); else drawForm();
}

function openForm() {
  form = blank();
  sent = false;
  // <!-- NavigationLock OnBeforeInternalNavigation + MudMessageBox -->
  setLeaveGuard(() => Object.entries(blank()).every(([k, v]) => form[k] === v)
    || confirmDialog({ title: 'Sair sem enviar?', body: 'O que você escreveu não será enviado.', confirmLabel: 'Sair' }));
  drawForm();
}

/** Where a contact item leads: dial, mail app, or the profile (a full https address, or an @handle). Empty: plain text. */
function hrefOf(key, text) {
  if (key === 'email') return `mailto:${text}`;
  if (key === 'phone') return `tel:${text.replace(/[^\d+]/g, '')}`;
  if (text.startsWith('https://')) return text;
  const handle = /^@[\w.]+$/.test(text) ? text.slice(1) : '';
  if (!handle) return '';
  return key === 'instagram' ? `https://www.instagram.com/${handle}/` : key === 'youtube' ? `https://www.youtube.com/@${handle}` : '';
}

function contactData(page) {
  // <!-- MudList (read only): one MudListItem per item with an Icon avatar; the icon names the platform, no caption -->
  const ul = el('ul', 'contact-data');
  for (const [key, label, ico] of CONTACT_DATA) {
    const text = String(page[key] ?? '').trim();
    if (!text) continue;
    const href = hrefOf(key, text);
    const row = el(href ? 'a' : 'div', 'contact-row');
    if (href) {
      row.href = href;
      if (href.startsWith('https://')) { row.target = '_blank'; row.rel = 'noopener'; }
    }
    const badge = el('span', 'contact-badge');
    badge.innerHTML = icon(ico);
    const vh = el('span', 'vh', `${label}: `);
    row.append(badge, el('span', 'contact-val'));
    row.lastChild.append(vh, text);
    const li = el('li');
    li.dataset.k = key;
    li.append(row);
    ul.append(li);
  }
  return ul;
}

function errNode(id, message) {
  const err = el('span', 'err');
  err.id = id;
  err.innerHTML = icon('err');
  err.append(document.createTextNode(message));
  return err;
}

function textField(spec, required, error) {
  // <!-- MudTextField Label Variant.Outlined HelperText (Lines=5 when multiline, masked for phone) -->
  const id = `m-${spec.key}`;
  const f = el('div', 'field');
  const lb = el('label', '', required ? spec.label : `${spec.label} (opcional)`);
  lb.htmlFor = id;
  const input = el(spec.multiline ? 'textarea' : 'input', 'input');
  input.id = id;
  if (spec.multiline) input.rows = 5; else input.type = spec.type ?? 'text';
  if (spec.autocomplete) input.autocomplete = spec.autocomplete;
  if (required) input.setAttribute('aria-required', 'true');
  input.value = form[spec.key];
  if (spec.mask) bindMask(input, spec.mask);
  input.addEventListener('input', () => { form[spec.key] = input.value; });
  f.append(lb, adorned(spec.icon, input));
  const described = [];
  if (spec.help) {
    const h = el('span', 'help', spec.help);
    h.id = `${id}-help`;
    described.push(h.id);
    f.append(h);
  }
  if (error) {
    input.setAttribute('aria-invalid', 'true');
    described.push(`${id}-err`);
    f.append(errNode(`${id}-err`, error));
  }
  if (described.length) input.setAttribute('aria-describedby', described.join(' '));
  return f;
}

function drawForm(errors = {}) {
  const main = mounted;
  if (!main?.isConnected) return;
  const page = getContactPage();

  const wrap = el('div', 'colab contato');
  const head = el('div', 'contato-head');
  const h1 = el('h2', 't-h2', 'Fale conosco');
  h1.tabIndex = -1;
  head.append(h1, el('p', 'colab-intro', page.intro));

  // <!-- MudGrid: MudItem xs=12 md=5 (data) + MudItem xs=12 md=7 (form) -->
  const data = el('div', 'contato-data');
  data.append(el('h3', 't-h3', 'Onde estamos'), contactData(page));

  const box = el('section', 'contato-form');
  box.setAttribute('aria-labelledby', 'h-msg');
  const h2 = el('h3', 't-h3', 'Enviar mensagem');
  h2.id = 'h-msg';
  box.append(h2);

  const count = Object.keys(errors).length;
  if (count) {
    // <!-- MudAlert Severity.Error (error summary) -->
    const sum = el('div', 'note note--err colab-sum');
    sum.setAttribute('role', 'alert');
    sum.append(el('p', '', count === 1 ? 'Falta corrigir 1 item.' : `Faltam corrigir ${count} itens.`));
    box.append(sum);
  }

  const fields = el('div', 'colab-fields');
  for (const spec of FORM) {
    if (page.fields[spec.key].show) fields.append(textField(spec, isRequired(page.fields, spec.key), errors[spec.key]));
  }

  // <!-- MudCheckBox T="bool" Required (records TERM_VERSION) + MudLink Target="_blank" -->
  const lb = el('label', 'check sf-agree');
  const c = el('input');
  c.type = 'checkbox';
  c.id = 'm-agree'; // not '*-consent': content blockers hide such ids
  c.checked = form.consent;
  c.addEventListener('change', () => { form.consent = c.checked; });
  lb.append(c, el('span', '', `Concordo que o PROAME use estes dados só para responder esta mensagem, conforme o termo de privacidade (versão ${TERM_VERSION}).`));
  const term = el('a', 'sf-term', 'Ler o termo de privacidade');
  term.href = '#/termo';
  term.target = '_blank';
  term.rel = 'noopener';
  const consent = el('div', 'colab-consent');
  consent.append(lb);
  if (errors.consent) {
    c.setAttribute('aria-invalid', 'true');
    c.setAttribute('aria-describedby', 'm-agree-err');
    consent.append(errNode('m-agree-err', errors.consent));
  }
  consent.append(term);

  // <!-- MudPaper + MudToolBar: floating toolbar below 840 px, inline when wider -->
  const bar = el('div', 'p-inline');
  const send = el('button', 'btn btn--filled', 'Enviar');
  send.type = 'button';
  send.addEventListener('click', submit);
  bar.append(send);

  box.append(fields, consent, bar);
  wrap.append(head, data, box);
  main.replaceChildren(wrap);

  const first = [...FORM.map((s) => s.key), 'consent'].find((k) => errors[k]);
  if (first) main.querySelector(`#m-${first === 'consent' ? 'agree' : first}`)?.focus();
}

function submit() {
  const { fields } = getContactPage();
  const { ok, errors } = validateMessage(form, fields);
  if (!ok) { drawForm(errors); return; }
  const kept = (key) => (fields[key].show ? form[key] : '');
  saving = true;
  const id = addMessage({
    name: kept('name'), email: kept('email'), phone: kept('phone'), message: kept('message'), consentVersion: TERM_VERSION,
  });
  saving = false;
  if (id) drawSent(true); // a failed save already told the person; the form keeps what they typed
}

function drawSent(focus) {
  const main = mounted;
  if (!main?.isConnected) return;
  sent = true;
  setLeaveGuard(null); // sent: nothing left to lose
  if (!main.querySelector('.contato-form')) drawForm();
  const box = main.querySelector('.contato-form');
  const mark = el('div', 'done-mark');
  mark.innerHTML = icon('check');
  const h = el('h3', 't-h3', 'Mensagem enviada');
  h.tabIndex = -1;
  // <!-- MudButton Variant.Outlined OnClick=Reset -->
  const again = el('button', 'btn btn--outlined', 'Enviar outra mensagem');
  again.type = 'button';
  again.addEventListener('click', () => { openForm(); main.querySelector('#m-name, #m-message')?.focus(); });
  const bar = el('div', 'p-inline');
  bar.append(again);
  box.setAttribute('aria-labelledby', 'h-sent');
  h.id = 'h-sent';
  box.replaceChildren(mark, h, el('p', '', 'Obrigado. A equipe vai responder assim que puder.'), bar);
  if (focus) h.focus();
}
