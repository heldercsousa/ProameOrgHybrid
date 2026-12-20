// Public content pages (Pagina.razor, static SSR): Início, Quem somos, O que realizamos.
// Each page is the admin's list of blocks rendered in order. All admin text goes through textContent.
import { addRoute } from '../router.js';
import { getPage, getProjects, getMoments, onChange, signupCount, today } from '../store.js';
import { PAGE_ROUTES, heroPhoto, openProjects, paragraphs } from '../page-rules.js';
import { publicMoments, sortMoments } from '../moments.js';
import { momentList } from './moment-card.js';
import { itemCard } from './item-card.js';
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

/** Botão block: outlined everywhere (one filled action per screen); only the Faixa's button is filled. */
function button(label, link, variant = 'outlined') {
  // <!-- MudButton Variant.Outlined (Faixa: Variant.Filled) Color.Primary Href=link -->
  const a = el('a', `btn btn--${variant}`, label);
  a.href = safeLink(link);
  return a;
}

function seeAll(label, href) {
  // <!-- MudLink Href Typo.body1 + arrow (catalog "see-all") -->
  const a = el('a', 'jump', label);
  a.href = href;
  a.insertAdjacentHTML('beforeend', '<span aria-hidden="true">→</span>');
  return a;
}

function photo(ph, cls) {
  const img = el('img', cls);
  img.src = ph.src;
  img.alt = ph.alt ?? '';
  img.loading = 'lazy';
  return img;
}

function faixa(b, home) {
  // <!-- MudPaper Elevation=0 Class="p-hero" (tertiary container): MudText (display) + body + MudButton;
  //      on Início a MudGrid row with the photo beside the text (below it on phones) -->
  const sec = el('section', 'p-hero');
  const text = home ? el('div', 'p-hero-b') : sec;
  text.append(el('p', 'hero-h', b.title));
  for (const t of paragraphs(b.text)) text.append(el('p', '', t));
  if (String(b.buttonLabel ?? '').trim()) text.append(button(b.buttonLabel, b.buttonLink, 'filled'));
  const ph = home ? heroPhoto(getMoments(), getProjects(), today(), signupCount) : null;
  if (home) sec.append(text);
  if (ph) {
    sec.classList.add('p-hero--media');
    sec.append(photo(ph, 'p-hero-img'));
  }
  return [sec];
}

function imagem(b) {
  // <!-- MudImage Fluid Alt + MudText Typo.caption inside <figure> -->
  if (!b.src) return [];
  const fig = el('figure', 'pg-img');
  fig.append(photo(b, ''));
  if (String(b.caption ?? '').trim()) fig.append(el('figcaption', '', b.caption));
  return [fig];
}

/** `clamp`: Início shows each text in up to 3 lines; the section's see-all leads to the full page. */
function lista(b, lvl, clamp) {
  // <!-- MudList: one MudListItem per item (MudText heading + body); with a photo: MudGrid row, MudImage + text -->
  const items = b.items ?? [];
  const media = items.some((it) => it.src);
  const ul = el('ul', ['svc', media && 'svc--media', clamp && 'svc--clamp'].filter(Boolean).join(' '));
  for (const it of items) {
    const li = el('li');
    if (it.src) li.append(photo(it, 'svc-img'));
    const body = el('div', 'svc-body');
    body.append(el(`h${lvl}`, 't-h3', it.title));
    if (String(it.text ?? '').trim()) body.append(el('p', '', it.text));
    li.append(body);
    ul.append(li);
  }
  return [ul];
}

let pendingContato = null;

function contatoHost() {
  // <!-- ContatoSecao: MudGrid (data list + message form) -->
  const host = el('section', 'pg-contato');
  host.id = 'fale-conosco';
  pendingContato = host;
  return host;
}

function projetos(lvl) {
  // <!-- MudText Typo.h2 + MudGrid of compact ItemCards + MudLink see-all -->
  const list = openProjects(getProjects(), today(), signupCount);
  const sec = el('section', 'pj');
  sec.append(el(`h${lvl}`, 't-h2', 'Inscrições abertas'));
  if (!list.length) {
    sec.append(el('p', 'pj-none', 'Nenhuma inscrição aberta agora.'), seeAll('Ver todos os projetos', '#/projetos'));
    return [sec];
  }
  const ul = el('ul', 'item-cards');
  for (const p of list) {
    const li = el('li');
    li.append(itemCard({ title: p.title, href: `#/projetos/${p.id}`, media: p.photos?.[0] ?? null, meta: [p.when] },
      { density: 'compact', lvl: lvl + 1 }));
    ul.append(li);
  }
  sec.append(ul, seeAll('Ver todos os projetos', '#/projetos'));
  return [sec];
}

function momentos(lvl) {
  // <!-- MudText Typo.h2 + three compact ItemCards + MudLink see-all; the whole block is left out when there is nothing -->
  const projects = getProjects();
  const list = sortMoments(publicMoments(getMoments(), projects), today()).slice(0, 3);
  if (!list.length) return [];
  const sec = el('section', 'pg-moments');
  sec.append(el(`h${lvl}`, 't-h2', 'Novidades'), momentList(list, projects, { density: 'compact', lvl: lvl + 1 }),
    seeAll('Ver todos os momentos', '#/momentos'));
  return [sec];
}

/**
 * Renders one block. `lvl` = heading level for headings inside the block (2, or 3 after a Título).
 * `ctx.home` = Início; `ctx.jump` = this Botão closes a middle Início section, so it is that section's see-all.
 */
function block(b, lvl, ctx = {}) {
  switch (b.type) {
    case 'faixa': return faixa(b, ctx.home);
    case 'titulo': return [el('h2', 't-h2', b.text)]; // <!-- MudText Typo.h2 -->
    case 'texto': return paragraphs(b.text).map((t) => el('p', '', t)); // <!-- MudText Typo.body1 per paragraph -->
    case 'imagem': return imagem(b);
    case 'botao':
      if (!String(b.label ?? '').trim()) return [];
      return [ctx.jump ? seeAll(b.label, safeLink(b.link)) : button(b.label, b.link)];
    case 'lista': return lista(b, lvl, ctx.home);
    case 'projetos': return projetos(lvl);
    case 'momentos': return momentos(lvl);
    // Only Quem somos carries the contact section, and only once (the editor enforces it too).
    case 'contato': return currentId === 'quem-somos' && !pendingContato ? [contatoHost()] : [];
    default: return [];
  }
}

const OPENS_SECTION = ['titulo', 'projetos', 'momentos'];

/**
 * Início: the Faixa stands alone; each Título, Projetos or Momentos block opens a section and the blocks after it
 * join that section (Projetos or Momentos right after a lone Título join the Título's section). Sections alternate plain and banded; a last section that ends with a Botão is the closing
 * call-to-action band, and a Botão that ends any other section is its see-all link.
 */
function drawHome(col, blocks) {
  const groups = [];
  let cur = null;
  for (const b of blocks) {
    if (b.type === 'faixa') { col.append(...block(b, 2, { home: true })); cur = null; continue; }
    const joinsTitulo = b.type !== 'titulo' && cur?.length === 1 && cur[0].type === 'titulo';
    if (!cur || (OPENS_SECTION.includes(b.type) && !joinsTitulo)) groups.push(cur = []);
    cur.push(b);
  }
  // <!-- <section> with MudContainer padding; banded ones on surface-container, the closing one on tertiary container -->
  const section = (g, closing) => {
    const lvl = g[0].type === 'titulo' ? 3 : 2;
    const endsWithButton = g.at(-1).type === 'botao';
    const sec = el('section', 'pg-sec');
    g.forEach((b, i) => {
      const nodes = block(b, lvl, { home: true, jump: !closing && endsWithButton && i === g.length - 1 });
      // Projetos and Momentos bring their own <section>: its content becomes this section's.
      if (nodes.length === 1 && nodes[0].tagName === 'SECTION') {
        sec.classList.add(...nodes[0].classList);
        sec.append(...nodes[0].childNodes);
      } else sec.append(...nodes);
    });
    if (closing && endsWithButton) sec.classList.add('pg-sec--cta');
    return sec.childNodes.length ? sec : null;
  };
  // A section with nothing to show (e.g. Momentos with no moment) is left out; the closing band is the last one shown.
  const shown = groups.map((g) => ({ g, sec: section(g, false) })).filter((x) => x.sec);
  const last = shown.at(-1);
  if (last) last.sec = section(last.g, true);
  shown.forEach(({ sec }, i) => {
    if (!sec.classList.contains('pg-sec--cta') && i % 2 === 1) sec.classList.add('pg-sec--band');
    col.append(sec);
  });
}

function draw(reset = true) {
  pendingContato = null;
  const page = getPage(currentId);
  const blocks = page?.blocks ?? [];
  const home = currentId === 'inicio';
  const col = el('div', home ? 'pg pg--home' : 'pg');
  // <!-- MudText Typo.h1 (visually hidden on Início, where the Faixa carries the message) -->
  const h1 = el('h1', 't-h1', page?.title ?? '');
  h1.tabIndex = -1;
  if (home && blocks.length) h1.classList.add('vh');
  col.append(h1);
  if (!blocks.length) col.append(el('p', 'pg-empty muted', 'Esta página ainda não tem conteúdo.'));
  if (home) drawHome(col, blocks);
  else {
    let lvl = 2;
    for (const b of blocks) {
      col.append(...block(b, lvl));
      if (b.type === 'titulo') lvl = 3;
    }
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
