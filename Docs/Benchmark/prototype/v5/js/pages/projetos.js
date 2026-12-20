// Public Projetos list (Projetos.razor) and project page (Projeto.razor), static SSR.
// The list shows published, not-ended projects as cards with a type filter, then Momentos, then "Já realizados".
// The project page shows cover, facts, vacancy meter, gallery and the sign-up call to action.
import { addRoute } from '../router.js';
import { getMoments, getProjects, onChange, signupCount, today } from '../store.js';
import { projectState, publicChip, remainingVacancies } from '../projects.js';
import { formatFullDate } from '../format.js';
import { icon } from '../ui.js';
import { publicMoments, sortMoments } from '../moments.js';
import { momentCard, momentList } from './moment-card.js';
import { itemCard } from './item-card.js';

let mounted = null;
let currentId = null; // null = list page
let filter = 'Todos';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/** Signups switched off on a live project: no chip and no notice (nothing to sign up for). */
const signupsOff = (p) => !(p.signup?.open);

function chipFor(p, state) {
  if (state === 'past' || state === 'draft' || (state === 'closed' && signupsOff(p))) return null;
  // <!-- MudChip T="string" Size.Small Color per state -->
  const c = publicChip(state);
  const chip = el('span', `chip ${c.cls}`);
  if (state === 'open') chip.innerHTML = icon('check-c');
  chip.append(c.label);
  return chip;
}

function cover(p, cls) {
  const ph = p.photos?.[0];
  if (!ph) return null;
  const img = el('img', cls);
  img.src = ph.src;
  img.alt = ph.alt;
  img.loading = 'lazy';
  return img;
}

function card(p, state, count) {
  const li = el('li');
  li.dataset.type = p.type;
  const vac = p.signup?.vacancies;
  li.append(itemCard({
    title: p.title,
    href: `#/projetos/${p.id}`,
    media: p.photos?.[0] ?? null,
    chip: chipFor(p, state),
    meta: [p.when],
    extra: state === 'open' && vac ? [el('span', 'item-card-vagas', `${remainingVacancies(p, count)} de ${vac} vagas livres`)] : [],
  }, { lvl: 2 }));
  return li;
}

/** Up to 3 published moments, and the link under the intro that jumps to them. Null when there is none. */
function momentsPreview() {
  const list = sortMoments(publicMoments(getMoments(), getProjects()), today()).slice(0, 3);
  if (!list.length) return null;
  // <!-- MudText Typo.h2 + MudGrid of MomentCard + MudLink -->
  const section = el('section', 'list-moments');
  const h2 = el('h2', 't-h2', 'Momentos');
  h2.id = 'momentos-h';
  h2.tabIndex = -1;
  section.setAttribute('aria-labelledby', h2.id);
  const all = el('a', 'jump', 'Ver todos os momentos');
  all.href = '#/momentos';
  all.insertAdjacentHTML('beforeend', '<span aria-hidden="true">→</span>');
  section.append(h2, momentList(list, getProjects(), { lvl: 3 }), all);

  const jump = el('a', 'jump jump--in', 'Ver momentos');
  jump.href = '#/projetos'; // the hash routes pages, so the scroll is done here
  jump.insertAdjacentHTML('beforeend', '<span aria-hidden="true">↓</span>');
  jump.addEventListener('click', (e) => {
    e.preventDefault();
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    h2.focus({ preventScroll: true });
    h2.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  });
  return { section, jump };
}

function drawList(main) {
  const now = today();
  const items = getProjects().filter((p) => p.status === 'published')
    .map((p) => { const n = signupCount(p.id); return { p, n, state: projectState(p, now, n) }; });
  const live = items.filter((i) => i.state !== 'past');
  const past = items.filter((i) => i.state === 'past');

  const h1 = el('h1', 't-h1', 'O que temos');
  h1.tabIndex = -1;
  const intro = el('p', 'muted', 'Cursos, esportes e oficinas gratuitos do PROAME. Escolha um projeto para ver os detalhes e se inscrever.');
  const moments = momentsPreview();
  main.replaceChildren(h1, intro);
  if (moments) main.append(moments.jump);

  if (!live.length) {
    const empty = el('div', 'empty');
    empty.innerHTML = '<div class="empty-art" aria-hidden="true"></div>';
    empty.append(el('p', 't-h3', 'Nenhum projeto com inscrições no momento'),
      el('p', 'muted', 'Quando o PROAME abrir um novo projeto, ele aparece aqui.'));
    main.append(empty);
  } else {
    const types = [...new Set(live.map((i) => i.p.type).filter(Boolean))];
    if (!types.includes(filter)) filter = 'Todos';
    // <!-- MudChipSet T="string" SelectionMode.SingleSelection: one MudChip per type -->
    const bar = el('div', 'filters');
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Filtrar por tipo');
    const list = el('ul', 'item-cards');
    const apply = () => {
      for (const b of bar.children) b.setAttribute('aria-pressed', String(b.dataset.v === filter));
      for (const c of list.children) c.hidden = filter !== 'Todos' && c.dataset.type !== filter;
    };
    for (const t of ['Todos', ...types]) {
      const b = el('button', '');
      b.type = 'button';
      b.dataset.v = t;
      b.innerHTML = icon('check');
      b.append(t);
      b.addEventListener('click', () => { filter = t; apply(); });
      bar.append(b);
    }
    for (const i of live) list.append(card(i.p, i.state, i.n));
    main.append(bar, list);
    apply();
  }

  if (moments) main.append(moments.section);

  if (past.length) {
    // <!-- MudText Typo.h2 + MudList: one MudListItem Href per past project -->
    const sec = el('section', 'past');
    sec.id = 'ja-realizados';
    sec.append(el('h2', 't-h2', 'Já realizados'));
    const ul = el('ul', 'rows');
    for (const { p } of past) {
      const li = el('li');
      const a = el('a', 'row-link');
      a.href = `#/projetos/${p.id}`;
      const img = cover(p, 'thumb');
      if (img) a.append(img);
      const txt = el('span', 'txt');
      txt.append(el('span', 'ttl', p.title));
      if (p.endDate) txt.append(el('span', 't-small muted', `Encerrado em ${formatFullDate(p.endDate)}`));
      a.append(txt);
      a.insertAdjacentHTML('beforeend', icon('chev').replace('class="ico"', 'class="ico ico-end"'));
      li.append(a);
      ul.append(li);
    }
    sec.append(ul);
    main.append(sec);
  }
}

function notFound(main) {
  // <!-- Empty state: MudText Typo.h1 + body + MudButton Href="/projetos" -->
  const box = el('div', 'empty');
  box.innerHTML = '<div class="empty-art" aria-hidden="true"></div>';
  const h1 = el('h1', 't-h2', 'Projeto não encontrado');
  h1.tabIndex = -1;
  const a = el('a', 'btn btn--outlined', 'Ver todos os projetos');
  a.href = '#/projetos';
  box.append(h1, el('p', 'muted', 'Este projeto não existe ou ainda não foi publicado.'), a);
  main.replaceChildren(box);
}

function fact(ico, k, v) {
  // <!-- MudStack Row: MudIcon + MudText (label, value) -->
  const li = el('li');
  li.innerHTML = icon(ico);
  const t = el('div');
  t.append(el('span', 'k', k), el('span', 'v', v));
  li.append(t);
  return li;
}

function drawProject(main, id) {
  const p = getProjects().find((x) => x.id === id && x.status === 'published');
  if (!p) { notFound(main); return; }
  const n = signupCount(p.id);
  const state = projectState(p, today(), n);
  const s = p.signup ?? {};

  const back = el('a', 'back-link');
  back.href = '#/projetos';
  back.innerHTML = icon('back');
  back.append('Todos os projetos');

  const art = el('article', 'proj');
  const img = cover(p, 'proj-cover');
  img.loading = 'eager';
  const head = el('div', 'proj-head');
  const chip = chipFor(p, state);
  if (chip) head.append(chip);
  const h1 = el('h1', 't-h1', p.title);
  h1.tabIndex = -1;
  head.append(h1);
  if (p.description) head.append(el('p', 'proj-desc', p.description));

  const side = el('div', 'proj-side');
  const facts = el('ul', 'facts');
  if (p.when) facts.append(fact('clock', 'Quando', p.when));
  if (p.where) facts.append(fact('place', 'Onde', p.where));
  if (p.audience) facts.append(fact('group', 'Para quem', p.audience));
  if (s.deadline && state === 'open') facts.append(fact('cal', 'Inscrições até', formatFullDate(s.deadline)));
  if (facts.children.length) side.append(facts);

  if (state === 'open' && s.vacancies) {
    // <!-- MudProgressLinear Value=filled Max=vacancies + MudText -->
    const meter = el('div', 'meter');
    const bar = el('div', 'meter-bar');
    bar.setAttribute('role', 'meter');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', String(s.vacancies));
    bar.setAttribute('aria-valuenow', String(n));
    bar.setAttribute('aria-label', 'Vagas preenchidas');
    const fill = el('span');
    fill.style.width = `${Math.min(100, Math.round((n / s.vacancies) * 100))}%`;
    bar.append(fill);
    const left = remainingVacancies(p, n);
    const txt = el('div', 'meter-txt');
    txt.append(el('strong', '', left === 1 ? 'Resta 1 vaga' : `Restam ${left} vagas`), el('span', 'muted', `${n} de ${s.vacancies} preenchidas`));
    meter.append(bar, txt);
    side.append(meter);
  }

  if (state === 'open') {
    if (s.before) {
      // <!-- MudAlert Severity.Info Variant.Text -->
      const note = el('div', 'note');
      note.setAttribute('role', 'note');
      note.innerHTML = icon('info');
      note.append(el('span', '', s.before));
      side.append(note);
    }
    // <!-- MudButton Variant.Filled Color.Primary Href=".../inscricao" (sticky action bar) -->
    const bar = el('div', 'p-sticky');
    const a = el('a', 'btn btn--filled', 'Quero me inscrever');
    a.href = `#/projetos/${p.id}/inscricao`;
    bar.append(a);
    side.append(bar);
  } else if ((state === 'closed' || state === 'full') && !signupsOff(p)) {
    const note = el('div', 'note proj-closed');
    note.setAttribute('role', 'status');
    note.innerHTML = icon('info');
    const t = el('div');
    t.append(el('strong', '', state === 'full' ? 'Vagas preenchidas' : 'Inscrições encerradas'),
      el('span', '', 'Acompanhe esta página: quando abrirmos uma nova turma, as inscrições aparecem aqui.'));
    note.append(t);
    side.append(note);
  }

  if (state === 'continuous' || state === 'noform') {
    // <!-- MudStack: MudText Typo.h3 "Como participar" + MudText Typo.body1 (pre-line) -->
    const how = el('section', 'howto');
    how.append(el('h2', 't-h3', 'Como participar'), el('p', '', s.howToJoin ?? ''));
    side.append(how);
  }

  const layout = el('div', 'proj-grid');
  layout.append(head, side);
  if (img) art.append(img);
  art.append(layout);

  const rest = (p.photos ?? []).slice(1);
  if (rest.length) {
    // <!-- MudGrid: MudImage ObjectFit.Cover per extra photo -->
    const g = el('section', 'gallery');
    g.setAttribute('aria-label', 'Fotos do projeto');
    for (const ph of rest) {
      const i = el('img');
      i.src = ph.src;
      i.alt = ph.alt;
      i.loading = 'lazy';
      g.append(i);
    }
    art.append(g);
  }
  main.replaceChildren(back, art);
  const moments = sortMoments(getMoments().filter((m) => m.published && m.projectId === p.id), today());
  if (moments.length) {
    // <!-- MudText Typo.h2 + one MomentCard per moment of this project -->
    const sec = el('section', 'proj-moments');
    const ul = el('ul', 'moments');
    for (const m of moments) { const li = el('li'); li.append(momentCard(m)); ul.append(li); }
    sec.append(el('h2', 't-h2', 'Momentos'), ul);
    main.append(sec);
  }
}

/** `?momento=<id>` (a moment card's link): bring that moment into view once the page is drawn. */
function showMoment() {
  const id = new URLSearchParams(location.hash.split('?')[1] ?? '').get('momento');
  const target = id && document.getElementById(`momento-${id}`);
  if (!target) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
}

function draw() {
  if (currentId === null) drawList(mounted);
  else drawProject(mounted, currentId);
}

function refresh() {
  if (!mounted || !document.contains(mounted)) return;
  draw();
  const a = document.activeElement;
  if (!a || a === document.body || !document.contains(a)) mounted.querySelector('h1')?.focus();
}

onChange(refresh);
window.addEventListener('storage', (e) => { if (!e.key || e.key.startsWith('proame-v5-')) refresh(); });

addRoute('#/projetos', (main) => { mounted = main; currentId = null; filter = 'Todos'; draw(); }, 'public');
addRoute('#/projetos/:id', (main, params) => { mounted = main; currentId = params.id; draw(); requestAnimationFrame(showMoment); }, 'public');
