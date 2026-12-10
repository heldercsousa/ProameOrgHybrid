// Admin Projetos list (Projetos.razor). MudTable → mobile cards; each row links to the project editor.
import { addRoute } from '../router.js';
import { getProjects, signupCount, onChange, today } from '../store.js';
import { projectState, adminChip } from '../projects.js';
import { formatFullDate } from '../format.js';
import { icon } from '../ui.js';

let mounted = null;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

const ORDER = { draft: 0, open: 1, full: 2, continuous: 3, noform: 3, closed: 4, past: 5 };

function render(main) {
  mounted = main;
  draw();
}

function draw() {
  const main = mounted;
  if (!main?.isConnected) return;
  const t = today();
  const list = getProjects().map((p) => {
    const count = signupCount(p.id);
    return { p, count, state: projectState(p, t, count) };
  }).sort((a, b) => (ORDER[a.state] - ORDER[b.state]) || (b.p.updatedOn || '').localeCompare(a.p.updatedOn || ''));

  // <!-- MudStack Row Justify.SpaceBetween: MudText Typo.h1 + MudButton Href Variant.Filled StartIcon=Add -->
  const top = el('div', 'main-top');
  const head = el('div');
  const h1 = el('h1', 't-h1', 'Projetos');
  h1.tabIndex = -1;
  head.append(h1, el('p', 'muted', 'Cursos, esportes e oficinas que aparecem em O que temos.'));
  top.append(head, list.length ? addLink() : '');

  if (!list.length) {
    // <!-- Empty state: illustration + MudText + MudButton -->
    const empty = el('div', 'empty');
    const art = el('div', 'empty-art');
    art.setAttribute('aria-hidden', 'true');
    empty.append(art, el('p', 't-h3', 'Nenhum projeto ainda'),
      el('p', 'muted', 'Crie um projeto. Ele fica como rascunho até você publicar.'), addLink());
    main.replaceChildren(top, empty);
    return;
  }
  main.replaceChildren(top, table(list));
}

function addLink() {
  const a = el('a', 'btn btn--filled');
  a.href = '#/admin/projetos/novo';
  a.innerHTML = `${icon('add')}Novo projeto`;
  return a;
}

function cell(k, content) {
  const td = el('td');
  td.dataset.k = k;
  if (typeof content === 'string') td.textContent = content;
  else td.append(content);
  return td;
}

function table(list) {
  // <!-- MudTable Items=projects Breakpoint.Sm (rows become cards on mobile) -->
  const tb = el('table', 'tbl');
  const thead = el('thead');
  const hr = el('tr');
  for (const h of ['Projeto', 'Tipo', 'Situação', 'Inscrições']) hr.append(el('th', '', h));
  const ha = el('th');
  ha.append(el('span', 'vh', 'Ações'));
  hr.append(ha);
  thead.append(hr);
  const tbody = el('tbody');
  for (const item of list) tbody.append(row(item));
  tb.append(thead, tbody);
  return tb;
}

function row({ p, count, state }) {
  const tr = el('tr');
  const name = el('span');
  name.append(el('strong', '', p.title || 'Sem título'), document.createElement('br'),
    el('span', 'muted', p.updatedOn ? `Alterado em ${formatFullDate(p.updatedOn)}` : ''));
  // <!-- MudChip Color by state -->
  const c = adminChip(state);
  const chip = el('span', `chip ${c.cls}`, c.label);
  const signups = p.signup?.open || count
    ? (count ? `${count} ${count === 1 ? 'inscrição' : 'inscrições'}` : 'Nenhuma inscrição')
    : 'Sem inscrição';

  const acts = el('td');
  acts.dataset.k = 'Ações';
  const edit = el('a', 'btn btn--tonal');
  edit.href = `#/admin/projetos/${encodeURIComponent(p.id)}`;
  edit.innerHTML = `${icon('edit')}Editar`;
  edit.setAttribute('aria-label', `Editar ${p.title || 'projeto'}`);
  acts.append(edit);

  tr.append(cell('Projeto', name), cell('Tipo', p.type || '—'), cell('Situação', chip), cell('Inscrições', signups), acts);
  return tr;
}

onChange(() => draw());

addRoute('#/admin/projetos', render, 'admin');
