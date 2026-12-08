// Admin Inscrições list (Inscricoes.razor). Filters by project, status and name; MudTable → mobile cards.
// Projeto and situação live in the hash query (shareable, survive a reload); the search text stays in memory.
import { addRoute } from '../router.js';
import { getProjects, getSignups, onChange } from '../store.js';
import { STATUSES, statusInfo, signupName, filterSignups } from '../signups.js';
import { formatFullDate } from '../format.js';
import { icon } from '../ui.js';

const BASE = '#/admin/inscricoes';
let mounted = null;
let query = '';
let filters = { projectId: '', status: '' };
let refs = null;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

const plural = (n) => `${n} ${n === 1 ? 'inscrição' : 'inscrições'}`;

function readHash() {
  const qs = new URLSearchParams(location.hash.split('?')[1] ?? '');
  filters = { projectId: qs.get('projeto') ?? '', status: qs.get('situacao') ?? '' };
  if (!STATUSES.some((s) => s.id === filters.status)) filters.status = '';
}

/** The list hash with the current projeto/situação filters (detail page back link). */
export function listHash() {
  const qs = new URLSearchParams();
  if (filters.projectId) qs.set('projeto', filters.projectId);
  if (filters.status) qs.set('situacao', filters.status);
  const s = qs.toString();
  return s ? `${BASE}?${s}` : BASE;
}

function writeHash() {
  const hash = listHash();
  if (location.hash !== hash) history.replaceState(history.state, '', hash);
}

function render(main) {
  mounted = main;
  readHash();
  draw();
}

/** Full build: header, filter bar and results. Runs on route entry and on store changes. */
function draw() {
  const main = mounted;
  if (!main?.isConnected) return;
  const projects = getProjects();
  const all = getSignups();
  const withSignups = projects.filter((p) => all.some((s) => s.projectId === p.id));
  if (filters.projectId && !withSignups.some((p) => p.id === filters.projectId)) filters.projectId = '';
  writeHash();

  // <!-- MudStack Row Justify.SpaceBetween: MudText Typo.h1 + MudButton Variant.Outlined StartIcon=Download -->
  const top = el('div', 'main-top');
  const head = el('div');
  const h1 = el('h1', 't-h1', 'Inscrições');
  h1.tabIndex = -1;
  head.append(h1, el('p', 'muted', 'Pedidos de vaga enviados pelo site, do mais novo para o mais antigo.'));
  top.append(head);

  if (!all.length) {
    // <!-- Empty state: illustration + MudText + MudButton Href -->
    const empty = el('div', 'empty');
    const art = el('div', 'empty-art');
    art.setAttribute('aria-hidden', 'true');
    const link = el('a', 'btn btn--tonal', 'Ver projetos');
    link.href = '#/admin/projetos';
    empty.append(art, el('p', 't-h3', 'Nenhuma inscrição ainda'),
      el('p', 'muted', 'Quando alguém se inscrever, ela aparece aqui.'), link);
    refs = null;
    main.replaceChildren(top, empty);
    return;
  }

  const exp = el('button', 'btn btn--outlined');
  exp.type = 'button';
  exp.innerHTML = `${icon('doc')}Exportar planilha`;
  exp.addEventListener('click', () => onExport?.(current()));
  top.append(exp);

  // <!-- MudStack Row Wrap: MudSelect T="string" + MudTextField Adornment=Search -->
  const bar = el('div', 'filters-bar');
  const fp = el('div', 'field');
  const lp = el('label', '', 'Projeto');
  lp.htmlFor = 'f-projeto';
  const sel = el('select', 'input');
  sel.id = 'f-projeto';
  sel.append(new Option('Todos os projetos', ''));
  for (const p of withSignups) sel.append(new Option(p.title || 'Sem título', p.id));
  sel.value = filters.projectId;
  sel.addEventListener('change', () => { filters.projectId = sel.value; writeHash(); update(); });
  fp.append(lp, sel);

  const fs = el('div', 'field');
  const ls = el('label', '', 'Buscar por nome');
  ls.htmlFor = 'f-busca';
  const inp = el('input', 'input');
  inp.id = 'f-busca';
  inp.type = 'search';
  inp.autocomplete = 'off';
  inp.value = query;
  inp.addEventListener('input', () => { query = inp.value; update(); });
  fs.append(ls, inp);
  bar.append(fp, fs);

  // <!-- MudChipSet T="string" SelectionMode.SingleSelection: one MudChip per status, with count -->
  const chips = el('div', 'filters');
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-label', 'Filtrar por situação');
  for (const s of [{ id: '', label: 'Todas' }, ...STATUSES]) {
    const b = el('button');
    b.type = 'button';
    b.dataset.v = s.id;
    b.innerHTML = icon('check');
    b.append(`${s.label} `, el('span', 'n'));
    b.addEventListener('click', () => { filters.status = s.id; writeHash(); update(); });
    chips.append(b);
  }

  const count = el('p', 'muted');
  count.setAttribute('role', 'status');
  const results = el('div');
  refs = { chips, count, results, projects, inp, sel };
  main.replaceChildren(top, bar, chips, count, results);
  update();
}

const current = () => filterSignups(getSignups(), { ...filters, query }, getProjects());

/** Partial refresh: chips, live count and results. Keeps focus in the search field while typing. */
function update() {
  if (!refs || !mounted?.isConnected) return;
  const { chips, count, results, projects } = refs;
  const byId = new Map(projects.map((p) => [p.id, p]));
  const scope = filterSignups(getSignups(), { projectId: filters.projectId, query }, projects);
  for (const b of chips.children) {
    b.setAttribute('aria-pressed', String(b.dataset.v === filters.status));
    b.querySelector('.n').textContent = String(b.dataset.v ? scope.filter((x) => x.status === b.dataset.v).length : scope.length);
  }
  const list = current();
  count.textContent = plural(list.length);

  if (!list.length) {
    const empty = el('div', 'empty');
    const clear = el('button', 'btn btn--tonal', 'Limpar filtros');
    clear.type = 'button';
    clear.addEventListener('click', () => {
      filters = { projectId: '', status: '' };
      query = '';
      refs.inp.value = '';
      refs.sel.value = '';
      writeHash();
      update();
      refs.inp.focus();
    });
    empty.append(el('p', 't-h3', 'Nenhuma inscrição com estes filtros'),
      el('p', 'muted', 'Mude o projeto, a situação ou o nome buscado.'), clear);
    results.replaceChildren(empty);
    return;
  }
  results.replaceChildren(table(list, byId));
}

function cell(k, content) {
  const td = el('td');
  td.dataset.k = k;
  if (typeof content === 'string') td.textContent = content;
  else td.append(content);
  return td;
}

function table(list, byId) {
  // <!-- MudTable Items=signups Breakpoint.Sm (rows become cards on mobile) -->
  const tb = el('table', 'tbl');
  const thead = el('thead');
  const hr = el('tr');
  for (const h of ['Nome', 'Projeto', 'Enviada em', 'Situação']) hr.append(el('th', '', h));
  const ha = el('th');
  ha.append(el('span', 'vh', 'Ações'));
  hr.append(ha);
  thead.append(hr);
  const tbody = el('tbody');
  for (const s of list) tbody.append(row(s, byId.get(s.projectId)));
  tb.append(thead, tbody);
  return tb;
}

function row(s, p) {
  const tr = el('tr');
  const name = signupName(s, p);
  const st = statusInfo(s.status);
  // <!-- MudChip Color by status, Icon -->
  const chip = el('span', `chip ${st.cls}`);
  chip.innerHTML = icon(st.icon);
  chip.append(st.label);
  const acts = el('td');
  acts.dataset.k = 'Ações';
  const open = el('a', 'btn btn--tonal');
  open.href = `${BASE}/${encodeURIComponent(s.protocol)}`;
  open.innerHTML = icon('chev');
  open.append('Abrir');
  open.setAttribute('aria-label', `Abrir inscrição de ${name}`);
  acts.append(open);
  tr.append(cell('Nome', el('strong', '', name)), cell('Projeto', p?.title ?? s.projectId),
    cell('Enviada em', formatFullDate(s.createdOn)), cell('Situação', chip), acts);
  return tr;
}

/** Set by the export dialog (Task 4): receives the rows currently shown. */
let onExport = null;
export const setExportHandler = (fn) => { onExport = fn; };

onChange(() => draw());

addRoute(BASE, render, 'admin');
