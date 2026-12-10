// Admin Colaborar page editor (ColaborarPagina.razor, route /admin/ofertas/pagina).
// Intro text, help types (name, short description, shown), form fields and the Pix/bank text. Rules live in offers.js.
// Leaving with unsaved edits is not guarded in the prototype (final code: NavigationLock).
import { addRoute } from '../router.js';
import { getColaborarPage, saveColaborarPage, onChange } from '../store.js';
import { validateColaborarPage, newTypeId, OTHER_ID } from '../offers.js';
import { switchControl, fieldSettings } from './field-settings.js';
import { icon, toast } from '../ui.js';

const ROUTE = '#/admin/ofertas/pagina';
const FIELD_LABELS = [['type', 'Tipo de ajuda'], ['name', 'Nome'], ['phone', 'Telefone'], ['email', 'E-mail'], ['note', 'Observação']];
let mounted = null;
let draft = null;
let dirty = false;
let busy = false;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function render(main) {
  mounted = main;
  draft = structuredClone(getColaborarPage());
  dirty = false;
  draw();
}

function setErr(input, id, message, host) {
  document.getElementById(`${id}-err`)?.remove();
  const help = input.dataset.help;
  if (!message) {
    input.removeAttribute('aria-invalid');
    if (help) input.setAttribute('aria-describedby', help); else input.removeAttribute('aria-describedby');
    return;
  }
  input.setAttribute('aria-invalid', 'true');
  const err = el('span', 'err');
  err.id = `${id}-err`;
  err.innerHTML = icon('err');
  err.append(document.createTextNode(message));
  input.setAttribute('aria-describedby', [help, err.id].filter(Boolean).join(' '));
  (host ?? input.closest('.field')).append(err);
}

function textField(id, label, value, onInput, { multiline = false, help = '' } = {}) {
  // <!-- MudTextField Label Variant.Outlined (Lines=4 when multiline) HelperText -->
  const f = el('div', 'field');
  const lb = el('label', '', label);
  lb.htmlFor = id;
  const input = el(multiline ? 'textarea' : 'input', 'input');
  input.id = id;
  if (multiline) input.rows = 4; else input.type = 'text';
  input.value = value ?? '';
  input.addEventListener('input', () => { onInput(input.value); dirty = true; });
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

function panel(title, id) {
  const box = el('section', 'panel');
  const h = el('h2', 't-h3', title);
  h.id = id;
  box.setAttribute('aria-labelledby', id);
  box.append(h);
  return box;
}

function typeCard(t, i) {
  // <!-- MudPaper Outlined: MudTextField Nome + MudTextField Descrição curta + MudSwitch -->
  const card = el('div', 'type-card');
  card.dataset.tid = t.id;
  card.setAttribute('role', 'group');
  card.setAttribute('aria-label', `Tipo ${i + 1}`);
  // "Outro" is built in: fixed name, always last, can be hidden but not removed.
  card.append(
    t.id === OTHER_ID ? el('strong', '', t.label) : textField(`t-${t.id}-label`, 'Nome', t.label, (v) => { t.label = v; }),
    textField(`t-${t.id}-desc`, 'Descrição curta', t.description, (v) => { t.description = v; }),
    switchControl('Mostrar no site', t.shown, (v) => { t.shown = v; dirty = true; }),
  );
  return card;
}

function draw(focusSel) {
  const main = mounted;
  if (!main?.isConnected || !draft) return;

  const back = el('a', 'back-link');
  back.href = '#/admin/ofertas';
  back.innerHTML = icon('back');
  back.append('Ofertas de ajuda');
  const h1 = el('h1', 't-h1', 'Página Colaborar');
  h1.tabIndex = -1;
  const lead = el('p', 'muted', 'O que aparece na página Como posso colaborar do site.');

  const intro = panel('Texto de abertura', 'h-intro');
  intro.append(textField('c-intro', 'Texto de abertura', draft.intro, (v) => { draft.intro = v; }, { multiline: true }));

  const types = panel('Tipos de ajuda', 'h-tipos');
  types.append(el('p', 'muted', 'Cada tipo vira uma opção no site; "Outro" fica sempre por último. Oculte um tipo em vez de apagá-lo: as ofertas antigas mantêm o nome.'));
  const list = el('div', 'type-list');
  draft.types.forEach((t, i) => list.append(typeCard(t, i)));
  types.append(list);
  // <!-- MudButton Variant.Outlined StartIcon=Add -->
  const add = el('button', 'btn btn--outlined');
  add.type = 'button';
  add.innerHTML = icon('add');
  add.append('Adicionar tipo');
  add.addEventListener('click', () => {
    const t = { id: newTypeId(draft.types), label: '', description: '', shown: true };
    draft.types.splice(draft.types.findIndex((x) => x.id === OTHER_ID), 0, t);
    dirty = true;
    draw(`#t-${t.id}-label`);
  });
  types.append(add);

  const form = panel('Campos do formulário', 'h-campos');
  form.append(
    el('p', 'muted', 'Escolha o que a pessoa preenche. O aceite do termo de privacidade aparece sempre.'),
    fieldSettings(draft.fields, FIELD_LABELS, () => { dirty = true; }),
  );

  const pix = panel('Dados para doação em dinheiro', 'h-pix');
  pix.append(textField('c-pix', 'Chave Pix ou dados bancários', draft.pix, (v) => { draft.pix = v; },
    { multiline: true, help: 'Aparece quando a pessoa escolhe Doação em dinheiro. Deixe vazio para não mostrar.' }));

  // <!-- MudButton Variant.Filled OnClick=Save -->
  const saveButton = () => {
    const b = el('button', 'btn btn--filled', 'Salvar');
    b.type = 'button';
    b.addEventListener('click', () => saveDraft(types));
    return b;
  };
  const actions = el('div', 'actions-row ed-save-inline');
  actions.append(saveButton());
  // <!-- Mobile: bottom action bar (MudAppBar Bottom) -->
  const bar = el('div', 'ed-bar');
  bar.append(saveButton());

  const page = el('div', 'ed ed-page');
  page.append(back, h1, lead, intro, types, form, pix, actions, bar);
  main.replaceChildren(page);
  if (focusSel) document.querySelector(focusSel)?.focus();
}

function saveDraft(typesPanel) {
  const page = {
    intro: draft.intro.trim(),
    pix: draft.pix.trim(),
    types: draft.types.map((t) => ({ ...t, label: t.label.trim(), description: t.description.trim() })),
    fields: draft.fields,
  };
  const { ok, errors } = validateColaborarPage(page);
  document.getElementById('c-types-err')?.remove();
  let first = null;
  for (const t of draft.types) {
    const input = document.getElementById(`t-${t.id}-label`);
    if (!input) continue;
    setErr(input, input.id, errors[t.id]);
    if (errors[t.id] && !first) first = input;
  }
  if (errors.types) {
    const err = el('p', 'err');
    err.id = 'c-types-err';
    err.setAttribute('role', 'alert');
    err.innerHTML = icon('err');
    err.append(document.createTextNode(errors.types));
    typesPanel.querySelector('.type-list').after(err);
    if (!first) first = typesPanel.querySelector('[role=switch]');
  }
  if (!ok) { first?.focus(); return; }
  busy = true;
  const saved = saveColaborarPage(page);
  busy = false;
  if (!saved) return; // storage full: the store said so and the draft keeps the input
  draft = structuredClone(page);
  dirty = false;
  draw();
  toast('Página Colaborar salva', { label: 'Ver no site', onClick: () => { location.hash = '#/colaborar'; } });
}

// Another tab or page changed the store: show it unless the admin is mid-edit.
onChange(() => {
  if (busy || dirty || !mounted?.isConnected || location.hash.split('?')[0] !== ROUTE) return;
  draft = structuredClone(getColaborarPage());
  draw();
});

addRoute(ROUTE, render, 'admin');
