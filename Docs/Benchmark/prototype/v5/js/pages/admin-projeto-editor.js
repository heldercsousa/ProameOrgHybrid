// Project editor (ProjectEditor.razor + one page per section): the overview keeps the Projeto and Inscrição tabs,
// each with a list of sections, and runs Publicar with the publish rules from projects.js. A section edits a copy of
// the stored project and saves only its own part. Leaving a changed section asks first (NavigationLock).
import { addRoute, replace, go } from '../router.js';
import { getProjects, saveProject, getTypes, addType, signupCount, today } from '../store.js';
import { projectState, adminChip, validateForPublish } from '../projects.js';
import { formatDayMonth, formatFullDate } from '../format.js';
import { icon, openDialog, confirmDialog, toast, adorned } from '../ui.js';
import { sectionList, snippet, editActions, guardLeave } from './section-list.js';
import { renderInscricaoTab, modeLabel } from './form-builder.js';
import { renderSignupFlow } from './inscricao.js';

const MAX_PHOTOS = 6;
const LIST = '#/admin/projetos';
const TABS = [['projeto', 'Projeto'], ['inscricao', 'Inscrição']];
const CHAIN = { fotos: 'datas', datas: '' }; // new project: dados → fotos → datas → overview

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

const count = (n, one, many, none) => (n ? `${n} ${n === 1 ? one : many}` : none);

function period({ startDate, endDate }) {
  if (startDate && endDate) return `${formatDayMonth(startDate)} a ${formatFullDate(endDate)}`;
  if (startDate) return `A partir de ${formatFullDate(startDate)}`;
  return endDate ? `Até ${formatFullDate(endDate)}` : '';
}

/** `keys` (project) or `signupKeys` (project.signup) are all that the section writes. */
const SECTIONS = {
  dados: {
    tab: 'projeto', title: 'Nome e descrição', keys: ['title', 'type', 'description', 'audience'],
    summary: (p) => [p.type, snippet(p.description)].filter(Boolean).join(' · ') || 'Sem descrição',
  },
  datas: {
    tab: 'projeto', title: 'Datas e local', keys: ['when', 'where', 'startDate', 'endDate'],
    summary: (p) => [period(p), p.when, p.where].filter(Boolean).join(' · ') || 'Sem datas',
  },
  fotos: {
    tab: 'projeto', title: 'Fotos', keys: ['photos'],
    summary: (p) => count(p.photos.length, 'foto', 'fotos', 'Nenhuma foto'),
  },
  inscricao: {
    tab: 'inscricao', title: 'Como se inscrever', signupKeys: ['open', 'noForm', 'howToJoin', 'vacancies', 'deadline', 'before'],
    summary: ({ signup: s }) => [
      modeLabel(s),
      s.open && s.vacancies ? count(s.vacancies, 'vaga', 'vagas') : '',
      s.open && s.deadline ? `até ${formatDayMonth(s.deadline)}` : '',
    ].filter(Boolean).join(' · '),
  },
  depois: {
    tab: 'inscricao', title: 'Depois do envio', signupKeys: ['after'],
    summary: (p) => count(p.signup.after.length, 'passo', 'passos', 'Nenhum passo'),
  },
  perguntas: {
    tab: 'inscricao', title: 'Perguntas', signupKeys: ['questions'],
    summary: (p) => count(p.signup.questions.length, 'pergunta', 'perguntas', 'Nenhuma pergunta'),
  },
};

/** Section that holds the field of a publish blocker. */
function sectionOf(field) {
  if (field.startsWith('photo')) return 'fotos';
  if (field === 'howToJoin') return 'inscricao';
  return field === 'questions' ? 'perguntas' : 'dados';
}

let lastTab = null; // { id, tab }: returning from a section opens the tab it belongs to
let pendingFocus = null; // { id, field }: set by a publish blocker link

const projectRoute = (id) => `${LIST}/${encodeURIComponent(id)}`;
const findProject = (id) => getProjects().find((p) => p.id === id);

function blankProject() {
  return {
    id: '', title: '', type: '', description: '', when: '', where: 'Sede do PROAME, Gama (DF)', audience: '',
    startDate: '', endDate: '', photos: [], status: 'draft', updatedOn: '',
    signup: { open: false, vacancies: null, deadline: '', before: '', after: [], questions: [] },
  };
}

function slugFor(title) {
  const base = title.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'projeto';
  const taken = new Set(['novo', ...getProjects().map((p) => p.id)]);
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  return id;
}

function backLink(href, label) {
  const a = el('a', 'back-link');
  a.href = href;
  a.innerHTML = icon('back');
  a.append(label);
  return a;
}

function heading(text) {
  const h1 = el('h1', 't-h1', text);
  h1.tabIndex = -1;
  return h1;
}

function notesBox() {
  const box = el('div', 'ed-notes');
  box.setAttribute('aria-live', 'polite');
  return box;
}

/** <!-- MudAlert Severity.Error: list of links to each blocking field --> `wire` sets where each link goes. */
function drawBlockers(box, errors, wire) {
  if (!errors.length) { box.replaceChildren(); return; }
  const note = el('div', 'note note--err');
  note.setAttribute('role', 'alert');
  note.innerHTML = icon('err');
  const body = el('div');
  body.append(el('strong', '', 'Antes de publicar, resolva:'));
  const ul = el('ul');
  for (const err of errors) {
    const li = el('li');
    const a = el('a', '', err.message);
    wire(a, err);
    li.append(a);
    ul.append(li);
  }
  body.append(ul);
  note.append(body);
  box.replaceChildren(note);
}

function notFound(main) {
  const back = el('a', 'btn btn--tonal');
  back.href = LIST;
  back.innerHTML = `${icon('back')}Voltar para Projetos`;
  main.replaceChildren(el('h1', 't-h1', 'Projeto não encontrado'), el('p', 'muted', 'Ele pode ter sido apagado.'), back);
}

// ---------- overview ----------

/** <!-- MudMenu Icon=MoreVert AriaLabel="Mais ações" → MudMenuItem "Tirar do site" --> */
function moreMenu(onUnpublish) {
  const box = el('div', 'menu-wrap');
  const more = el('button', 'btn btn--icon');
  more.type = 'button';
  more.setAttribute('aria-label', 'Mais ações');
  more.setAttribute('aria-haspopup', 'menu');
  more.setAttribute('aria-expanded', 'false');
  more.innerHTML = icon('more');
  const menu = el('div', 'menu');
  menu.setAttribute('role', 'menu');
  menu.hidden = true;
  const item = el('button', '', 'Tirar do site');
  item.type = 'button';
  item.setAttribute('role', 'menuitem');
  menu.append(item);
  const closeMenu = () => { menu.hidden = true; more.setAttribute('aria-expanded', 'false'); };
  more.addEventListener('click', () => {
    const open = menu.hidden;
    menu.hidden = !open;
    more.setAttribute('aria-expanded', String(open));
    if (open) item.focus();
  });
  menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeMenu(); more.focus(); } });
  item.addEventListener('click', () => { closeMenu(); onUnpublish(); });
  box.append(more, menu);
  return box;
}

function renderOverview(main, project) {
  const { id } = project;
  const base = projectRoute(id);
  const published = project.status === 'published';
  const notes = notesBox();
  let publishErrors = [];

  const setStatus = (status) => saveProject({ ...findProject(id), status, updatedOn: today() });

  function publish() {
    publishErrors = validateForPublish(findProject(id));
    drawBlockers(notes, publishErrors, (a, err) => {
      a.href = `${base}/${sectionOf(err.field)}`;
      a.addEventListener('click', () => { pendingFocus = { id, field: err.field }; });
    });
    drawBadges();
    if (publishErrors.length) { notes.querySelector('a')?.focus(); return; }
    if (!setStatus('published')) return;
    toast('Projeto publicado', { href: `#/projetos/${encodeURIComponent(id)}`, label: 'Ver no site' });
    replace(base);
  }

  async function unpublish() {
    const ok = await confirmDialog({
      title: 'Tirar o projeto do site?',
      body: 'Ele volta a ser rascunho. As inscrições já recebidas continuam guardadas.',
      confirmLabel: 'Tirar do site',
      danger: true,
    });
    if (!ok || !setStatus('draft')) return;
    toast('Projeto tirado do site');
    replace(base);
  }

  function publishButton() {
    const b = el('button', 'btn btn--filled', 'Publicar');
    b.type = 'button';
    b.addEventListener('click', publish);
    return b;
  }

  const head = el('div', 'ed-head');
  const titleBox = el('div');
  const chip = adminChip(projectState(project, today(), signupCount(id)));
  titleBox.append(heading(project.title || 'Sem título'), el('span', `chip ${chip.cls}`, chip.label));
  // On phones "Publicar" moves to the floating toolbar; the menu of a published project stays in the header.
  const acts = el('div', published ? 'acts acts--keep' : 'acts');
  acts.append(published ? moreMenu(unpublish) : publishButton());
  head.append(titleBox, acts);

  const tabsBar = el('div', 'tabs');
  tabsBar.setAttribute('role', 'tablist');
  tabsBar.setAttribute('aria-label', 'Partes do projeto');
  const panels = {};
  const tabBtns = {};
  const blockers = validateForPublish(project);
  for (const [key, label] of TABS) {
    // <!-- MudTabs → MudTabPanel Text BadgeData -->
    const b = el('button');
    b.type = 'button';
    b.id = `tab-${key}`;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-controls', `panel-${key}`);
    const badge = el('span', 'tab-badge');
    badge.hidden = true;
    b.append(el('span', '', label), badge);
    b.addEventListener('click', () => selectTab(key));
    b.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const next = key === 'projeto' ? 'inscricao' : 'projeto';
        selectTab(next);
        tabBtns[next].focus();
      }
    });
    tabBtns[key] = b;
    tabsBar.append(b);
    const panel = el('div', 'tab-panel');
    panel.id = `panel-${key}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', b.id);
    panel.append(sectionList(Object.entries(SECTIONS).filter(([, s]) => s.tab === key).map(([secKey, s]) => ({
      href: `${base}/${secKey}`,
      title: s.title,
      summary: s.summary(project),
      missing: blockers.filter((e) => sectionOf(e.field) === secKey).map((e) => e.message),
    }))));
    panels[key] = panel;
  }

  function selectTab(key) {
    lastTab = { id, tab: key };
    for (const k of Object.keys(tabBtns)) {
      tabBtns[k].setAttribute('aria-selected', String(k === key));
      tabBtns[k].tabIndex = k === key ? 0 : -1;
      panels[k].hidden = k !== key;
    }
  }

  function drawBadges() {
    for (const k of Object.keys(tabBtns)) {
      const n = publishErrors.filter((e) => e.tab === k).length;
      const badge = tabBtns[k].querySelector('.tab-badge');
      badge.textContent = n ? String(n) : '';
      badge.hidden = !n;
      badge.setAttribute('aria-label', n ? `${n} ${n === 1 ? 'pendência' : 'pendências'}` : '');
    }
  }

  const page = el('div', 'ed ed-page pr-ed');
  page.append(backLink(LIST, 'Projetos'), head, notes, tabsBar, panels.projeto, panels.inscricao);
  if (!published) {
    const bar = el('div', 'ed-bar');
    bar.append(publishButton());
    page.append(bar);
  }
  main.replaceChildren(page);
  selectTab(lastTab?.id === id ? lastTab.tab : 'projeto');
}

// ---------- section fields ----------

function setErr(input, id, message) {
  document.getElementById(`${id}-err`)?.remove();
  if (!message) { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); return; }
  input.setAttribute('aria-invalid', 'true');
  const err = el('span', 'err');
  err.id = `${id}-err`;
  err.innerHTML = icon('err');
  err.append(document.createTextNode(message));
  input.setAttribute('aria-describedby', err.id);
  input.closest('.field')?.append(err);
}

const KEY_ICON = { title: 'text', description: 'chat', audience: 'group', when: 'clock', where: 'place' };

function textField(draft, changed, id, label, key, { type = 'text', multiline = false, help = '' } = {}) {
  // <!-- MudTextField Label Variant.Outlined (Lines=4 when multiline) -->
  const f = el('div', 'field');
  const lb = el('label', '', label);
  lb.htmlFor = id;
  const input = el(multiline ? 'textarea' : 'input', 'input');
  input.id = id;
  if (!multiline) input.type = type;
  else input.rows = 4;
  input.value = draft[key] ?? '';
  input.addEventListener('input', () => {
    draft[key] = input.value;
    if (input.hasAttribute('aria-invalid')) setErr(input, id, '');
    changed();
  });
  f.append(lb, adorned(KEY_ICON[key] ?? '', input));
  if (help) f.append(el('p', 'help', help));
  return f;
}

function typeField(draft, changed) {
  // <!-- MudSelect T="string" Label="Tipo" + MudButton "Novo tipo" (opens MudDialog) -->
  const f = el('div', 'field');
  const lb = el('label', '', 'Tipo');
  lb.htmlFor = 'f-type';
  const row = el('div', 'field-row');
  const sel = el('select', 'input');
  sel.id = 'f-type';
  function fill() {
    sel.replaceChildren(el('option', '', 'Escolha um tipo'));
    sel.firstChild.value = '';
    for (const t of getTypes()) {
      const o = el('option', '', t);
      o.value = t;
      sel.append(o);
    }
    sel.value = draft.type || '';
  }
  fill();
  sel.addEventListener('change', () => { draft.type = sel.value; changed(); });
  const add = el('button', 'btn btn--text');
  add.type = 'button';
  add.innerHTML = `${icon('add')}Novo tipo`;
  add.addEventListener('click', () => {
    const body = el('div', 'field');
    const l = el('label', '', 'Nome do tipo');
    l.htmlFor = 'f-newtype';
    const inp = el('input', 'input');
    inp.id = 'f-newtype';
    inp.type = 'text';
    body.append(l, adorned('apps', inp), el('p', 'help', 'Por exemplo: Curso, Esporte, Oficina.'));
    openDialog({
      title: 'Novo tipo',
      body,
      actions: [
        { label: 'Cancelar', variant: 'text' },
        {
          label: 'Adicionar', variant: 'filled', onClick: () => {
            const name = inp.value.trim();
            if (!name) { setErr(inp, 'f-newtype', 'Dê um nome ao tipo.'); inp.focus(); return false; }
            addType(name);
            draft.type = name;
            fill();
            changed();
            return undefined;
          },
        },
      ],
    });
  });
  row.append(adorned('apps', sel), add);
  f.append(lb, row);
  return f;
}

function photosEditor(draft, changed) {
  const holder = el('div');
  let photosError = '';

  function draw() {
    const box = el('div', 'field photos');
    const head = el('div', 'field-row');
    const lbl = el('span', 'label', 'Fotos');
    // <!-- MudFileUpload T="IReadOnlyList<IBrowserFile>" Accept="image/*" (activator: MudButton Outlined) -->
    const up = el('label', 'btn btn--outlined');
    up.innerHTML = `${icon('image')}Adicionar fotos`;
    const input = el('input', 'vh');
    input.type = 'file';
    input.id = 'f-photos';
    input.accept = 'image/*';
    input.multiple = true;
    up.append(input);
    head.append(lbl, up);
    box.append(head, el('p', 'group-note', `A primeira foto é a capa. Até ${MAX_PHOTOS} fotos.`));

    if (photosError) {
      const err = el('span', 'err');
      err.id = 'f-photos-err';
      err.innerHTML = icon('err');
      err.append(document.createTextNode(photosError));
      input.setAttribute('aria-describedby', err.id);
      box.append(err);
    }

    input.addEventListener('change', async () => {
      const files = [...input.files];
      input.value = '';
      photosError = '';
      for (const file of files) {
        if (draft.photos.length >= MAX_PHOTOS) { photosError = `Até ${MAX_PHOTOS} fotos por projeto.`; break; }
        const src = await new Promise((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(r.result);
          r.onerror = () => reject(r.error);
          r.readAsDataURL(file);
        });
        draft.photos.push({ src, alt: '' });
      }
      changed();
      draw();
      holder.querySelector('#f-photos')?.focus();
    });

    if (draft.photos.length) {
      const row = el('ul', 'photo-row');
      draft.photos.forEach((ph, i) => row.append(photoCard(ph, i)));
      box.append(row);
    }
    holder.replaceChildren(box);
  }

  function move(i, delta) {
    const j = i + delta;
    [draft.photos[i], draft.photos[j]] = [draft.photos[j], draft.photos[i]];
    changed();
    draw();
    const label = delta < 0 ? `Mover foto ${j + 1} para a esquerda` : `Mover foto ${j + 1} para a direita`;
    const fallback = `Mover foto ${j + 1} para a ${delta < 0 ? 'direita' : 'esquerda'}`;
    (holder.querySelector(`[aria-label="${label}"]`) || holder.querySelector(`[aria-label="${fallback}"]`))?.focus();
  }

  function photoCard(ph, i) {
    // <!-- MudCard: MudImage ObjectFit.Cover + MudChip "Capa" + MudTextField alt + MudIconButtons -->
    const li = el('li', 'photo-card');
    const fig = el('div', 'photo-img');
    const img = el('img');
    img.src = ph.src;
    img.alt = ph.alt || '';
    fig.append(img);
    if (i === 0) fig.append(el('span', 'chip chip--ok photo-cover', 'Capa'));
    const f = el('div', 'field');
    const lb = el('label', '', 'Descreva a foto');
    lb.htmlFor = `f-photo-${i}`;
    const alt = el('input', 'input');
    alt.id = `f-photo-${i}`;
    alt.type = 'text';
    alt.value = ph.alt || '';
    alt.addEventListener('input', () => { ph.alt = alt.value; img.alt = alt.value; changed(); });
    f.append(lb, adorned('image', alt));
    const acts = el('div', 'photo-acts');
    const n = i + 1;
    const mk = (ic, label, fn) => {
      const b = el('button', 'btn btn--icon');
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.innerHTML = icon(ic);
      b.addEventListener('click', fn);
      return b;
    };
    if (i > 0) acts.append(mk('back', `Mover foto ${n} para a esquerda`, () => move(i, -1)));
    if (i < draft.photos.length - 1) acts.append(mk('chev', `Mover foto ${n} para a direita`, () => move(i, 1)));
    acts.append(mk('trash', `Remover foto ${n}`, async () => {
      const ok = await confirmDialog({
        title: 'Remover esta foto?',
        body: 'A foto sai do projeto quando você salvar.',
        confirmLabel: 'Remover',
        danger: true,
      });
      if (!ok) return;
      draft.photos.splice(i, 1);
      photosError = '';
      changed();
      draw();
      holder.querySelector('#f-photos')?.focus();
    }));
    li.append(fig, f, acts);
    return li;
  }

  draw();
  return holder;
}

/** "Ver como a família vê": the form as on the site, with the unsaved changes. */
function previewRow(draft) {
  const row = el('div', 'ed-preview');
  // <!-- MudButton Variant.Outlined StartIcon=Visibility → IDialogService.ShowAsync<SignupFlow>(FullScreen on phones) -->
  const b = el('button', 'btn btn--outlined');
  b.type = 'button';
  b.innerHTML = icon('eye');
  b.append('Ver como a família vê');
  b.addEventListener('click', () => {
    const box = el('div');
    const dlg = openDialog({ title: 'Ver como a família vê', body: box, actions: [{ label: 'Fechar' }], className: 'dialog--full dialog--flow' });
    renderSignupFlow(box, structuredClone(draft), { preview: true, onExit: () => dlg.close() });
    box.querySelector('.q')?.focus();
  });
  row.append(b, el('span', 'group-note', 'Abre o formulário como no site, com as mudanças ainda não salvas. Nada é salvo.'));
  return row;
}

// ---------- section page ----------

/** `flow`: 'edit' (from the overview), 'new' (nothing stored yet) or 'chain' (the steps after creating). */
function renderSection(main, project, key, flow) {
  const section = SECTIONS[key];
  const isNew = flow === 'new';
  const published = project.status === 'published';
  const base = isNew ? LIST : projectRoute(project.id);
  const draft = structuredClone(project);
  const baseline = JSON.stringify(draft);
  if (!isNew) lastTab = { id: project.id, tab: section.tab };

  const notes = notesBox();
  const box = el('section', 'panel');
  let preview = null;

  function changed() {
    notes.replaceChildren();
    if (preview) preview.hidden = !(draft.signup.open && draft.signup.questions.length);
  }

  const field = (...args) => textField(draft, changed, ...args);

  if (key === 'dados') {
    box.append(
      field('f-title', 'Título', 'title'),
      typeField(draft, changed),
      field('f-description', 'Descrição', 'description', { multiline: true, help: 'O que a pessoa vai fazer e aprender.' }),
      field('f-audience', 'Para quem', 'audience', { help: 'Por exemplo: crianças de 6 a 10 anos.' }),
    );
  } else if (key === 'datas') {
    const dates = el('div', 'field-pair');
    dates.append(field('f-start', 'Início', 'startDate', { type: 'date' }), field('f-end', 'Término', 'endDate', { type: 'date' }));
    box.append(
      field('f-when', 'Dias e horários', 'when', { help: 'Por exemplo: terças e quintas, 14h às 16h.' }),
      field('f-where', 'Local', 'where'),
      dates,
    );
  } else if (key === 'fotos') {
    box.append(photosEditor(draft, changed));
  } else {
    const holder = el('div', 'ed-col');
    if (key === 'perguntas') {
      preview = previewRow(draft);
      box.append(preview);
    }
    box.append(holder);
    renderInscricaoTab(holder, draft, changed, key);
    changed();
  }

  /** The save rules of the section's own fields; false when one fails. */
  function valid() {
    const errors = [];
    if (key === 'dados' && !draft.title.trim()) errors.push(['f-title', 'Dê um título ao projeto.']);
    if (key === 'datas' && draft.startDate && draft.endDate && draft.endDate < draft.startDate) {
      errors.push(['f-end', 'A data de término vem depois do início.']);
    }
    for (const [id, message] of errors) setErr(box.querySelector(`#${id}`), id, message);
    if (errors.length) box.querySelector(`#${errors[0][0]}`).focus();
    return !errors.length;
  }

  /** The stored project with only this section's part replaced. */
  function merged() {
    if (isNew) return { ...structuredClone(draft), id: slugFor(draft.title) };
    const target = structuredClone(findProject(project.id) ?? project);
    for (const k of section.keys ?? []) target[k] = structuredClone(draft[k]);
    for (const k of section.signupKeys ?? []) target.signup[k] = structuredClone(draft.signup[k]);
    return target;
  }

  function save() {
    if (!valid()) return;
    // A project already on the site cannot lose the only way to take part.
    if (published && key === 'inscricao') {
      const errors = validateForPublish(draft).filter((e) => e.field === 'howToJoin');
      if (errors.length) {
        drawBlockers(notes, errors, (a, err) => {
          a.href = `#f-${err.field}`;
          a.addEventListener('click', (e) => { e.preventDefault(); box.querySelector(`#f-${err.field}`)?.focus(); });
        });
        notes.querySelector('a').focus();
        return;
      }
    }
    const candidate = { ...merged(), updatedOn: today() };
    if (!saveProject(candidate)) return;
    const saved = projectRoute(candidate.id);
    toast('Projeto salvo');
    if (isNew) replace(`${saved}/fotos/continuar`);
    else if (flow === 'chain') replace(CHAIN[key] ? `${saved}/${CHAIN[key]}/continuar` : saved);
    else go(saved);
  }

  let label = 'Salvar e continuar';
  if (flow === 'edit') label = published ? 'Salvar e atualizar o site' : 'Salvar';

  const page = el('div', 'ed ed-page pr-ed');
  page.append(backLink(base, isNew ? 'Projetos' : project.title || 'Sem título'), heading(section.title));
  if ((key === 'depois' || key === 'perguntas') && !project.signup.open) {
    const note = el('div', 'note');
    note.innerHTML = icon('info');
    note.append(el('div', '', 'As inscrições não estão abertas pelo site. O que você preparar aqui só aparece quando abrir.'));
    page.append(note);
  }
  page.append(notes, box, ...editActions(base, save, label));
  main.replaceChildren(page);
  guardLeave(() => JSON.stringify(draft) !== baseline);

  if (pendingFocus?.id === project.id) {
    const target = `#f-${pendingFocus.field}`;
    queueMicrotask(() => box.querySelector(target)?.focus()); // after the router focuses the h1
  }
  pendingFocus = null;
}

// ---------- routes ----------

function render(main, params, chain = false) {
  if (params.id === 'novo') return renderSection(main, blankProject(), 'dados', 'new');
  const project = findProject(params.id);
  if (!project) return notFound(main);
  const key = params.secao;
  if (!key || !Object.hasOwn(SECTIONS, key) || (chain && !Object.hasOwn(CHAIN, key))) return renderOverview(main, project);
  return renderSection(main, project, key, chain ? 'chain' : 'edit');
}

// The section routes come first: the first matching route wins.
addRoute('#/admin/projetos/:id/:secao/continuar', (main, params) => render(main, params, true), 'admin');
addRoute('#/admin/projetos/:id/:secao', (main, params) => render(main, params), 'admin');
addRoute('#/admin/projetos/:id', (main, params) => render(main, params), 'admin');
