// Admin Painel "Hoje" (Hoje.razor): to-do rows + vacancy meters. Rules live in admin-rules.js (service layer in the target stack).
import { addRoute } from '../router.js';
import { getSignups, getOffers, getEditais, getProjects, signupCount, onChange, today } from '../store.js';
import { todayTasks, vacancyMeters } from '../admin-rules.js';
import { icon } from '../ui.js';

let mounted = null;
const longDate = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/** "2026-12-05" → "Sexta-feira, 5 de dezembro". */
function dateLine(iso) {
  const s = longDate.format(new Date(`${iso}T00:00:00Z`));
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function render(main) {
  mounted = main;
  draw();
}

function draw() {
  const main = mounted;
  if (!main?.isConnected) return;
  const t = today();
  const projects = getProjects();
  const rows = todayTasks({ signups: getSignups(), offers: getOffers(), editais: getEditais(), projects, todayIso: t, countFn: signupCount });
  const meters = vacancyMeters(projects, t, signupCount);

  // <!-- MudStack Row Justify.SpaceBetween: MudText Typo.h1 + date + MudButton Href Variant.Filled StartIcon=Add -->
  const top = el('div', 'main-top');
  const head = el('div');
  const h1 = el('h1', 't-h1', 'Hoje');
  h1.tabIndex = -1;
  head.append(h1, el('p', 'muted hoje-date', dateLine(t)));
  const add = el('a', 'btn btn--filled');
  add.href = '#/admin/projetos/novo';
  add.innerHTML = `${icon('add')}Novo projeto`;
  top.append(head, add);

  const grid = el('div', 'today');
  // <!-- MudList: one MudListItem per task; avatar dot + text + MudButton Variant.Text/Tonal -->
  const col = el('section');
  col.setAttribute('aria-labelledby', 'hoje-fazer');
  const h2 = el('h2', 't-h3', 'Para fazer');
  h2.id = 'hoje-fazer';
  col.append(h2);
  if (!rows.length) {
    col.append(el('p', 'muted hoje-empty', 'Tudo em dia. Nada para fazer agora.'));
  } else {
    const ul = el('ul', 'tasks');
    rows.forEach((r, i) => {
      const li = el('li');
      li.dataset.kind = r.kind;
      const dot = el('span', r.warn ? 'dot dot--warn' : 'dot');
      dot.innerHTML = icon(r.icon.replace(/^i-/, ''));
      const txt = el('span', 'txt');
      txt.append(el('strong', '', r.text), el('span', '', r.sub));
      const a = el('a', i === rows.length - 1 ? 'btn btn--text' : 'btn btn--tonal', r.label);
      a.href = r.href;
      li.append(dot, txt, a);
      ul.append(li);
    });
    col.append(ul);
  }

  // <!-- MudProgressLinear per project, labelled by the project title -->
  const mini = el('section', 'mini');
  mini.setAttribute('aria-labelledby', 'hoje-vagas');
  const h2b = el('h2', 't-h3', 'Vagas nos projetos abertos');
  h2b.id = 'hoje-vagas';
  mini.append(h2b);
  if (!meters.length) mini.append(el('p', 'muted', 'Nenhum projeto com inscrições abertas e limite de vagas.'));
  for (const m of meters) {
    const box = el('div', 'meter');
    const txt = el('div', 'meter-txt');
    const name = el('strong', '', m.title);
    name.id = `vaga-${m.id}`;
    txt.append(name, el('span', 'muted', `${m.taken} de ${m.vacancies}`));
    const bar = el('div', 'meter-bar');
    bar.setAttribute('role', 'meter');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', String(m.vacancies));
    bar.setAttribute('aria-valuenow', String(m.taken));
    bar.setAttribute('aria-valuetext', `${m.taken} de ${m.vacancies} vagas`);
    bar.setAttribute('aria-labelledby', name.id);
    const fill = el('span');
    fill.style.width = `${Math.round((m.taken / m.vacancies) * 100)}%`;
    bar.append(fill);
    box.append(txt, bar);
    mini.append(box);
  }
  grid.append(col, mini);
  main.replaceChildren(top, grid);
}

onChange(draw);
addRoute('#/admin/hoje', render, 'admin');
