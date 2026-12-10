// Shared pieces of the Momentos screens: the moment card (MomentCard.razor) and the Projetos | Momentos tabs.
import { today } from '../store.js';
import { momentWhen, whenLabel, isYouTubeUrl } from '../moments.js';
import { formatFullDate } from '../format.js';
import { paragraphs } from '../page-rules.js';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/** <!-- MudTabs as two links: each tab has its own address, "current" = '#/projetos' or '#/momentos' --> */
export function subtabs(current) {
  const nav = el('nav', 'subtabs');
  nav.setAttribute('aria-label', 'Projetos e momentos');
  for (const [href, label] of [['#/projetos', 'Projetos'], ['#/momentos', 'Momentos']]) {
    const a = el('a', '', label);
    a.href = href;
    if (href === current) a.setAttribute('aria-current', 'page');
    nav.append(a);
  }
  return nav;
}

function picture(ph, cls) {
  const img = el('img', cls);
  img.src = ph.src;
  img.alt = ph.alt;
  img.loading = 'lazy';
  return img;
}

/**
 * One moment. `lvl` = heading level of the title; `project` = the published project to link to, if any;
 * `compact` (Home block) leaves out the text and the extra photos.
 */
export function momentCard(m, { lvl = 2, project = null, compact = false } = {}) {
  // <!-- MudCard Elevation=0: MudCardMedia + MudChip + MudText (date, title, body) + MudLink -->
  const art = el('article', 'moment');
  const [first, ...rest] = m.photos ?? [];
  if (first) art.append(picture(first, 'moment-img'));
  const body = el('div', 'moment-b');
  const when = momentWhen(m.date, today());
  const meta = el('div', 'moment-meta');
  const time = el('time', 'muted', formatFullDate(m.date));
  time.dateTime = m.date;
  meta.append(el('span', `chip ${when === 'upcoming' ? 'chip--ok' : 'chip--closed'}`, whenLabel(when)), time);
  body.append(meta, el(`h${lvl}`, 't-h3 moment-t', m.title));
  if (!compact) {
    for (const t of paragraphs(m.text)) body.append(el('p', '', t));
    if (rest.length) {
      const more = el('div', 'moment-more');
      more.append(...rest.map((ph) => picture(ph)));
      body.append(more);
    }
  }
  const links = el('div', 'moment-links');
  if (project) {
    const a = el('a', '', `Projeto: ${project.title}`);
    a.href = `#/projetos/${project.id}`;
    links.append(a);
  }
  // A plain link: nothing is embedded or requested from YouTube until the person chooses to open it.
  if (m.video && isYouTubeUrl(m.video)) {
    const a = el('a', '', 'Ver vídeo no YouTube');
    a.href = m.video;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.append(el('span', 'vh', ' (abre em nova aba)'));
    links.append(a);
  }
  if (links.children.length) body.append(links);
  art.append(body);
  return art;
}

/** The cards as a list. `projects` = every project; only published ones are linked. */
export function momentList(moments, projects, options = {}) {
  const ul = el('ul', 'moments');
  for (const m of moments) {
    const li = el('li');
    const project = options.noProjectLink ? null : projects.find((p) => p.id === m.projectId && p.status === 'published') ?? null;
    li.append(momentCard(m, { ...options, project }));
    ul.append(li);
  }
  return ul;
}
