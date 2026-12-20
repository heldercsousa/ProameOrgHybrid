// Public Colaborar page: Colaborar.razor, one page (routes /colaborar and /colaborar/oferta/{tipo}, the latter
// pre-selects a type). The offer form has its own toolbar.
// Help types (several may be picked): up to four are cards, more become a multi-select list. "Outro / observações"
// is always there; the person picks at least one type or writes in it. Then Pix text, contact fields, consent.
// Rules live in offers.js; the page only renders and binds. Contact data is never shown back on screen.
import { addRoute, setLeaveGuard } from '../router.js';
import { getColaborarPage, addOffer } from '../store.js';
import { shownTypes, validateOffer, showPix, firstName, MAX_CARD_TYPES } from '../offers.js';
import { isRequired } from '../fields.js';
import { bindMask, PHONE_HINT } from '../masks.js';
import { icon, adorned, confirmDialog, termLink } from '../ui.js';
import { TERM_VERSION } from './termo.js';

const FIELD_ORDER = ['typeIds', 'other', 'name', 'phone', 'email', 'consent'];
let mounted = null;
let form = null;
let initial = null; // the form as opened; anything different is "typed"

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

const blank = () => ({ typeIds: [], other: '', name: '', phone: '', email: '', consent: false });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// One page: the help types sit above the fields, not in a separate step.
function renderHome(main) {
  renderOffer(main, { tipo: '' });
}

function pixNote(page) {
  // <!-- MudAlert Severity.Info (Pix / bank text, only when money is picked) -->
  const box = el('div', 'note pix-note');
  box.append(el('strong', '', 'Para doar em dinheiro'), el('p', 'pix-text', page.pix));
  return box;
}

function renderOffer(main, { tipo }) {
  mounted = main;
  const { types } = getColaborarPage();
  const preset = shownTypes(types).some((t) => t.id === tipo) ? [tipo] : [];
  initial = { ...blank(), typeIds: preset };
  openForm();
}

function openForm() {
  form = { ...initial, typeIds: [...initial.typeIds] };
  // <!-- NavigationLock OnBeforeInternalNavigation + MudMessageBox -->
  setLeaveGuard(() => Object.keys(initial).every((k) => same(form[k], initial[k]))
    || confirmDialog({ title: 'Sair sem enviar?', body: 'O que você preencheu não será enviado.', confirmLabel: 'Sair' }));
  drawForm();
}

/** Every text field carries a leading icon naming its meaning (see catalog "Campo de texto"). */
function textField(id, key, label, { icon: ico, type = 'text', inputmode = '', help = '', placeholder = '', autocomplete = '', mask = '', optional = false } = {}) {
  // <!-- MudTextField Label Variant.Outlined HelperText Adornment.Start AdornmentIcon -->
  const f = el('div', 'field');
  const lb = el('label', '', label);
  if (optional) lb.append(' ', el('span', 'opt-tag', '(opcional)'));
  lb.htmlFor = id;
  const input = el('input', 'input');
  input.id = id;
  input.type = type;
  if (!optional) input.setAttribute('aria-required', 'true');
  if (inputmode) input.inputMode = inputmode;
  if (placeholder) input.placeholder = placeholder;
  if (autocomplete) input.autocomplete = autocomplete;
  input.value = form[key];
  if (mask) bindMask(input, mask); // before the listener below, which reads the masked value
  input.addEventListener('input', () => { form[key] = input.value; });
  f.append(lb, adorned(ico, input));
  if (help) {
    const h = el('span', 'help', help);
    h.id = `${id}-help`;
    f.append(h);
    input.dataset.help = h.id;
    input.setAttribute('aria-describedby', h.id);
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

const toggleId = (id) => {
  form.typeIds = form.typeIds.includes(id) ? form.typeIds.filter((x) => x !== id) : [...form.typeIds, id];
};

/** Up to four types: cards that toggle. <!-- MudCard / MudToggleIconButton group, multi-select --> */
function typeCards(types, onChange) {
  const box = el('div', 'tiles tiles--list');
  box.dataset.kind = 'cards';
  for (const t of types) {
    const b = el('button', 'tile');
    b.type = 'button';
    b.dataset.tid = t.id;
    b.setAttribute('aria-pressed', String(form.typeIds.includes(t.id)));
    const tick = el('span', 'tick');
    tick.innerHTML = icon('check');
    tick.setAttribute('aria-hidden', 'true');
    b.append(el('strong', '', t.label), el('small', '', t.description), tick);
    b.addEventListener('click', () => {
      toggleId(t.id);
      b.setAttribute('aria-pressed', String(form.typeIds.includes(t.id)));
      onChange();
    });
    box.append(b);
  }
  return box;
}

/** Five or more types: a dropdown of checkboxes plus the picks as removable chips. <!-- MudSelect T="string" MultiSelection --> */
function typeSelect(types, onChange) {
  const box = el('div', 'msel');
  box.dataset.kind = 'select';
  const btn = el('button', 'input msel-btn');
  btn.type = 'button';
  btn.id = 'c-types-btn';
  btn.setAttribute('aria-haspopup', 'true');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'c-types-panel');
  const text = el('span', 'msel-text');
  btn.append(text);
  btn.insertAdjacentHTML('beforeend', icon('down'));
  const panel = el('div', 'msel-panel');
  panel.id = 'c-types-panel';
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-label', 'Tipos de ajuda');
  panel.hidden = true;
  const picks = el('div', 'cchips msel-picks');
  picks.setAttribute('aria-live', 'polite');

  const boxes = new Map();
  for (const t of types) {
    const row = el('label', 'check msel-row');
    const c = el('input');
    c.type = 'checkbox';
    c.value = t.id;
    c.dataset.tid = t.id;
    c.checked = form.typeIds.includes(t.id);
    c.addEventListener('change', () => { toggleId(t.id); sync(); onChange(); });
    boxes.set(t.id, c);
    row.append(c, el('span', '', t.label));
    panel.append(row);
  }

  const labelOf = (id) => types.find((t) => t.id === id)?.label ?? id;
  function sync() {
    const n = form.typeIds.length;
    text.textContent = n ? (n === 1 ? '1 tipo escolhido' : `${n} tipos escolhidos`) : 'Escolha um ou mais tipos';
    picks.replaceChildren(...form.typeIds.map((id) => {
      const chip = el('span', 'cchip cchip--pick');
      chip.dataset.tid = id;
      chip.append(el('span', '', labelOf(id)));
      const x = el('button', 'cchip-x');
      x.type = 'button';
      x.innerHTML = icon('close');
      x.setAttribute('aria-label', `Remover ${labelOf(id)}`);
      x.addEventListener('click', () => { toggleId(id); boxes.get(id).checked = false; sync(); onChange(); btn.focus(); });
      chip.append(x);
      return chip;
    }));
    picks.hidden = !n;
  }
  const setOpen = (open) => {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    box.classList.toggle('is-open', open);
  };
  btn.addEventListener('click', () => setOpen(panel.hidden));
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); setOpen(false); btn.focus(); }
  });
  box.addEventListener('focusout', (e) => { if (!panel.hidden && !box.contains(e.relatedTarget)) setOpen(false); });
  sync();
  box.append(btn, panel, picks);
  return box;
}

function drawForm(errors = {}) {
  const main = mounted;
  if (!main?.isConnected) return;
  const page = getColaborarPage();
  const types = shownTypes(page.types);

  const wrap = el('div', 'sf colab');
  const h1 = el('h1', 't-h1', 'Como posso colaborar');
  h1.tabIndex = -1;
  wrap.append(h1, el('p', 'colab-intro', page.intro));

  const list = Object.keys(errors);
  if (list.length) {
    // <!-- MudAlert Severity.Error (error summary) -->
    const sum = el('div', 'note note--err colab-sum');
    sum.setAttribute('role', 'alert');
    sum.append(el('p', '', list.length === 1 ? 'Falta corrigir 1 item.' : `Faltam corrigir ${list.length} itens.`));
    wrap.append(sum);
  }

  const rules = page.fields;
  const optional = (key) => !isRequired(rules, key);

  const pixBox = pixNote(page);
  const syncPix = () => { pixBox.hidden = !showPix(getColaborarPage(), form.typeIds); };
  syncPix();

  // Types: fieldset with a legend; cards for up to four, a multi-select list for more.
  const fs = el('fieldset', 'colab-types');
  const pickNote = el('p', 'group-note', 'Pode escolher mais de um tipo, ou escrever em “Outro / observações”.');
  pickNote.id = 'c-types-note';
  fs.setAttribute('aria-describedby', pickNote.id);
  fs.append(el('legend', 't-h3', 'Como você quer ajudar?'), pickNote);
  // The group error clears as soon as a type is picked or "Outro" is written, like Inscrição.
  const clearTypeErr = () => {
    if (!fs.classList.contains('group-err') || (!form.typeIds.length && !form.other.trim())) return;
    fs.classList.remove('group-err');
    delete fs.dataset.pattern;
    fs.setAttribute('aria-describedby', pickNote.id);
    for (const b of fs.querySelectorAll('.tile, .msel-btn')) b.removeAttribute('aria-describedby');
    fs.querySelector('#c-type-err')?.remove();
  };
  const onPick = () => { syncPix(); clearTypeErr(); };
  if (types.length) fs.append(types.length <= MAX_CARD_TYPES ? typeCards(types, onPick) : typeSelect(types, onPick));
  const other = textField('c-other', 'other', 'Outro / observações', { icon: 'text', optional: true, placeholder: 'Ex.: 10 cestas por mês, ou consertos elétricos aos sábados' });
  other.querySelector('input, textarea')?.addEventListener('input', clearTypeErr);
  fs.append(other);
  if (errors.typeIds) {
    // The error belongs to the group (catalog group-error): outline the fieldset, message at its end; Outro stays neutral.
    fs.classList.add('group-err');
    fs.setAttribute('aria-describedby', `${pickNote.id} c-type-err`);
    // Focus lands on a type button; a fieldset description alone is not announced reliably on mobile readers.
    for (const b of fs.querySelectorAll('.tile, .msel-btn')) b.setAttribute('aria-describedby', 'c-type-err');
    fs.append(errNode('c-type-err', errors.typeIds));
  }

  const fields = el('div', 'colab-fields');
  if (rules.name.show) fields.append(textField('c-name', 'name', 'Seu nome', { icon: 'person', autocomplete: 'name', optional: optional('name') }));
  if (rules.phone.show) {
    fields.append(textField('c-phone', 'phone', 'Telefone',
      { icon: 'phone', type: 'tel', help: PHONE_HINT, mask: 'phone', autocomplete: 'tel', optional: optional('phone') }));
  }
  if (rules.email.show) fields.append(textField('c-email', 'email', 'E-mail', { icon: 'mail', type: 'email', autocomplete: 'email', optional: optional('email') }));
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
  const agree = el('span', '', 'Concordo que o PROAME use meu nome e contato só para combinar esta ajuda, conforme o ');
  agree.append(termLink(), '.');
  lb.append(c, agree);
  const consentBox = el('div', 'colab-consent');
  consentBox.append(lb);
  if (errors.consent) {
    c.setAttribute('aria-invalid', 'true');
    c.setAttribute('aria-describedby', 'c-consent-err');
    consentBox.append(errNode('c-consent-err', errors.consent));
  }

  // <!-- MudStack Row: Cancelar + Enviar, inline so the bottom navigation stays (Colaborar is a menu destination) -->
  const bar = el('div', 'p-inline');
  const cancel = el('a', 'btn btn--text', 'Cancelar');
  cancel.href = '#/inicio';
  const send = el('button', 'btn btn--filled', 'Enviar oferta');
  send.type = 'button';
  send.addEventListener('click', submit);
  bar.append(cancel, send);

  wrap.append(fs, pixBox, fields, consentBox, bar);
  main.replaceChildren(wrap);

  const first = FIELD_ORDER.find((k) => errors[k]);
  const target = { typeIds: fs.querySelector('.tile, .msel-btn') ?? other.querySelector('input'), other: other.querySelector('input'),
    name: '#c-name', phone: '#c-phone', email: '#c-email', consent: c }[first];
  if (target) (typeof target === 'string' ? main.querySelector(target) : target)?.focus();
}

function submit() {
  const { types, fields } = getColaborarPage();
  const { ok, errors } = validateOffer(form, types, fields);
  if (!ok) { drawForm(errors); return; }
  // A hidden field is never sent.
  const sent = (key, value) => (fields[key].show ? value.trim() : '');
  const offer = {
    typeIds: [...form.typeIds],
    other: form.other.trim(),
    name: sent('name', form.name),
    phone: sent('phone', form.phone),
    email: sent('email', form.email),
    consentVersion: TERM_VERSION,
  };
  // Storage full: the store already said so; the form keeps what the person typed.
  if (!addOffer(offer)) return;
  const names = offer.typeIds.map((id) => types.find((t) => t.id === id)?.label).filter(Boolean);
  drawThanks(offer, names.join(', '));
}

function drawThanks(offer, typeName) {
  const main = mounted;
  if (!main?.isConnected) return;
  setLeaveGuard(null); // sent: nothing left to lose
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
  again.addEventListener('click', () => { openForm(); main.querySelector('h1')?.focus(); });
  const bar = el('div', 'p-inline');
  bar.append(again);
  wrap.append(mark, h, kind, next, bar);
  main.replaceChildren(wrap);
  h.focus();
}

addRoute('#/colaborar', renderHome, 'public');
addRoute('#/colaborar/oferta/:tipo', renderOffer, 'public');
