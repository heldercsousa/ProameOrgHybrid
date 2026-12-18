// Public content pages (Pagina.razor, static SSR): Início, Quem somos, O que realizamos.
// Each page is the admin's list of blocks rendered in order. All admin text goes through textContent.
import { addRoute } from '../router.js';
import { getPage, getProjects, getMoments, onChange, signupCount, today } from '../store.js';
import { PAGE_ROUTES, openProjects, paragraphs } from '../page-rules.js';
import { projectState, publicChip, remainingVacancies } from '../projects.js';
import { icon } from '../ui.js';
import { latestMoments } from '../moments.js';
import { momentList } from './moment-card.js';
import { contatoSection, isSaving } from './contato.js';

let mounted = null;
let currentId = null;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/** Only internal routes are allowed as link targets; anything else falls back to Projetos. */
const safeLink = (h) => (typeof h === 'string' && h.startsWith('#/') ? h : '#/projetos');

function button(label, link) {
  // <!-- MudButton Variant.Filled Color.Primary Href=link -->
  const a = el('a', 'btn btn--filled', label);
  a.href = safeLink(link);
  return a;
}

function faixa(b) {
  // <!-- MudPaper Elevation=0 Class="p-hero" (tertiary container): MudText (display) + body + MudButton -->
  const sec = el('section', 'p-hero');
  sec.append(el('p', 'hero-h', b.title));
  for (const t of paragraphs(b.text)) sec.append(el('p', '', t));
  if (String(b.buttonLabel ?? '').trim()) sec.append(button(b.buttonLabel, b.buttonLink));
  return [sec];
}

function imagem(b) {
  // <!-- MudImage Fluid Alt + MudText Typo.caption inside <figure> -->
  if (!b.src) return [];
  const fig = el('figure', 'pg-img');
  const img = el('img');
  img.src = b.src;
  img.alt = b.alt ?? '';
  img.loading = 'lazy';
  fig.append(img);
  if (String(b.caption ?? '').trim()) fig.append(el('figcaption', '', b.caption));
  return [fig];
}

function lista(b, lvl) {
  // <!-- MudList: one MudListItem per item (MudText heading + body); with a photo: MudGrid row, MudImage + text -->
  const items = b.items ?? [];
  const media = items.some((it) => it.src);
  const ul = el('ul', media ? 'svc svc--media' : 'svc');
  for (const it of items) {
    const li = el('li');
    if (it.src) {
      const img = el('img', 'svc-img');
      img.src = it.src;
      img.alt = it.alt ?? '';
      img.loading = 'lazy';
      li.append(img);
    }
    const body = el('div', 'svc-body');
    body.append(el(`h${lvl}`, 't-h3', it.title));
    if (String(it.text ?? '').trim()) body.append(el('p', '', it.text));
    li.append(body);
    ul.append(li);
  }
  return [ul];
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

let pendingContato = null;

function contatoHost() {
  // <!-- ContatoSecao: MudGrid (data list + message form) -->
  const host = el('section', 'pg-contato');
  host.id = 'fale-conosco';
  pendingContato = host;
  return host;
}

function chip(state) {
  // <!-- MudChip T="string" Size.Small Color.Success -->
  const c = publicChip(state);
  const n = el('span', `chip ${c.cls}`);
  n.innerHTML = icon('check-c');
  n.append(c.label);
  return n;
}

function featured(p, lvl) {
  // <!-- MudCard Elevation=0: MudCardMedia + MudChip + MudText heading (MudLink) + when + MudProgressLinear -->
  const box = el('div', 'feat');
  const img = cover(p, 'feat-img');
  if (img) box.append(img);
  box.append(chip('open'));
  const h = el(`h${lvl}`, 't-h2 feat-t');
  const a = el('a', '', p.title);
  a.href = `#/projetos/${p.id}`;
  h.append(a);
  box.append(h);
  if (p.when) box.append(el('p', 'muted', p.when));
  const n = signupCount(p.id);
  const vac = p.signup?.vacancies;
  if (vac) {
    const meter = el('div', 'meter');
    const bar = el('div', 'meter-bar');
    bar.setAttribute('role', 'meter');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', String(vac));
    bar.setAttribute('aria-valuenow', String(n));
    bar.setAttribute('aria-label', 'Vagas preenchidas');
    const fill = el('span');
    fill.style.width = `${Math.min(100, Math.round((n / vac) * 100))}%`;
    bar.append(fill);
    const left = remainingVacancies(p, n);
    const txt = el('div', 'meter-txt');
    txt.append(el('strong', '', left === 1 ? 'Resta 1 vaga' : `Restam ${left} vagas`), el('span', 'muted', `de ${vac}`));
    meter.append(bar, txt);
    box.append(meter);
  }
  return box;
}

function projetos(lvl) {
  const list = openProjects(getProjects(), today(), signupCount);
  const sec = el('section', 'pj');
  sec.append(el(`h${lvl}`, 't-h2', 'Inscrições abertas'));
  if (!list.length) {
    const box = el('div', 'pj-none mission');
    const a = el('a', '', 'Ver todos os projetos');
    a.href = '#/projetos';
    box.append(el('p', '', 'Nenhuma inscrição aberta agora.'), a);
    sec.append(box);
    return [sec];
  }
  // <!-- MudGrid: one MudItem + MudCard per project, all the same size -->
  const ul = el('ul', 'pj-grid');
  for (const p of list) {
    const li = el('li', 'pj-card');
    li.append(featured(p, lvl + 1));
    ul.append(li);
  }
  const all = el('a', 'btn btn--outlined', 'Ver todos os projetos');
  all.href = '#/projetos';
  sec.append(ul, all);
  return [sec];
}

function momentos(lvl) {
  // <!-- MudText Typo.h2 + three MomentCards + MudLink; the whole block is left out when there is nothing -->
  const list = latestMoments(getMoments());
  if (!list.length) return [];
  const sec = el('section', 'pg-moments');
  const all = el('a', '', 'Ver todos os momentos');
  all.href = '#/momentos';
  sec.append(el(`h${lvl}`, 't-h2', 'Momentos'), momentList(list, getProjects(), { lvl: lvl + 1, compact: true }), all);
  return [sec];
}

/** Renders one block. `lvl` = heading level for headings inside the block (2, or 3 after a Título). */
function block(b, lvl) {
  switch (b.type) {
    case 'faixa': return faixa(b);
    case 'titulo': return [el('h2', 't-h2', b.text)]; // <!-- MudText Typo.h2 -->
    case 'texto': return paragraphs(b.text).map((t) => el('p', '', t)); // <!-- MudText Typo.body1 per paragraph -->
    case 'imagem': return imagem(b);
    case 'botao': return String(b.label ?? '').trim() ? [button(b.label, b.link)] : [];
    case 'lista': return lista(b, lvl);
    case 'projetos': return projetos(lvl);
    case 'momentos': return momentos(lvl);
    // Only Quem somos carries the contact section, and only once (the editor enforces it too).
    case 'contato': return currentId === 'quem-somos' && !pendingContato ? [contatoHost()] : [];
    default: return [];
  }
}

function draw(reset = true) {
  pendingContato = null;
  const page = getPage(currentId);
  const blocks = page?.blocks ?? [];
  const col = el('div', currentId === 'inicio' ? 'pg pg--home' : 'pg');
  // <!-- MudText Typo.h1 (visually hidden on Início, where the Faixa carries the message) -->
  const h1 = el('h1', 't-h1', page?.title ?? '');
  h1.tabIndex = -1;
  if (currentId === 'inicio' && blocks.length) h1.classList.add('vh');
  col.append(h1);
  if (!blocks.length) col.append(el('p', 'pg-empty muted', 'Esta página ainda não tem conteúdo.'));
  let lvl = 2;
  for (const b of blocks) {
    col.append(...block(b, lvl));
    if (b.type === 'titulo') lvl = 3;
  }
  mounted.replaceChildren(col);
  if (pendingContato) contatoSection(pendingContato, reset);
}

function refresh() {
  if (!mounted || !document.contains(mounted) || isSaving()) return;
  draw(false);
  const a = document.activeElement;
  if (!a || a === document.body || !document.contains(a)) mounted.querySelector('h1')?.focus();
}

onChange(refresh);
window.addEventListener('storage', (e) => { if (!e.key || e.key.startsWith('proame-v5-')) refresh(); });

for (const [id, hash] of Object.entries(PAGE_ROUTES)) {
  addRoute(hash, (main) => { mounted = main; currentId = id; draw(); }, 'public');
}

// Contato is the last block of Quem somos: the old addresses open that page at the block.
for (const hash of ['#/contato', '#/contato/mensagem']) {
  addRoute(hash, (main) => {
    mounted = main;
    currentId = 'quem-somos';
    draw();
    // The router resets scroll and focus right after render; move to the block once that is done.
    setTimeout(() => {
      const host = main.querySelector('#fale-conosco');
      if (!host) return;
      host.scrollIntoView({ block: 'start' });
      host.querySelector('h2')?.focus({ preventScroll: true });
    }, 0);
  }, 'public');
}
