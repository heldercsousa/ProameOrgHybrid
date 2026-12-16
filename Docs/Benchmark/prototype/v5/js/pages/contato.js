// Public Contato pages: Contato.razor (route /contato, contact data) and
// ContatoMensagem.razor (route /contato/mensagem, the message form with its own toolbar).
// Rules live in contact.js / fields.js; the page only renders and binds. Messages are never shown back publicly.
import { addRoute, setLeaveGuard } from '../router.js';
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

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

const blank = () => ({ name: '', email: '', phone: '', message: '', consent: false });

function renderHome(main) {
  const page = getContactPage();
  const wrap = el('div', 'sf colab');
  const h1 = el('h1', 't-h1', 'Contato');
  h1.tabIndex = -1;
  // <!-- MudButton Variant.Filled Href -->
  const write = el('a', 'btn btn--filled', 'Enviar mensagem');
  write.href = '#/contato/mensagem';
  const bar = el('div', 'p-inline');
  bar.append(write);
  wrap.append(h1, el('p', 'colab-intro', page.intro), contactData(page), bar);
  main.replaceChildren(wrap);
}

function renderMessage(main) {
  mounted = main;
  openForm();
}

function openForm() {
  form = blank();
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

  const wrap = el('div', 'sf colab');
  const back = el('a', 'back-link');
  back.href = '#/contato';
  back.innerHTML = icon('back');
  back.append('Contato');
  const h1 = el('h1', 't-h1', 'Enviar mensagem');
  h1.tabIndex = -1;
  wrap.append(back, h1);

  const count = Object.keys(errors).length;
  if (count) {
    // <!-- MudAlert Severity.Error (error summary) -->
    const sum = el('div', 'note note--err colab-sum');
    sum.setAttribute('role', 'alert');
    sum.append(el('p', '', count === 1 ? 'Falta corrigir 1 item.' : `Faltam corrigir ${count} itens.`));
    wrap.append(sum);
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
  const bar = el('div', 'p-sticky');
  const cancel = el('a', 'btn btn--text', 'Cancelar');
  cancel.href = '#/contato';
  const send = el('button', 'btn btn--filled', 'Enviar');
  send.type = 'button';
  send.addEventListener('click', submit);
  bar.append(cancel, send);

  wrap.append(fields, consent, bar);
  main.replaceChildren(wrap);

  const first = [...FORM.map((s) => s.key), 'consent'].find((k) => errors[k]);
  if (first) main.querySelector(`#m-${first === 'consent' ? 'agree' : first}`)?.focus();
}

function submit() {
  const { fields } = getContactPage();
  const { ok, errors } = validateMessage(form, fields);
  if (!ok) { drawForm(errors); return; }
  const kept = (key) => (fields[key].show ? form[key] : '');
  const id = addMessage({
    name: kept('name'), email: kept('email'), phone: kept('phone'), message: kept('message'), consentVersion: TERM_VERSION,
  });
  if (id) drawSent(); // a failed save already told the person; the form keeps what they typed
}

function drawSent() {
  const main = mounted;
  if (!main?.isConnected) return;
  setLeaveGuard(null); // sent: nothing left to lose
  const wrap = el('div', 'sf colab');
  const mark = el('div', 'done-mark');
  mark.innerHTML = icon('check');
  const h = el('h1', 't-h1', 'Mensagem enviada');
  h.tabIndex = -1;
  // <!-- MudButton Variant.Outlined OnClick=Reset -->
  const again = el('button', 'btn btn--outlined', 'Enviar outra mensagem');
  again.type = 'button';
  again.addEventListener('click', () => { openForm(); main.querySelector('h1')?.focus(); });
  const bar = el('div', 'p-inline');
  bar.append(again);
  wrap.append(mark, h, el('p', '', 'Obrigado. A equipe vai responder assim que puder.'), bar);
  main.replaceChildren(wrap);
  h.focus();
}

addRoute('#/contato', renderHome, 'public');
addRoute('#/contato/mensagem', renderMessage, 'public');
