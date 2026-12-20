// Admin Contato: message list (Mensagens.razor), message detail (Mensagem.razor) and the page editor
// (ContatoPagina.razor). Personal data: admin only. Rules live in contact.js; pages only render and bind.
import { addRoute } from '../router.js';
import { getMessages, updateMessage, deleteMessage, getContactPage, saveContactPage, onChange } from '../store.js';
import { MESSAGE_STATUSES, messageStatusInfo, filterMessages } from '../contact.js';
import { telHref, bindMask, PHONE_HINT } from '../masks.js';
import { formatFullDate } from '../format.js';
import { icon, adorned, toast, confirmDialog } from '../ui.js';
import { fieldSettings } from './field-settings.js';
import { editActions, guardLeave } from './section-list.js';

const BASE = '#/admin/contato';
const EDITOR = `${BASE}/pagina`;
const nameOf = (m) => m.name || 'Sem nome';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function panel(title, id) {
  const box = el('section', 'panel');
  const h = el('h2', 't-h3', title);
  h.id = id;
  box.setAttribute('aria-labelledby', id);
  box.append(h);
  return box;
}

function back(href, label) {
  const a = el('a', 'back-link');
  a.href = href;
  a.innerHTML = icon('back');
  a.append(label);
  return a;
}

function title(text) {
  const h1 = el('h1', 't-h1', text);
  h1.tabIndex = -1;
  return h1;
}

function statusChip(status) {
  const st = messageStatusInfo(status);
  // <!-- MudChip Color by status, Icon -->
  const chip = el('span', `chip ${st.cls}`);
  chip.innerHTML = icon(st.icon);
  chip.append(st.label);
  return chip;
}

/* ---------- list ---------- */

let list = null; // { main, status, query, chips, count, results }

function renderList(main) {
  list = { main, status: list?.status ?? '', query: list?.query ?? '' };
  drawList();
}

function drawList() {
  const { main } = list;
  // <!-- MudStack Row Justify.SpaceBetween: MudText Typo.h1 + MudButton Variant.Outlined Href -->
  const top = el('div', 'main-top');
  const head = el('div');
  head.append(title('Contato'), el('p', 'muted', 'Mensagens enviadas pela página Contato, da mais nova para a mais antiga.'));
  const edit = el('a', 'btn btn--outlined');
  edit.href = EDITOR;
  edit.innerHTML = icon('text');
  edit.append('Editar página Contato');
  top.append(head, edit);

  if (!getMessages().length) {
    const empty = el('div', 'empty');
    const art = el('div', 'empty-art');
    art.setAttribute('aria-hidden', 'true');
    const link = el('a', 'btn btn--tonal', 'Ver a página no site');
    link.href = '#/contato';
    empty.append(art, el('p', 't-h3', 'Nenhuma mensagem ainda'),
      el('p', 'muted', 'Quando alguém escrever pelo site, a mensagem aparece aqui.'), link);
    list.results = null;
    main.replaceChildren(top, empty);
    return;
  }

  // <!-- MudTextField Adornment=Search -->
  const bar = el('div', 'filters-bar');
  const field = el('div', 'field');
  const lb = el('label', '', 'Buscar por nome');
  lb.htmlFor = 'm-busca';
  const inp = el('input', 'input');
  inp.id = 'm-busca';
  inp.type = 'search';
  inp.autocomplete = 'off';
  inp.value = list.query;
  inp.addEventListener('input', () => { list.query = inp.value; updateList(); });
  field.append(lb, adorned('search', inp));
  bar.append(field);

  // <!-- MudChipSet T="string" SelectionMode.SingleSelection: one MudChip per status, with count -->
  const chips = el('div', 'filters');
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-label', 'Filtrar por situação');
  for (const s of [{ id: '', label: 'Todas' }, ...MESSAGE_STATUSES]) {
    const b = el('button');
    b.type = 'button';
    b.dataset.v = s.id;
    b.innerHTML = icon('check');
    b.append(`${s.label} `, el('span', 'n'));
    b.addEventListener('click', () => { list.status = s.id; updateList(); });
    chips.append(b);
  }

  const count = el('p', 'muted');
  count.setAttribute('role', 'status');
  Object.assign(list, { chips, count, results: el('div') });
  main.replaceChildren(top, bar, chips, count, list.results);
  updateList();
}

/** Partial refresh: keeps focus in the search field while typing. */
function updateList() {
  const { chips, count, results, status, query } = list;
  const scope = filterMessages(getMessages(), { query });
  for (const b of chips.children) {
    b.setAttribute('aria-pressed', String(b.dataset.v === status));
    b.querySelector('.n').textContent = String(b.dataset.v ? scope.filter((x) => x.status === b.dataset.v).length : scope.length);
  }
  const shown = filterMessages(getMessages(), { status, query });
  count.textContent = `${shown.length} ${shown.length === 1 ? 'mensagem' : 'mensagens'}`;
  if (!shown.length) {
    const empty = el('div', 'empty');
    empty.append(el('p', 't-h3', 'Nenhuma mensagem com estes filtros'), el('p', 'muted', 'Mude a situação ou o nome buscado.'));
    results.replaceChildren(empty);
    return;
  }
  results.replaceChildren(table(shown));
}

function table(messages) {
  // <!-- MudTable Items=messages Breakpoint.Sm (rows become cards on mobile) -->
  const tb = el('table', 'tbl');
  const hr = el('tr');
  for (const h of ['Nome', 'Mensagem', 'Enviada em', 'Situação']) hr.append(el('th', '', h));
  const ha = el('th');
  ha.append(el('span', 'vh', 'Ações'));
  hr.append(ha);
  const thead = el('thead');
  thead.append(hr);
  const tbody = el('tbody');
  for (const m of messages) {
    const cell = (k, content) => {
      const td = el('td');
      td.dataset.k = k;
      td.append(content);
      return td;
    };
    const open = el('a', 'btn btn--tonal');
    open.href = `${BASE}/${encodeURIComponent(m.id)}`;
    open.innerHTML = icon('chev');
    open.append('Abrir');
    open.setAttribute('aria-label', `Abrir mensagem de ${nameOf(m)}`);
    const text = m.message.length > 60 ? `${m.message.slice(0, 60)}…` : m.message;
    const tr = el('tr');
    tr.append(cell('Nome', el('strong', '', nameOf(m))), cell('Mensagem', text || 'Sem mensagem'),
      cell('Enviada em', formatFullDate(m.createdOn)), cell('Situação', statusChip(m.status)), cell('Ações', open));
    tbody.append(tr);
  }
  tb.append(thead, tbody);
  return tb;
}

/* ---------- detail ---------- */

let detail = null; // { main, id }

function renderDetail(main, params) {
  detail = { main, id: params.id };
  drawDetail();
}

function pair(label, text, href) {
  const d = el('div');
  const dd = el('dd');
  if (!text) dd.append(el('span', 'muted', 'Não informado'));
  else {
    const a = el('a', '', text);
    a.href = href;
    dd.append(a);
  }
  d.append(el('dt', '', label), dd);
  return d;
}

function drawDetail() {
  const { main, id } = detail;
  const m = getMessages().find((x) => x.id === id);
  const toList = back(BASE, 'Todas as mensagens');
  if (!m) {
    const empty = el('div', 'empty');
    const h1 = el('h1', 't-h3', 'Mensagem não encontrada');
    h1.tabIndex = -1;
    empty.append(h1, el('p', 'muted', 'Ela pode ter sido apagada, ou o endereço está incompleto.'));
    main.replaceChildren(toList, empty);
    return;
  }

  const meta = el('p', 'meta muted', `${m.id} · Enviada em ${formatFullDate(m.createdOn)}`);
  const grid = el('div', 'detail-grid');
  const left = el('div', 'stack');
  const text = panel('Mensagem', 'h-msg');
  text.append(m.message ? el('p', 'offer-note', m.message) : el('p', 'offer-note muted', 'Sem mensagem'));
  const contact = panel('Contato', 'h-cont');
  const dl = el('dl', 'answers');
  dl.append(pair('Telefone', m.phone, telHref(m.phone)), pair('E-mail', m.email, `mailto:${m.email}`));
  contact.append(dl);
  left.append(text, contact);

  const side = el('div', 'stack');
  const answered = m.status === 'respondida';
  const stBox = panel('Situação', 'h-sit');
  // <!-- MudChip + MudButton Variant.Tonal -->
  const toggle = el('button', 'btn btn--tonal', answered ? 'Marcar como nova' : 'Marcar como respondida');
  toggle.type = 'button';
  toggle.addEventListener('click', () => {
    updateMessage(id, { status: answered ? 'nova' : 'respondida' }); // onChange redraws
    toast(`Situação: ${messageStatusInfo(answered ? 'nova' : 'respondida').label}`);
    detail.main.querySelector('#h-sit ~ button')?.focus();
  });
  stBox.append(statusChip(m.status), toggle);

  const consent = panel('Consentimento', 'h-cons');
  consent.append(el('p', 'consent', m.consentVersion
    ? `Termo de privacidade aceito em ${formatFullDate(m.createdOn)}`
    : 'Sem registro de consentimento'));

  // <!-- MudButton Variant.Text Color.Error StartIcon=Delete → MudMessageBox -->
  const del = el('button', 'btn btn--text btn--err');
  del.type = 'button';
  del.innerHTML = icon('trash');
  del.append('Apagar mensagem');
  del.addEventListener('click', async () => {
    const yes = await confirmDialog({
      title: `Apagar a mensagem de ${nameOf(m)}?`,
      body: 'O texto e os dados de contato desta pessoa são apagados de vez.',
      confirmLabel: 'Apagar',
      danger: true,
    });
    if (!yes) return;
    location.hash = BASE;
    deleteMessage(id);
    toast('Mensagem apagada');
  });

  side.append(stBox, consent, del);
  grid.append(left, side);
  main.replaceChildren(toList, title(nameOf(m)), meta, grid);
}

/* ---------- page editor ---------- */

const DATA = [['address', 'Endereço', 'place', 'Ex.: Rua, número, bairro, cidade'], ['phone', 'Telefone', 'phone', ''] /* masked: no placeholder (catalog field-helper) */, ['email', 'E-mail', 'mail', 'Ex.: nome@exemplo.org'], ['instagram', 'Instagram', 'instagram', 'Ex.: @seuperfil'], ['youtube', 'YouTube', 'youtube', 'Ex.: @seucanal']];
const LABELS = [['name', 'Nome'], ['email', 'E-mail'], ['phone', 'Telefone'], ['message', 'Mensagem']];
let editor = null; // { main, draft, dirty }

function renderEditor(main) {
  editor = { main, draft: structuredClone(getContactPage()), dirty: false };
  guardLeave(() => editor.dirty, 'As alterações desta página ainda não foram salvas.');
  drawEditor();
}

function textField(key, label, { multiline = false, help = '', ico = '', placeholder = '' } = {}) {
  // <!-- MudTextField Label Variant.Outlined (Lines=3 when multiline) HelperText -->
  const f = el('div', 'field');
  // With an icon the platform is the label: the text stays for screen readers only.
  const lb = el('label', ico ? 'vh' : '', label);
  lb.htmlFor = `k-${key}`;
  const input = el(multiline ? 'textarea' : 'input', 'input');
  input.id = `k-${key}`;
  if (placeholder) input.placeholder = placeholder;
  if (multiline) input.rows = 3; else input.type = 'text';
  input.value = editor.draft[key] ?? '';
  if (key === 'phone') bindMask(input, 'phone'); // before the listener below, which reads the masked value
  input.addEventListener('input', () => { editor.draft[key] = input.value; editor.dirty = true; });
  f.append(lb, ico ? adorned(ico, input) : input);
  if (help) {
    const h = el('span', 'help', help);
    h.id = `k-${key}-help`;
    input.setAttribute('aria-describedby', h.id);
    f.append(h);
  }
  return f;
}

function drawEditor() {
  const { main, draft } = editor;
  const intro = panel('Texto de abertura', 'h-intro');
  intro.append(textField('intro', 'Texto de abertura', { multiline: true }));
  const data = panel('Dados de contato', 'h-dados');
  data.append(el('p', 'muted', 'Campo vazio não aparece no site.'));
  for (const [key, label, ico, placeholder] of DATA) {
    const help = key === 'phone' ? PHONE_HINT
      : key === 'instagram' || key === 'youtube' ? 'Escreva o @ do perfil ou o endereço começando com https://' : '';
    data.append(textField(key, label, { help, ico, placeholder }));
  }
  const fields = panel('Campos do formulário', 'h-campos');
  fields.append(el('p', 'muted', 'O aceite do termo de privacidade aparece sempre e é obrigatório.'),
    fieldSettings(draft.fields, LABELS, () => { editor.dirty = true; }));

  const page = el('div', 'ed ed-page');
  page.append(back(BASE, 'Contato'), title('Página Contato'), el('p', 'muted', 'O que aparece na página Contato do site.'),
    intro, data, fields, ...editActions(BASE, saveEditor));
  main.replaceChildren(page);
}

function saveEditor() {
  const page = structuredClone(editor.draft);
  for (const [key] of [...DATA, ['intro']]) page[key] = String(page[key] ?? '').trim();
  editor.dirty = false;
  if (!saveContactPage(page)) { editor.dirty = true; return; }
  editor.draft = page;
  drawEditor();
  toast('Página Contato salva', { label: 'Ver no site', onClick: () => { location.hash = '#/contato'; } });
}

onChange(() => {
  const path = location.hash.split('?')[0];
  if (path === BASE && list?.main.isConnected) drawList();
  else if (path === EDITOR) {
    if (!editor?.main.isConnected || editor.dirty) return;
    editor.draft = structuredClone(getContactPage());
    drawEditor();
  } else if (path.startsWith(`${BASE}/`) && detail?.main.isConnected) drawDetail();
});

addRoute(BASE, renderList, 'admin');
addRoute(EDITOR, renderEditor, 'admin'); // before ":id"
addRoute(`${BASE}/:id`, renderDetail, 'admin');
