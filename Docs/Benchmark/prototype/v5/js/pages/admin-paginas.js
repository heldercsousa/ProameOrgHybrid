// Admin Páginas list (Paginas.razor). MudTable → mobile cards; each row opens the page editor.
import { addRoute } from '../router.js';
import { getPages, onChange } from '../store.js';
import { PAGE_ROUTES } from '../page-rules.js';
import { icon } from '../ui.js';

let mounted = null;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function cell(k, content) {
  const td = el('td');
  td.dataset.k = k;
  if (typeof content === 'string') td.textContent = content;
  else td.append(content);
  return td;
}

function render(main) {
  mounted = main;
  draw();
}

function draw() {
  const main = mounted;
  if (!main?.isConnected || location.hash.split('?')[0] !== '#/admin/paginas') return;
  // <!-- MudText Typo.h1 + MudText Typo.body1 -->
  const top = el('div', 'main-top');
  const head = el('div');
  const h1 = el('h1', 't-h1', 'Páginas');
  h1.tabIndex = -1;
  head.append(h1, el('p', 'muted', 'As páginas fixas do site. Cada uma é montada com blocos.'));
  top.append(head);

  // <!-- MudTable Items=pages Breakpoint.Sm -->
  const tb = el('table', 'tbl');
  const hr = el('tr');
  for (const h of ['Página', 'Conteúdo']) hr.append(el('th', '', h));
  const ha = el('th');
  ha.append(el('span', 'vh', 'Ações'));
  hr.append(ha);
  const thead = el('thead');
  thead.append(hr);
  const tbody = el('tbody');
  for (const p of getPages()) {
    const tr = el('tr');
    const n = p.blocks.length;
    const acts = el('td');
    acts.dataset.k = 'Ações';
    // <!-- MudButton Variant.Tonal Href StartIcon=Edit + MudButton Variant.Text Href -->
    const edit = el('a', 'btn btn--tonal');
    edit.href = `#/admin/paginas/${encodeURIComponent(p.id)}`;
    edit.innerHTML = `${icon('edit')}Editar`;
    edit.setAttribute('aria-label', `Editar ${p.title}`);
    const ver = el('a', 'btn btn--text');
    ver.href = PAGE_ROUTES[p.id];
    ver.innerHTML = `${icon('eye')}Ver no site`;
    ver.setAttribute('aria-label', `Ver ${p.title} no site`);
    acts.append(edit, ver);
    tr.append(cell('Página', el('strong', '', p.title)), cell('Conteúdo', n ? `${n} ${n === 1 ? 'bloco' : 'blocos'}` : 'Sem blocos'), acts);
    tbody.append(tr);
  }
  tb.append(thead, tbody);
  main.replaceChildren(top, tb);
}

onChange(() => draw());

addRoute('#/admin/paginas', render, 'admin');
