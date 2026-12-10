// Public Transparência page (Transparencia.razor, static SSR). Published documents, filtered by category
// chips (MudChipSet) and grouped by year: latest year open, older years in MudExpansionPanels.
import { addRoute } from '../router.js';
import { getEditais, getCategories, onChange } from '../store.js';
import { formatBytes, formatDayMonth } from '../format.js';
import { icon } from '../ui.js';

let mounted = null;
/** Selected category id; null = "Todas". */
let filter = null;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/** Published documents only, grouped by year (descending), items by publishedOn (descending). */
export function groupByYear(list) {
  const groups = new Map();
  const pub = list.filter((e) => e.status === 'published' && e.publishedOn)
    .sort((a, b) => b.publishedOn.localeCompare(a.publishedOn));
  for (const e of pub) {
    const year = Number(e.publishedOn.slice(0, 4));
    if (!groups.has(year)) groups.set(year, []);
    groups.get(year).push(e);
  }
  return [...groups].sort((a, b) => b[0] - a[0]).map(([year, items]) => ({ year, items }));
}

const count = (n) => (n === 1 ? '1 documento' : `${n} documentos`);

function docItem(e) {
  // <!-- MudStack: MudIcon Icon=Description + MudText; MudButton Variant.Outlined StartIcon=Download Href=... -->
  const d = el('div', 'doc');
  const head = el('div', 'doc-head');
  head.innerHTML = icon('doc');
  const txt = el('div', 'doc-txt');
  txt.append(el('strong', '', e.title), el('span', 't-small muted', `Publicado em ${formatDayMonth(e.publishedOn)}`));
  head.append(txt);
  const size = formatBytes(e.size);
  const a = el('a', 'btn btn--outlined');
  a.href = 'assets/edital-exemplo.pdf';
  a.download = e.fileName;
  a.setAttribute('aria-label', `Baixar PDF de ${e.title}, ${size}`);
  a.innerHTML = `${icon('down')}Baixar PDF (${size})`;
  d.append(head, a);
  return d;
}

function itemList(items, id) {
  const box = el('div');
  if (id) box.id = id;
  for (const e of items) box.append(docItem(e));
  return box;
}

/** "Todas" plus the categories that have published documents. */
function chips(categories) {
  // <!-- MudChipSet T="string" SelectionMode="SingleSelection" CheckMark -->
  const box = el('div', 'filters');
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', 'Filtrar por categoria');
  for (const c of [{ id: null, name: 'Todas' }, ...categories]) {
    const b = el('button');
    b.type = 'button';
    b.innerHTML = icon('check');
    b.append(c.name);
    b.setAttribute('aria-pressed', String(filter === c.id));
    b.addEventListener('click', () => {
      filter = c.id;
      draw();
      mounted.querySelector('.filters [aria-pressed="true"]')?.focus();
    });
    box.append(b);
  }
  return box;
}

function render(main) {
  mounted = main;
  filter = null;
  draw();
}

function draw() {
  const main = mounted;
  const published = getEditais().filter((e) => e.status === 'published' && e.publishedOn);
  const categories = getCategories().filter((c) => published.some((e) => e.categoryId === c.id));
  if (!categories.some((c) => c.id === filter)) filter = null;
  const groups = groupByYear(filter ? published.filter((e) => e.categoryId === filter) : published);
  const h1 = el('h1', 't-h1', 'Transparência');
  h1.tabIndex = -1;
  const intro = el('p', 'muted', 'Documentos públicos do PROAME: editais, parcerias e prestação de contas.');
  main.replaceChildren(h1, intro);

  if (!groups.length) {
    // <!-- Empty state: MudPaper Elevation=0 + MudText Typo.h3 + body -->
    const empty = el('div', 'empty');
    empty.innerHTML = '<div class="empty-art" aria-hidden="true"></div>';
    empty.append(el('p', 't-h3', 'Nenhum documento publicado ainda'),
      el('p', 'muted', 'Quando o PROAME publicar um documento, ele aparece aqui.'));
    main.append(empty);
    return;
  }

  main.append(chips(categories));
  const [latest, ...older] = groups;
  // <!-- MudText Typo.h2 + MudText Typo.body2 (count) -->
  const year = el('div', 'year');
  year.append(el('h2', 't-h2', String(latest.year)), ' ', el('span', 't-small muted', count(latest.items.length)));
  main.append(year, itemList(latest.items));

  // <!-- MudExpansionPanels MultiExpansion: one MudExpansionPanel per older year -->
  for (const g of older) {
    const id = `ano-${g.year}`;
    const btn = el('button', 'acc');
    btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', id);
    btn.innerHTML = `<span>${g.year} (${count(g.items.length)})</span>${icon('more')}`;
    const panel = itemList(g.items, id);
    panel.hidden = true;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
    });
    main.append(btn, panel);
  }
}

function refresh() {
  if (!mounted || !document.contains(mounted)) return;
  draw();
  const a = document.activeElement;
  if (!a || a === document.body || !document.contains(a)) mounted.querySelector('h1').focus();
}

onChange(refresh);
window.addEventListener('storage', (e) => { if (!e.key || e.key.startsWith('proame-v5-')) refresh(); });

addRoute('#/transparencia', render, 'public');
