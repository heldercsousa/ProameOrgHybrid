// Public Momentos (Momentos.razor): the full list behind "O que temos". Upcoming first, then past.
import { addRoute } from '../router.js';
import { getMoments, getProjects, onChange, today } from '../store.js';
import { publicMoments, sortMoments } from '../moments.js';
import { icon } from '../ui.js';
import { momentList } from './moment-card.js';

let mounted = null;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function draw() {
  const back = el('a', 'back-link');
  back.href = '#/projetos';
  back.innerHTML = icon('back');
  back.append('O que temos');
  const h1 = el('h1', 't-h1', 'Momentos');
  h1.tabIndex = -1;
  mounted.replaceChildren(back, h1, el('p', 'muted', 'O que já aconteceu e o que vem por aí no PROAME.'));
  const list = sortMoments(publicMoments(getMoments(), getProjects()), today());
  if (!list.length) {
    const empty = el('div', 'empty');
    empty.innerHTML = '<div class="empty-art" aria-hidden="true"></div>';
    empty.append(el('p', 't-h3', 'Nenhum momento publicado ainda'),
      el('p', 'muted', 'Quando o PROAME publicar um momento, ele aparece aqui.'));
    mounted.append(empty);
    return;
  }
  mounted.append(momentList(list, getProjects()));
}

function refresh() {
  if (!mounted || !document.contains(mounted)) return;
  draw();
  const a = document.activeElement;
  if (!a || a === document.body || !document.contains(a)) mounted.querySelector('h1')?.focus();
}

onChange(refresh);
window.addEventListener('storage', (e) => { if (!e.key || e.key.startsWith('proame-v5-')) refresh(); });

addRoute('#/momentos', (main) => { mounted = main; draw(); }, 'public');
