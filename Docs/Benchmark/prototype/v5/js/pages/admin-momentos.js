// Admin Momentos list (Momentos.razor). Same pattern as the projects list.
import { addRoute } from '../router.js';
import { getMoments, getProjects, onChange, today } from '../store.js';
import { sortMoments, momentWhen, whenLabel, momentHiddenReason } from '../moments.js';
import { formatFullDate } from '../format.js';
import { icon } from '../ui.js';

let mounted = null;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function addLink() {
  const a = el('a', 'btn btn--filled');
  a.href = '#/admin/momentos/novo';
  a.innerHTML = `${icon('add')}Novo momento`;
  return a;
}

function cell(k, content) {
  const td = el('td');
  td.dataset.k = k;
  if (typeof content === 'string') td.textContent = content;
  else td.append(content);
  return td;
}

function row(m) {
  const tr = el('tr');
  // <!-- MudChip Color by published; a published moment the site cannot show says why -->
  const hidden = m.published ? momentHiddenReason(m, getProjects()) : null;
  const chip = el('span', `chip ${m.published && !hidden ? 'chip--ok' : 'chip--closed'}`,
    !m.published ? 'Rascunho' : hidden === 'no-project' ? 'Fora do site: sem projeto' : hidden ? 'Fora do site: projeto oculto' : 'No site');
  const edit = el('a', 'btn btn--tonal', 'Editar');
  edit.href = `#/admin/momentos/${encodeURIComponent(m.id)}`;
  edit.append(el('span', 'vh', ` ${m.title}`));
  tr.append(cell('Momento', el('strong', '', m.title || 'Sem título')), cell('Data', formatFullDate(m.date)),
    cell('Quando', whenLabel(momentWhen(m.date, today()))), cell('Situação', chip), cell('Ações', edit));
  return tr;
}

function table(list) {
  // <!-- MudTable Items=moments Breakpoint.Sm (rows become cards on mobile) -->
  const tb = el('table', 'tbl');
  const thead = el('thead');
  const hr = el('tr');
  for (const h of ['Momento', 'Data', 'Quando', 'Situação']) hr.append(el('th', '', h));
  const ha = el('th');
  ha.append(el('span', 'vh', 'Ações'));
  hr.append(ha);
  thead.append(hr);
  const tbody = el('tbody');
  tbody.append(...list.map(row));
  tb.append(thead, tbody);
  return tb;
}

function draw() {
  const main = mounted;
  if (!main?.isConnected) return;
  const list = sortMoments(getMoments(), today());
  const top = el('div', 'main-top');
  const head = el('div');
  const h1 = el('h1', 't-h1', 'Momentos');
  h1.tabIndex = -1;
  head.append(h1, el('p', 'muted', 'Fotos e notícias das atividades, na seção Momentos de O que temos.'));
  top.append(head, list.length ? addLink() : '');
  if (!list.length) {
    const empty = el('div', 'empty');
    const art = el('div', 'empty-art');
    art.setAttribute('aria-hidden', 'true');
    empty.append(art, el('p', 't-h3', 'Nenhum momento ainda'),
      el('p', 'muted', 'Conte o que aconteceu ou o que vai acontecer.'), addLink());
    main.replaceChildren(top, empty);
    return;
  }
  main.replaceChildren(top, table(list));
}

onChange(draw);

addRoute('#/admin/momentos', (main) => { mounted = main; draw(); }, 'admin');
