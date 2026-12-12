// Admin Colaborar page editor (ColaborarPagina.razor, routes /admin/ofertas/pagina and /admin/ofertas/pagina/{secao}).
// The overview lists the sections; each section page edits, validates and saves only its own part. Rules live in offers.js.
import { addRoute, go } from '../router.js';
import { getColaborarPage, saveColaborarPage, onChange } from '../store.js';
import { validateColaborarPage, newTypeId, OTHER_ID } from '../offers.js';
import { switchControl, fieldSettings } from './field-settings.js';
import { sectionList, snippet, editActions, guardLeave } from './section-list.js';
import { icon, toast } from '../ui.js';

const ROUTE = '#/admin/ofertas/pagina';
const FIELD_LABELS = [['type', 'Tipo de ajuda'], ['name', 'Nome'], ['phone', 'Telefone'], ['email', 'E-mail'], ['note', 'Observação']];
// URL key -> the part of the page it owns.
const SECTIONS = [
  { key: 'texto', part: 'intro', title: 'Texto de abertura' },
  { key: 'tipos', part: 'types', title: 'Tipos de ajuda' },
  { key: 'campos', part: 'fields', title: 'Campos do formulário' },
  { key: 'pix', part: 'pix', title: 'Dados para doação em dinheiro' },
];
let mounted = null;
let mountedHash = '';
let section = null; // null = overview
let draft = null;
let dirty = false;
let busy = false;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function render(main, params = {}) {
  mounted = main;
  mountedHash = location.hash.split('?')[0];
  section = SECTIONS.find((s) => s.key === params.secao) ?? null; // unknown key: overview
  draft = structuredClone(getColaborarPage());
  dirty = false;
  if (section) guardLeave(() => dirty);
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

function backLink(href, label) {
  const back = el('a', 'back-link');
  back.href = href;
  back.innerHTML = icon('back');
  back.append(label);
  return back;
}

function heading(text) {
  const h1 = el('h1', 't-h1', text);
  h1.id = 'h-colab';
  h1.tabIndex = -1;
  return h1;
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

function summaryOf(key, page) {
  if (key === 'texto') return snippet(page.intro) || 'Sem texto';
  if (key === 'tipos') return `${page.types.filter((t) => t.shown).length} de ${page.types.length} aparecem no site`;
  if (key === 'campos') {
    const shown = FIELD_LABELS.filter(([k]) => page.fields[k]?.show !== false).map(([, label]) => label);
    return shown.join(', ') || 'Nenhum campo aparece';
  }
  return snippet(page.pix) || 'Sem dados: nada aparece no site';
}

function overview() {
  const { errors } = validateColaborarPage(draft);
  const rows = SECTIONS.map((s) => ({
    href: `${ROUTE}/${s.key}`,
    title: s.title,
    summary: summaryOf(s.key, draft),
    // Every rule of this page is about the help types.
    missing: s.key === 'tipos' ? [...new Set(Object.values(errors))] : [],
  }));
  const page = el('div', 'ed-page');
  page.append(
    backLink('#/admin/ofertas', 'Ofertas de ajuda'),
    heading('Página Colaborar'),
    el('p', 'muted', 'O que aparece na página Como posso colaborar do site.'),
    sectionList(rows, { label: 'Partes da página' }),
  );
  return page;
}

function typesBody(box) {
  box.append(el('p', 'muted', 'Cada tipo vira uma opção no site; "Outro" fica sempre por último. Oculte um tipo em vez de apagá-lo: as ofertas antigas mantêm o nome.'));
  const list = el('div', 'type-list');
  draft.types.forEach((t, i) => list.append(typeCard(t, i)));
  box.append(list);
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
  box.append(add);
}

function sectionPage() {
  const box = el('section', 'panel');
  box.setAttribute('aria-labelledby', 'h-colab');
  if (section.key === 'texto') {
    box.append(textField('c-intro', 'Texto de abertura', draft.intro, (v) => { draft.intro = v; }, { multiline: true }));
  } else if (section.key === 'tipos') {
    typesBody(box);
  } else if (section.key === 'campos') {
    box.append(
      el('p', 'muted', 'Escolha o que a pessoa preenche. O aceite do termo de privacidade aparece sempre.'),
      fieldSettings(draft.fields, FIELD_LABELS, () => { dirty = true; }),
    );
  } else {
    box.append(textField('c-pix', 'Chave Pix ou dados bancários', draft.pix, (v) => { draft.pix = v; },
      { multiline: true, help: 'Aparece quando a pessoa escolhe Doação em dinheiro. Deixe vazio para não mostrar.' }));
  }
  const page = el('div', 'ed ed-page');
  page.append(backLink(ROUTE, 'Página Colaborar'), heading(section.title), box, ...editActions(ROUTE, () => saveSection(box)));
  return page;
}

function draw(focusSel) {
  const main = mounted;
  if (!main?.isConnected || !draft) return;
  main.replaceChildren(section ? sectionPage() : overview());
  if (focusSel) document.querySelector(focusSel)?.focus();
}

function ownPart() {
  if (section.part === 'types') return draft.types.map((t) => ({ ...t, label: t.label.trim(), description: t.description.trim() }));
  if (section.part === 'fields') return draft.fields;
  return draft[section.part].trim();
}

function saveSection(box) {
  // The stored page with only this section replaced: other sections are neither saved nor allowed to block.
  const page = { ...structuredClone(getColaborarPage()), [section.part]: ownPart() };
  const { errors } = validateColaborarPage(page);
  document.getElementById('c-types-err')?.remove();
  let first = null;
  if (section.part === 'types') {
    for (const t of draft.types) {
      const input = document.getElementById(`t-${t.id}-label`);
      if (!input) continue;
      setErr(input, input.id, errors[t.id]);
      if (errors[t.id] && !first) first = input;
    }
  }
  // "At least one type shown" depends on both the types and the type field.
  const typesError = section.part === 'types' || section.part === 'fields' ? errors.types : '';
  if (typesError) {
    const err = el('p', 'err');
    err.id = 'c-types-err';
    err.setAttribute('role', 'alert');
    err.innerHTML = icon('err');
    err.append(document.createTextNode(typesError));
    box.querySelector('.type-list, .field-rows')?.after(err);
    if (!err.isConnected) box.append(err);
    first ??= box.querySelector('[role=switch]');
  }
  if (first || typesError) { first?.focus(); return; }
  busy = true;
  const saved = saveColaborarPage(page);
  busy = false;
  if (!saved) return; // storage full: the store said so and the draft keeps the input
  dirty = false;
  go(ROUTE);
  toast('Página Colaborar salva', { label: 'Ver no site', onClick: () => { location.hash = '#/colaborar'; } });
}

// Another tab or page changed the store: show it unless the admin is mid-edit.
onChange(() => {
  if (busy || dirty || !mounted?.isConnected || location.hash.split('?')[0] !== mountedHash) return;
  draft = structuredClone(getColaborarPage());
  draw();
});

addRoute(`${ROUTE}/:secao`, render, 'admin');
addRoute(ROUTE, render, 'admin');
