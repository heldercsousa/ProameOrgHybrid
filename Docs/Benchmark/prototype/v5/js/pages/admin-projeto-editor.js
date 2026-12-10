// Project editor (ProjectEditor.razor): two tabs, Projeto and Inscrição. Saves as draft; Publicar runs the
// publish rules from projects.js. Leaving with unsaved changes asks first (NavigationLock).
import { addRoute, setLeaveGuard, replace } from '../router.js';
import { getProjects, saveProject, getTypes, addType, signupCount, today } from '../store.js';
import { projectState, adminChip, validateForPublish } from '../projects.js';
import { icon, openDialog, confirmDialog, toast } from '../ui.js';
import { renderInscricaoTab } from './form-builder.js';
import { renderSignupFlow } from './inscricao.js';

const MAX_PHOTOS = 6;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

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
  const taken = new Set(getProjects().map((p) => p.id));
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  return id;
}

function render(main, params) {
  const isNew = params.id === 'novo';
  const stored = isNew ? null : getProjects().find((p) => p.id === params.id);
  if (!isNew && !stored) {
    const h1 = el('h1', 't-h1', 'Projeto não encontrado');
    const back = el('a', 'btn btn--tonal');
    back.href = '#/admin/projetos';
    back.innerHTML = `${icon('back')}Voltar para Projetos`;
    main.replaceChildren(h1, el('p', 'muted', 'Ele pode ter sido apagado.'), back);
    return;
  }

  const draft = structuredClone(stored ?? blankProject());
  let baseline = JSON.stringify(draft);
  let tab = 'projeto';
  let publishErrors = [];
  const fieldErrors = {}; // field id → message (Salvar validation)
  let photosError = '';
  const isDirty = () => JSON.stringify(draft) !== baseline;

  setLeaveGuard(() => {
    if (!isDirty()) return true;
    return new Promise((resolve) => {
      let ok = false;
      // <!-- MudMessageBox: leave with unsaved changes -->
      openDialog({
        title: 'Sair sem salvar?',
        body: 'As alterações deste projeto ainda não foram salvas.',
        actions: [
          { label: 'Continuar editando', variant: 'text' },
          { label: 'Sair sem salvar', variant: 'danger', onClick: () => { ok = true; } },
        ],
        onClose: () => resolve(ok),
      });
    });
  });

  const wrap = el('div', 'ed');
  main.replaceChildren(wrap);

  function changed() {
    drawPreviewRow();
    publishErrors = [];
    drawNotes();
    drawBadges();
  }

  // ---------- head + actions ----------
  function actionButtons() {
    const published = draft.status === 'published';
    const btns = [];
    if (published) {
      // <!-- MudButton Variant.Filled OnClick=SaveAndUpdate -->
      const save = el('button', 'btn btn--filled', 'Salvar e atualizar o site');
      save.type = 'button';
      save.addEventListener('click', () => save_());
      // <!-- MudMenu Icon=MoreVert AriaLabel="Mais ações" → MudMenuItem "Tirar do site" -->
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
      item.addEventListener('click', () => { closeMenu(); unpublish(); });
      box.append(more, menu);
      btns.push(save, box);
    } else {
      const save = el('button', 'btn btn--outlined', 'Salvar');
      save.type = 'button';
      save.addEventListener('click', () => save_());
      const pub = el('button', 'btn btn--filled', 'Publicar');
      pub.type = 'button';
      pub.addEventListener('click', () => publish());
      btns.push(save, pub);
    }
    return btns;
  }

  function drawHead() {
    const head = el('div', 'ed-head');
    const titleBox = el('div');
    const h1 = el('h1', 't-h1', stored?.title || (isNew ? 'Novo projeto' : 'Sem título'));
    h1.tabIndex = -1;
    titleBox.append(h1);
    if (!isNew) {
      const c = adminChip(projectState(draft, today(), signupCount(draft.id)));
      titleBox.append(el('span', `chip ${c.cls}`, c.label));
    }
    const acts = el('div', 'acts');
    acts.append(...actionButtons());
    head.append(titleBox, acts);
    return head;
  }

  // ---------- tabs ----------
  const tabsBar = el('div', 'tabs');
  tabsBar.setAttribute('role', 'tablist');
  tabsBar.setAttribute('aria-label', 'Partes do projeto');
  const panels = {};
  const tabBtns = {};
  for (const [key, label] of [['projeto', 'Projeto'], ['inscricao', 'Inscrição']]) {
    // <!-- MudTabs → MudTabPanel Text BadgeData -->
    const b = el('button');
    b.type = 'button';
    b.id = `tab-${key}`;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-controls', `panel-${key}`);
    b.append(el('span', '', label));
    const badge = el('span', 'tab-badge');
    badge.hidden = true;
    b.append(badge);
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
    panels[key] = panel;
  }

  function selectTab(key) {
    tab = key;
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

  // ---------- publish notes ----------
  const notes = el('div', 'ed-notes');
  notes.setAttribute('aria-live', 'polite');
  function drawNotes() {
    if (!publishErrors.length) { notes.replaceChildren(); return; }
    // <!-- MudAlert Severity.Error: list of links to each blocking field -->
    const note = el('div', 'note note--err');
    note.setAttribute('role', 'alert');
    note.innerHTML = icon('err');
    const body = el('div');
    body.append(el('strong', '', 'Antes de publicar, resolva:'));
    const ul = el('ul');
    for (const err of publishErrors) {
      const li = el('li');
      const a = el('a', '', err.message);
      a.href = `#f-${err.field}`;
      a.addEventListener('click', (e) => {
        e.preventDefault();
        selectTab(err.tab);
        const target = document.getElementById(`f-${err.field}`);
        target?.focus();
      });
      li.append(a);
      ul.append(li);
    }
    body.append(ul);
    note.append(body);
    notes.replaceChildren(note);
  }

  // ---------- Projeto panel ----------
  function setErr(input, id, message) {
    const old = document.getElementById(`${id}-err`);
    if (old) old.remove();
    if (!message) { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); return; }
    input.setAttribute('aria-invalid', 'true');
    const err = el('span', 'err');
    err.id = `${id}-err`;
    err.innerHTML = icon('err');
    err.append(document.createTextNode(message));
    input.setAttribute('aria-describedby', err.id);
    input.closest('.field')?.append(err);
  }

  function textField(id, label, key, { type = 'text', multiline = false, help = '' } = {}) {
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
      if (fieldErrors[id]) { delete fieldErrors[id]; setErr(input, id, ''); }
      changed();
    });
    f.append(lb, input);
    if (help) f.append(el('p', 'help', help));
    if (fieldErrors[id]) queueMicrotask(() => setErr(input, id, fieldErrors[id]));
    return f;
  }

  function typeField() {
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
      body.append(l, inp, el('p', 'help', 'Por exemplo: Curso, Esporte, Oficina.'));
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
    row.append(sel, add);
    f.append(lb, row);
    return f;
  }

  function photosField() {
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
    box.append(head, el('p', 'help', `A primeira foto é a capa. Até ${MAX_PHOTOS} fotos.`));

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
      drawProjeto();
      document.getElementById('f-photos')?.focus();
    });

    if (draft.photos.length) {
      const row = el('ul', 'photo-row');
      draft.photos.forEach((ph, i) => row.append(photoCard(ph, i)));
      box.append(row);
    }
    return box;
  }

  function move(i, delta) {
    const j = i + delta;
    [draft.photos[i], draft.photos[j]] = [draft.photos[j], draft.photos[i]];
    changed();
    drawProjeto();
    const label = delta < 0 ? `Mover foto ${j + 1} para a esquerda` : `Mover foto ${j + 1} para a direita`;
    const fallback = `Mover foto ${j + 1} para a ${delta < 0 ? 'direita' : 'esquerda'}`;
    (wrap.querySelector(`[aria-label="${label}"]`) || wrap.querySelector(`[aria-label="${fallback}"]`))?.focus();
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
    f.append(lb, alt);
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
      drawProjeto();
      document.getElementById('f-photos')?.focus();
    }));
    li.append(fig, f, acts);
    return li;
  }

  function drawProjeto() {
    const p = panels.projeto;
    const grid = el('div', 'ed-grid');
    const left = el('div', 'ed-col');
    left.append(
      textField('f-title', 'Título', 'title'),
      typeField(),
      textField('f-description', 'Descrição', 'description', { multiline: true, help: 'O que a pessoa vai fazer e aprender.' }),
      textField('f-audience', 'Para quem', 'audience', { help: 'Por exemplo: crianças de 6 a 10 anos.' }),
    );
    const right = el('div', 'ed-col');
    const dates = el('div', 'field-pair');
    dates.append(textField('f-start', 'Início', 'startDate', { type: 'date' }), textField('f-end', 'Término', 'endDate', { type: 'date' }));
    right.append(
      textField('f-when', 'Dias e horários', 'when', { help: 'Por exemplo: terças e quintas, 14h às 16h.' }),
      textField('f-where', 'Local', 'where'),
      dates,
    );
    grid.append(left, right);
    const next = el('p', 'muted ed-next');
    next.innerHTML = `${icon('info')}`;
    const nextLink = el('a', '', 'Próximo: monte o formulário de inscrição');
    nextLink.href = '#panel-inscricao';
    nextLink.addEventListener('click', (e) => { e.preventDefault(); selectTab('inscricao'); tabBtns.inscricao.focus(); });
    next.append(nextLink);
    p.replaceChildren(grid, photosField(), next);
  }

  // ---------- actions ----------
  function validateForSave() {
    for (const k of Object.keys(fieldErrors)) delete fieldErrors[k];
    if (!draft.title.trim()) fieldErrors['f-title'] = 'Dê um título ao projeto.';
    if (draft.startDate && draft.endDate && draft.endDate < draft.startDate) fieldErrors['f-end'] = 'A data de término vem depois do início.';
    return Object.keys(fieldErrors);
  }

  /** Writes the draft; false when validation or storage fails. */
  function persist() {
    const bad = validateForSave();
    if (bad.length) {
      selectTab('projeto');
      drawProjeto();
      queueMicrotask(() => document.getElementById(bad[0])?.focus());
      return false;
    }
    const wasNew = !draft.id;
    const candidate = structuredClone(draft);
    if (wasNew) candidate.id = slugFor(candidate.title);
    candidate.updatedOn = today();
    if (!saveProject(candidate)) return false;
    Object.assign(draft, candidate);
    baseline = JSON.stringify(draft);
    return true;
  }

  function after(message, action) {
    toast(message, action);
    replace(`#/admin/projetos/${encodeURIComponent(draft.id)}`);
  }

  /** Shows what blocks the change as links to the fields; true when something does. */
  function blocked(errors) {
    publishErrors = errors;
    if (!errors.length) return false;
    drawNotes();
    drawBadges();
    notes.querySelector('a')?.focus();
    return true;
  }

  function save_() {
    // A project already on the site cannot lose the only way to take part.
    if (draft.status === 'published' && blocked(validateForPublish(draft).filter((e) => e.field === 'howToJoin'))) return;
    if (persist()) after('Projeto salvo');
  }

  function publish() {
    if (blocked(validateForPublish(draft))) return;
    const prev = draft.status;
    draft.status = 'published';
    if (!persist()) { draft.status = prev; return; }
    after('Projeto publicado', { href: `#/projetos/${encodeURIComponent(draft.id)}`, label: 'Ver no site' });
  }

  async function unpublish() {
    const ok = await confirmDialog({
      title: 'Tirar o projeto do site?',
      body: 'Ele volta a ser rascunho. As inscrições já recebidas continuam guardadas.',
      confirmLabel: 'Tirar do site',
      danger: true,
    });
    if (!ok) return;
    draft.status = 'draft';
    if (!persist()) { draft.status = 'published'; return; }
    after('Projeto tirado do site');
  }

  // ---------- preview ("Ver como a família vê") ----------
  const previewRow = el('div', 'ed-preview');
  function drawPreviewRow() {
    const s = draft.signup ?? {};
    previewRow.hidden = !(s.open && (s.questions ?? []).length);
    if (previewRow.childElementCount) return;
    // <!-- MudButton Variant.Outlined StartIcon=Visibility → IDialogService.ShowAsync<SignupFlow>(FullScreen on phones) -->
    const b = el('button', 'btn btn--outlined');
    b.type = 'button';
    b.innerHTML = icon('eye');
    b.append('Ver como a família vê');
    b.addEventListener('click', openPreview);
    previewRow.append(b, el('span', 'help', 'Abre o formulário como no site, com as mudanças ainda não salvas. Nada é salvo.'));
  }
  function openPreview() {
    const box = el('div');
    let dlg;
    dlg = openDialog({ title: 'Ver como a família vê', body: box, actions: [{ label: 'Fechar' }], className: 'dialog--full dialog--flow' });
    renderSignupFlow(box, structuredClone(draft), { preview: true, onExit: () => dlg.close() });
    box.querySelector('.q')?.focus();
  }

  // ---------- mount ----------
  const head = drawHead();
  // <!-- Mobile: bottom action bar (MudAppBar Bottom) repeating the head actions -->
  const bar = el('div', 'ed-bar');
  bar.append(...actionButtons());
  wrap.append(head, notes, tabsBar, panels.projeto, panels.inscricao, bar);
  drawProjeto();
  const builderBox = el('div');
  panels.inscricao.append(previewRow, builderBox);
  drawPreviewRow();
  renderInscricaoTab(builderBox, draft, changed);
  selectTab(tab);
  drawBadges();
}

addRoute('#/admin/projetos/:id', render, 'admin');
