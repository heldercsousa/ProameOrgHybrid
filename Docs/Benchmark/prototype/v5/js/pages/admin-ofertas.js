// Admin Ofertas list (Ofertas.razor). Filters by help type, status and name; MudTable → mobile cards.
// Tipo and situação live in the hash query (shareable, survive a reload); the search text stays in memory.
import { addRoute } from '../router.js';
import { getOffers, getColaborarPage, onChange } from '../store.js';
import { OFFER_STATUSES, offerStatusInfo, typeLabel, filterOffers } from '../offers.js';
import { formatFullDate } from '../format.js';
import { icon, adorned } from '../ui.js';

const BASE = '#/admin/ofertas';
let mounted = null;
let query = '';
let filters = { typeId: '', status: '' };
let refs = null;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

const plural = (n) => `${n} ${n === 1 ? 'oferta' : 'ofertas'}`;

function readHash() {
  const qs = new URLSearchParams(location.hash.split('?')[1] ?? '');
  filters = { typeId: qs.get('tipo') ?? '', status: qs.get('situacao') ?? '' };
  if (!OFFER_STATUSES.some((s) => s.id === filters.status)) filters.status = '';
}

/** The list hash with the current tipo/situação filters (detail page back link). */
export function offersListHash() {
  const qs = new URLSearchParams();
  if (filters.typeId) qs.set('tipo', filters.typeId);
  if (filters.status) qs.set('situacao', filters.status);
  const s = qs.toString();
  return s ? `${BASE}?${s}` : BASE;
}

function writeHash() {
  const hash = offersListHash();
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
  if (!main?.isConnected || !location.hash.startsWith(BASE) || /^#\/admin\/ofertas\/./.test(location.hash)) return;
  const types = getColaborarPage().types;
  const all = getOffers();
  if (filters.typeId && !types.some((t) => t.id === filters.typeId)) filters.typeId = '';
  writeHash();

  // <!-- MudStack Row Justify.SpaceBetween: MudText Typo.h1 + MudButton Variant.Outlined Href -->
  const top = el('div', 'main-top');
  const head = el('div');
  const h1 = el('h1', 't-h1', 'Ofertas de ajuda');
  h1.tabIndex = -1;
  head.append(h1, el('p', 'muted', 'Ofertas enviadas pelo formulário Como posso colaborar, da mais nova para a mais antiga.'));
  const edit = el('a', 'btn btn--outlined');
  edit.href = `${BASE}/pagina`;
  edit.innerHTML = icon('text');
  edit.append('Editar página Colaborar');
  top.append(head, edit);

  if (!all.length) {
    // <!-- Empty state: illustration + MudText + MudButton Href -->
    const empty = el('div', 'empty');
    const art = el('div', 'empty-art');
    art.setAttribute('aria-hidden', 'true');
    const link = el('a', 'btn btn--tonal', 'Ver a página no site');
    link.href = '#/colaborar';
    empty.append(art, el('p', 't-h3', 'Nenhuma oferta ainda'),
      el('p', 'muted', 'Quando alguém oferecer ajuda pelo site, a oferta aparece aqui.'), link);
    refs = null;
    main.replaceChildren(top, empty);
    return;
  }

  // <!-- MudStack Row Wrap: MudSelect T="string" + MudTextField Adornment=Search -->
  const bar = el('div', 'filters-bar');
  const ft = el('div', 'field');
  const lt = el('label', '', 'Tipo de ajuda');
  lt.htmlFor = 'f-tipo';
  const sel = el('select', 'input');
  sel.id = 'f-tipo';
  sel.append(new Option('Todos os tipos', ''));
  for (const t of types) sel.append(new Option(`${t.label || 'Sem nome'}${t.shown ? '' : ' (oculto)'}`, t.id));
  sel.value = filters.typeId;
  sel.addEventListener('change', () => { filters.typeId = sel.value; writeHash(); update(); });
  ft.append(lt, adorned('apps', sel));

  const fs = el('div', 'field');
  const ls = el('label', '', 'Buscar por nome');
  ls.htmlFor = 'f-busca';
  const inp = el('input', 'input');
  inp.id = 'f-busca';
  inp.type = 'search';
  inp.autocomplete = 'off';
  inp.value = query;
  inp.addEventListener('input', () => { query = inp.value; update(); });
  fs.append(ls, adorned('search', inp));
  bar.append(ft, fs);

  // <!-- MudChipSet T="string" SelectionMode.SingleSelection: one MudChip per status, with count -->
  const chips = el('div', 'filters');
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-label', 'Filtrar por situação');
  for (const s of [{ id: '', label: 'Todas' }, ...OFFER_STATUSES]) {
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
  refs = { chips, count, results, types, inp, sel };
  main.replaceChildren(top, bar, chips, count, results);
  update();
}

/** Partial refresh: chips, live count and results. Keeps focus in the search field while typing. */
function update() {
  if (!refs || !mounted?.isConnected) return;
  const { chips, count, results, types } = refs;
  const all = getOffers();
  const scope = filterOffers(all, { typeId: filters.typeId, query });
  for (const b of chips.children) {
    b.setAttribute('aria-pressed', String(b.dataset.v === filters.status));
    b.querySelector('.n').textContent = String(b.dataset.v ? scope.filter((x) => x.status === b.dataset.v).length : scope.length);
  }
  const list = filterOffers(all, { ...filters, query });
  count.textContent = plural(list.length);

  if (!list.length) {
    const empty = el('div', 'empty');
    const clear = el('button', 'btn btn--tonal', 'Limpar filtros');
    clear.type = 'button';
    clear.addEventListener('click', () => {
      filters = { typeId: '', status: '' };
      query = '';
      refs.inp.value = '';
      refs.sel.value = '';
      writeHash();
      update();
      refs.inp.focus();
    });
    empty.append(el('p', 't-h3', 'Nenhuma oferta com estes filtros'),
      el('p', 'muted', 'Mude o tipo, a situação ou o nome buscado.'), clear);
    results.replaceChildren(empty);
    return;
  }
  results.replaceChildren(table(list, types));
}

function cell(k, content) {
  const td = el('td');
  td.dataset.k = k;
  if (typeof content === 'string') td.textContent = content;
  else td.append(content);
  return td;
}

function table(list, types) {
  // <!-- MudTable Items=offers Breakpoint.Sm (rows become cards on mobile) -->
  const tb = el('table', 'tbl');
  const thead = el('thead');
  const hr = el('tr');
  for (const h of ['Nome', 'Tipo', 'Enviada em', 'Situação']) hr.append(el('th', '', h));
  const ha = el('th');
  ha.append(el('span', 'vh', 'Ações'));
  hr.append(ha);
  thead.append(hr);
  const tbody = el('tbody');
  for (const o of list) tbody.append(row(o, types));
  tb.append(thead, tbody);
  return tb;
}

function row(o, types) {
  const tr = el('tr');
  const st = offerStatusInfo(o.status);
  // <!-- MudChip Color by status, Icon -->
  const chip = el('span', `chip ${st.cls}`);
  chip.innerHTML = icon(st.icon);
  chip.append(st.label);
  const acts = el('td');
  acts.dataset.k = 'Ações';
  const open = el('a', 'btn btn--tonal');
  open.href = `${BASE}/${encodeURIComponent(o.id)}`;
  open.innerHTML = icon('chev');
  open.append('Abrir');
  const name = o.name || 'Sem nome';
  open.setAttribute('aria-label', `Abrir oferta de ${name}`);
  acts.append(open);
  const type = el('span', '', typeLabel(o, types));
  if (o.other) type.append(el('span', 'meta muted', ` · ${o.other}`));
  tr.append(cell('Nome', el('strong', '', name)), cell('Tipo', type),
    cell('Enviada em', formatFullDate(o.createdOn)), cell('Situação', chip), acts);
  return tr;
}

onChange(() => draw());

addRoute(BASE, render, 'admin');
