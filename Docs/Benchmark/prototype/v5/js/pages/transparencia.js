// Public Transparência page (Transparencia.razor, static SSR). Published editais grouped by year:
// the latest year open, older years in MudExpansionPanels; each item links the PDF for download.
import { addRoute } from '../router.js';
import { getEditais, onChange } from '../store.js';
import { formatBytes, formatDayMonth } from '../format.js';
import { icon } from '../ui.js';

let mounted = null;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/** Published editais only, grouped by year (descending), items by publishedOn (descending). */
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

const count = (n) => (n === 1 ? '1 edital' : `${n} editais`);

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

function render(main) {
  mounted = main;
  draw();
}

function draw() {
  const main = mounted;
  const groups = groupByYear(getEditais());
  const h1 = el('h1', 't-h1', 'Transparência');
  h1.tabIndex = -1;
  const intro = el('p', 'muted', 'Editais são os documentos públicos em que o PROAME anuncia parcerias, compras e seleções.');
  main.replaceChildren(h1, intro);

  if (!groups.length) {
    // <!-- Empty state: MudPaper Elevation=0 + MudText Typo.h3 + body -->
    const empty = el('div', 'empty');
    empty.innerHTML = '<div class="empty-art" aria-hidden="true"></div>';
    empty.append(el('p', 't-h3', 'Nenhum edital publicado ainda'),
      el('p', 'muted', 'Quando o PROAME publicar um edital, ele aparece aqui.'));
    main.append(empty);
    return;
  }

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
