// Public Colaborar page (Colaborar.razor, route /colaborar): offer form for collaborators.
// One help type (compact list; "Outro" asks how), Pix text for money, the fields the admin chose, consent.
// Rules live in offers.js; the page only renders and binds. Contact data is never shown back on screen.
import { addRoute } from '../router.js';
import { getColaborarPage, addOffer } from '../store.js';
import { shownTypes, validateOffer, showPix, firstName, OTHER_ID } from '../offers.js';
import { isRequired } from '../fields.js';
import { bindMask, PHONE_HINT } from '../masks.js';
import { icon } from '../ui.js';
import { TERM_VERSION } from './termo.js';

const FIELD_ORDER = ['typeId', 'name', 'phone', 'email', 'note', 'consent'];
let mounted = null;
let form = null;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

const blank = () => ({ typeId: '', other: '', name: '', phone: '', email: '', note: '', consent: false });

function render(main) {
  mounted = main;
  form = blank();
  drawForm();
}

function textField(id, key, label, { type = 'text', inputmode = '', help = '', multiline = false, placeholder = '', autocomplete = '', mask = '', hint = '' } = {}) {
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
  if (mask) bindMask(input, mask); // before the listener below, which reads the masked value
  input.addEventListener('input', () => { form[key] = input.value; });
  f.append(lb, input);
  const helps = [[help, `${id}-help`], [hint, `${id}-hint`]].filter(([text]) => text);
  for (const [text, helpId] of helps) {
    const h = el('span', 'help', text);
    h.id = helpId;
    f.append(h);
  }
  if (helps.length) {
    input.dataset.help = helps.map(([, helpId]) => helpId).join(' ');
    input.setAttribute('aria-describedby', input.dataset.help);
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

  const rules = page.fields;
  const label = (key, text) => (isRequired(rules, key) ? text : `${text} (opcional)`);
  // "Outro" asks how; only that choice shows (and sends) the answer.
  const other = textField('c-other', 'other', 'Como você quer ajudar? (opcional)');
  const syncOther = () => { other.hidden = form.typeId !== OTHER_ID; };
  syncOther();

  // <!-- MudToggleGroup T="string" SelectionMode.SingleSelection Vertical (compact list, one choice) -->
  const fs = el('fieldset', 'colab-types');
  const lg = el('legend', 't-h3', label('type', 'Escolha o tipo de ajuda'));
  fs.append(lg);
  const tiles = el('div', 'tiles tiles--list');
  for (const t of types) {
    const b = el('button', 'tile');
    b.type = 'button';
    b.dataset.tid = t.id;
    b.setAttribute('aria-pressed', String(form.typeId === t.id));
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
      syncOther();
    });
    tiles.append(b);
  }
  fs.append(tiles, other);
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
  if (rules.name.show) fields.append(textField('c-name', 'name', label('name', 'Seu nome'), { autocomplete: 'name' }));
  if (rules.phone.show) {
    fields.append(textField('c-phone', 'phone', label('phone', 'Telefone'),
      { type: 'tel', help: 'Usamos só para combinar a ajuda.', hint: PHONE_HINT, mask: 'phone', autocomplete: 'tel' }));
  }
  if (rules.email.show) fields.append(textField('c-email', 'email', label('email', 'E-mail'), { type: 'email', autocomplete: 'email' }));
  if (rules.note.show) {
    fields.append(textField('c-note', 'note', label('note', 'Observação'), { multiline: true, placeholder: 'Quantas cestas, melhor dia para entregar' }));
  }
  for (const [key, id] of [['name', 'c-name'], ['phone', 'c-phone'], ['email', 'c-email'], ['note', 'c-note']]) {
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

  if (rules.type.show) wrap.append(fs, pixBox);
  wrap.append(fields, consentBox, bar);
  main.replaceChildren(wrap);

  const first = FIELD_ORDER.find((k) => errors[k]);
  const target = { typeId: tiles.firstElementChild, name: '#c-name', phone: '#c-phone', email: '#c-email', note: '#c-note', consent: c }[first];
  if (target) (typeof target === 'string' ? main.querySelector(target) : target)?.focus();
}

function submit() {
  const { types, fields } = getColaborarPage();
  const { ok, errors } = validateOffer(form, types, fields);
  if (!ok) { drawForm(errors); return; }
  // A hidden field is never sent.
  const sent = (key, value) => (fields[key].show ? value.trim() : '');
  const offer = {
    typeId: sent('type', form.typeId),
    other: form.other.trim(),
    name: sent('name', form.name),
    phone: sent('phone', form.phone),
    email: sent('email', form.email),
    note: sent('note', form.note),
    consentVersion: TERM_VERSION,
  };
  // Storage full: the store already said so; the form keeps what the person typed.
  if (!addOffer(offer)) return;
  drawThanks(offer, types.find((t) => t.id === offer.typeId)?.label ?? '');
}

function drawThanks(offer, typeName) {
  const main = mounted;
  if (!main?.isConnected) return;
  const wrap = el('div', 'sf colab');
  const mark = el('div', 'done-mark');
  mark.innerHTML = icon('check');
  const h = el('h1', 't-h1', offer.name ? `Obrigado, ${firstName(offer.name)}!` : 'Obrigado!');
  h.tabIndex = -1;
  const kind = el('p', 'muted', typeName);
  const next = el('p', '', offer.phone || offer.email ? 'A equipe vai ligar ou mandar mensagem para combinar.' : 'Sua oferta foi registrada.');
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
