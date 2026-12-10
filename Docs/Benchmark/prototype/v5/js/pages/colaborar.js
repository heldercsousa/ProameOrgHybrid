// Public Colaborar page (Colaborar.razor, route /colaborar): offer form for collaborators.
// One help type (tiles), Pix text for money, name + phone + optional e-mail + note, consent.
// Rules live in offers.js; the page only renders and binds. Contact data is never shown back on screen.
import { addRoute } from '../router.js';
import { getColaborarPage, addOffer } from '../store.js';
import { shownTypes, validateOffer, showPix, firstName } from '../offers.js';
import { icon } from '../ui.js';
import { TERM_VERSION } from './termo.js';

const FIELD_ORDER = ['typeId', 'name', 'phone', 'email', 'consent'];
let mounted = null;
let form = null;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

const blank = () => ({ typeId: '', name: '', phone: '', email: '', note: '', consent: false });

function render(main) {
  mounted = main;
  form = blank();
  drawForm();
}

function textField(id, key, label, { type = 'text', inputmode = '', help = '', multiline = false, placeholder = '', autocomplete = '' } = {}) {
  // <!-- MudTextField Label Variant.Outlined HelperText (Lines=4 when multiline) -->
  const f = el('div', 'field');
  const lb = el('label', '', label);
  lb.htmlFor = id;
  const input = el(multiline ? 'textarea' : 'input', 'input');
  input.id = id;
  if (multiline) input.rows = 4; else input.type = type;
  if (inputmode) input.inputMode = inputmode;
  if (placeholder) input.placeholder = placeholder;
  if (autocomplete) input.autocomplete = autocomplete;
  input.value = form[key];
  input.addEventListener('input', () => { form[key] = input.value; });
  f.append(lb, input);
  if (help) {
    const h = el('span', 'help', help);
    h.id = `${id}-help`;
    input.dataset.help = h.id;
    input.setAttribute('aria-describedby', h.id);
    f.append(h);
  }
  return f;
}

function errNode(id, message) {
  const err = el('span', 'err');
  err.id = id;
  err.innerHTML = icon('err');
  err.append(document.createTextNode(message));
  return err;
}

function drawForm(errors = {}) {
  const main = mounted;
  if (!main?.isConnected) return;
  const page = getColaborarPage();
  const types = shownTypes(page.types);

  const wrap = el('div', 'sf colab');
  const h1 = el('h1', 't-h1', 'Como posso colaborar');
  h1.tabIndex = -1;
  const intro = el('p', 'colab-intro', page.intro);
  wrap.append(h1, intro);

  const list = Object.keys(errors);
  if (list.length) {
    // <!-- MudAlert Severity.Error (error summary) -->
    const sum = el('div', 'note note--err colab-sum');
    sum.setAttribute('role', 'alert');
    sum.append(el('p', '', list.length === 1 ? 'Falta corrigir 1 item.' : `Faltam corrigir ${list.length} itens.`));
    wrap.append(sum);
  }

  // <!-- MudToggleGroup T="string" SelectionMode.SingleSelection (tiles, one choice) -->
  const fs = el('fieldset', 'colab-types');
  const lg = el('legend', 't-h3', 'Como você quer ajudar?');
  fs.append(lg);
  const tiles = el('div', 'tiles');
  for (const t of types) {
    const b = el('button', 'tile');
    b.type = 'button';
    b.dataset.tid = t.id;
    b.setAttribute('aria-pressed', String(form.typeId === t.id));
    b.innerHTML = icon('heart');
    b.append(el('span', '', t.label));
    if (t.description) b.append(el('small', '', t.description));
    const tick = el('span', 'tick');
    tick.innerHTML = icon('check');
    tick.setAttribute('aria-hidden', 'true');
    b.append(tick);
    b.addEventListener('click', () => {
      form.typeId = t.id;
      for (const x of tiles.children) x.setAttribute('aria-pressed', String(x === b));
      syncPix();
    });
    tiles.append(b);
  }
  fs.append(tiles);
  if (errors.typeId) {
    fs.append(errNode('c-type-err', errors.typeId));
    tiles.firstElementChild?.setAttribute('aria-describedby', 'c-type-err');
  }

  // <!-- MudAlert Severity.Info (Pix / bank text, only for money) -->
  const pixBox = el('div', 'note pix-note');
  pixBox.append(el('strong', '', 'Para doar em dinheiro'), el('p', 'pix-text', page.pix));
  const syncPix = () => { pixBox.hidden = !showPix(getColaborarPage(), form.typeId); };
  syncPix();

  const fields = el('div', 'colab-fields');
  fields.append(
    textField('c-name', 'name', 'Seu nome', { autocomplete: 'name' }),
    textField('c-phone', 'phone', 'Telefone', { type: 'tel', inputmode: 'tel', help: 'Usamos só para combinar a ajuda.', autocomplete: 'tel' }),
    textField('c-email', 'email', 'E-mail (opcional)', { type: 'email', autocomplete: 'email' }),
    textField('c-note', 'note', 'Observação (opcional)', { multiline: true, placeholder: 'Quantas cestas, melhor dia para entregar' }),
  );
  for (const [key, id] of [['name', 'c-name'], ['phone', 'c-phone'], ['email', 'c-email']]) {
    if (!errors[key]) continue;
    const input = fields.querySelector(`#${id}`);
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', [input.dataset.help, `${id}-err`].filter(Boolean).join(' '));
    input.closest('.field').append(errNode(`${id}-err`, errors[key]));
  }

  // <!-- MudCheckBox T="bool" Required (records TERM_VERSION) + MudLink Target="_blank" -->
  const lb = el('label', 'check sf-agree');
  const c = el('input');
  c.type = 'checkbox';
  c.id = 'c-consent';
  c.checked = form.consent;
  c.addEventListener('change', () => { form.consent = c.checked; });
  lb.append(c, el('span', '', `Concordo que o PROAME use meu nome e contato só para combinar esta ajuda (termo de privacidade, versão ${TERM_VERSION}).`));
  const term = el('a', 'sf-term', 'Ler o termo de privacidade');
  term.href = '#/termo';
  term.target = '_blank';
  term.rel = 'noopener';
  const consentBox = el('div', 'colab-consent');
  consentBox.append(lb);
  if (errors.consent) {
    c.setAttribute('aria-invalid', 'true');
    c.setAttribute('aria-describedby', 'c-consent-err');
    consentBox.append(errNode('c-consent-err', errors.consent));
  }
  consentBox.append(term);

  // <!-- MudButton Variant.Filled (end of form; the bottom destinations stay) -->
  const bar = el('div', 'p-inline');
  const send = el('button', 'btn btn--filled', 'Enviar oferta');
  send.type = 'button';
  send.addEventListener('click', submit);
  bar.append(send);

  wrap.append(fs, pixBox, fields, consentBox, bar);
  main.replaceChildren(wrap);

  const first = FIELD_ORDER.find((k) => errors[k]);
  const target = { typeId: tiles.firstElementChild, name: '#c-name', phone: '#c-phone', email: '#c-email', consent: c }[first];
  if (target) (typeof target === 'string' ? main.querySelector(target) : target)?.focus();
}

function submit() {
  const types = getColaborarPage().types;
  const { ok, errors } = validateOffer(form, types);
  if (!ok) { drawForm(errors); return; }
  addOffer({
    typeId: form.typeId,
    name: form.name.trim(),
    phone: form.phone.trim(),
    email: form.email.trim(),
    note: form.note.trim(),
    consentVersion: TERM_VERSION,
  });
  drawThanks(types.find((t) => t.id === form.typeId)?.label ?? '');
}

function drawThanks(typeName) {
  const main = mounted;
  if (!main?.isConnected) return;
  const wrap = el('div', 'sf colab');
  const mark = el('div', 'done-mark');
  mark.innerHTML = icon('check');
  const h = el('h1', 't-h1', `Obrigado, ${firstName(form.name)}!`);
  h.tabIndex = -1;
  const kind = el('p', 'muted', typeName);
  const next = el('p', '', 'A equipe vai ligar ou mandar mensagem para combinar.');
  // <!-- MudButton Variant.Outlined OnClick=Reset -->
  const again = el('button', 'btn btn--outlined', 'Fazer outra oferta');
  again.type = 'button';
  again.addEventListener('click', () => { form = blank(); drawForm(); main.querySelector('h1')?.focus(); });
  const bar = el('div', 'p-inline');
  bar.append(again);
  wrap.append(mark, h, kind, next, bar);
  main.replaceChildren(wrap);
  h.focus();
}

addRoute('#/colaborar', render, 'public');
