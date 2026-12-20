// Shared pieces of the Momentos screens. Every moment belongs to a project: in lists it is an item card that
// leads to the project page (momentList); there it shows in full (momentCard, MomentCard.razor).
import { today } from '../store.js';
import { momentWhen, whenLabel, isYouTubeUrl } from '../moments.js';
import { formatFullDate } from '../format.js';
import { paragraphs } from '../page-rules.js';
import { itemCard } from './item-card.js';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function picture(ph, cls) {
  const img = el('img', cls);
  img.src = ph.src;
  img.alt = ph.alt;
  img.loading = 'lazy';
  return img;
}

function whenChip(m) {
  const when = momentWhen(m.date, today());
  return el('span', `chip ${when === 'upcoming' ? 'chip--ok' : 'chip--closed'}`, whenLabel(when));
}

function dateEl(m) {
  const time = el('time', 'item-card-meta', formatFullDate(m.date));
  time.dateTime = m.date;
  return time;
}

/** Where a moment card leads: its place on the project page. */
export const momentHref = (m) => `#/projetos/${m.projectId}?momento=${encodeURIComponent(m.id)}`;

/** One moment in full, on its project's page. `lvl` = heading level of the title. */
export function momentCard(m, { lvl = 3 } = {}) {
  // <!-- MudPaper Elevation=0 id="momento-{Id}": MudImage + MudChip + MudText (date, title, body) + MudGrid gallery + MudLink -->
  const art = el('article', 'moment');
  art.id = `momento-${m.id}`;
  art.tabIndex = -1;
  const [first, ...rest] = m.photos ?? [];
  if (first) art.append(picture(first, 'moment-img'));
  const body = el('div', 'moment-b');
  const meta = el('div', 'moment-meta');
  const time = el('time', 'muted', formatFullDate(m.date));
  time.dateTime = m.date;
  meta.append(whenChip(m), time);
  const title = el(`h${lvl}`, 't-h3 moment-t', m.title);
  title.id = `momento-${m.id}-t`;
  art.setAttribute('aria-labelledby', title.id);
  body.append(meta, title);
  for (const t of paragraphs(m.text)) body.append(el('p', '', t));
  if (rest.length) {
    const more = el('div', 'moment-more');
    more.append(...rest.map((ph) => picture(ph)));
    body.append(more);
  }
  // A plain link: nothing is embedded or requested from YouTube until the person chooses to open it.
  if (m.video && isYouTubeUrl(m.video)) {
    const links = el('div', 'moment-links');
    const a = el('a', '', 'Ver vídeo no YouTube');
    a.href = m.video;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.append(el('span', 'vh', ' (abre em nova aba)'));
    links.append(a);
    body.append(links);
  }
  art.append(body);
  return art;
}

/**
 * Moments as item cards. `projects` = every project; a moment shows only while its project is published,
 * since the card leads there. `density` 'compact' | 'detailed'; `lvl` = heading level.
 */
export function momentList(moments, projects, { density = 'detailed', lvl = 2 } = {}) {
  const ul = el('ul', 'item-cards');
  for (const m of moments) {
    const project = projects.find((p) => p.id === m.projectId && p.status === 'published');
    if (!project) continue;
    const li = el('li');
    li.append(itemCard({
      title: m.title,
      href: momentHref(m),
      media: m.photos?.[0] ?? null,
      chip: whenChip(m),
      meta: [dateEl(m), el('span', 'item-card-meta', project.title)],
    }, { density, lvl }));
    ul.append(li);
  }
  return ul;
}
