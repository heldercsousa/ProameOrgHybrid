// Moment editor (MomentEditor.razor). One "Salvar"; the "Publicado no site" switch decides who sees it.
// Same patterns as the project editor: leave guard, bottom action bar on phones, photos with description.
import { addRoute, setLeaveGuard, replace } from '../router.js';
import { getMoments, getProjects, saveMoment } from '../store.js';
import { validateMoment, MAX_MOMENT_PHOTOS } from '../moments.js';
import { icon, openDialog, confirmDialog, toast, adorned } from '../ui.js';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

const blankMoment = () => ({ id: '', date: '', title: '', text: '', photos: [], projectId: '', video: '', published: false });

function slugFor(title) {
  const base = title.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'momento';
  const taken = new Set([...getMoments().map((m) => m.id), 'novo']);
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  return id;
}

function render(main, params) {
  const isNew = params.id === 'novo';
  const stored = isNew ? null : getMoments().find((m) => m.id === params.id);
  if (!isNew && !stored) {
    const back = el('a', 'btn btn--tonal');
    back.href = '#/admin/momentos';
    back.innerHTML = `${icon('back')}Voltar para Momentos`;
    main.replaceChildren(el('h1', 't-h1', 'Momento não encontrado'), el('p', 'muted', 'Ele pode ter sido apagado.'), back);
    return;
  }

  const draft = structuredClone(stored ?? blankMoment());
  let baseline = JSON.stringify(draft);
  let errors = {}; // field name (as in validateMoment) → message
  let photosError = '';

  setLeaveGuard(() => {
    if (JSON.stringify(draft) === baseline) return true;
    return new Promise((resolve) => {
      let ok = false;
      // <!-- MudMessageBox: leave with unsaved changes -->
      openDialog({
        title: 'Sair sem salvar?',
        body: 'As alterações deste momento ainda não foram salvas.',
        actions: [
          { label: 'Continuar editando', variant: 'text' },
          { label: 'Sair sem salvar', variant: 'danger', onClick: () => { ok = true; } },
        ],
        onClose: () => resolve(ok),
      });
    });
  });

  function errorNode(id, message) {
    const err = el('span', 'err');
    err.id = `${id}-err`;
    err.innerHTML = icon('err');
    err.append(document.createTextNode(message));
    return err;
  }

  function markError(input, box, name) {
    if (!errors[name]) return;
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', `${input.id}-err`);
    box.append(errorNode(input.id, errors[name]));
  }

  function clearError(input, name) {
    if (!errors[name]) return;
    delete errors[name];
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    document.getElementById(`${input.id}-err`)?.remove();
  }

  /** One labelled control bound to draft[key]. `control` is already created with its options. */
  function field(label, key, control, help = '', optional = false) {
    // <!-- MudTextField / MudSelect Variant.Outlined -->
    const f = el('div', 'field');
    const lb = el('label', '', label);
    if (optional) lb.append(' ', el('span', 'opt-tag', '(opcional)'));
    else control.setAttribute('aria-required', 'true');
    control.id = `f-m-${key === 'projectId' ? 'project' : key}`;
    lb.htmlFor = control.id;
    control.classList.add('input');
    control.value = draft[key] ?? '';
    const apply = () => { draft[key] = control.value; clearError(control, key); };
    control.addEventListener('input', apply);
    control.addEventListener('change', apply);
    f.append(lb, adorned(control.type === 'url' ? 'link' : '', control));
    if (help) f.append(el('p', 'help', help));
    markError(control, f, key);
    return f;
  }

  function input(type) {
    const n = el('input');
    n.type = type;
    return n;
  }

  function projectSelect() {
    const sel = el('select');
    for (const [value, label] of [['', 'Escolha o projeto'], ...getProjects().map((p) => [p.id, p.title || 'Sem título'])]) {
      const o = el('option', '', label);
      o.value = value;
      sel.append(o);
    }
    return sel;
  }

  function publishedSwitch() {
    // <!-- MudSwitch Label="Publicado no site" -->
    const b = el('button', 'switch');
    b.type = 'button';
    b.id = 'f-m-published';
    b.setAttribute('role', 'switch');
    const track = el('span', 'track');
    const paint = () => {
      b.setAttribute('aria-checked', String(draft.published));
      track.setAttribute('aria-checked', String(draft.published));
    };
    track.setAttribute('aria-hidden', 'true');
    b.append(el('span', '', 'Publicado no site'), track);
    b.addEventListener('click', () => { draft.published = !draft.published; paint(); });
    paint();
    return b;
  }

  function photoCard(ph, i) {
    // <!-- MudCard: MudImage ObjectFit.Cover + MudTextField alt + MudIconButton -->
    const li = el('li', 'photo-card');
    const fig = el('div', 'photo-img');
    const img = el('img');
    img.src = ph.src;
    img.alt = ph.alt || '';
    fig.append(img);
    const f = el('div', 'field');
    const lb = el('label', '', 'Descreva a foto');
    const alt = el('input', 'input');
    alt.id = `f-m-photo-${i}`;
    alt.type = 'text';
    alt.value = ph.alt || '';
    lb.htmlFor = alt.id;
    alt.addEventListener('input', () => { ph.alt = alt.value; img.alt = alt.value; clearError(alt, `photo-${i}`); });
    f.append(lb, adorned('image', alt));
    markError(alt, f, `photo-${i}`);
    const acts = el('div', 'photo-acts');
    const remove = el('button', 'btn btn--icon');
    remove.type = 'button';
    remove.setAttribute('aria-label', `Remover foto ${i + 1}`);
    remove.innerHTML = icon('trash');
    remove.addEventListener('click', async () => {
      const ok = await confirmDialog({ title: 'Remover esta foto?', body: 'A foto sai do momento quando você salvar.', confirmLabel: 'Remover', danger: true });
      if (!ok) return;
      draft.photos.splice(i, 1);
      photosError = '';
      errors = {};
      draw();
      document.getElementById('f-m-photos')?.focus();
    });
    acts.append(remove);
    li.append(fig, f, acts);
    return li;
  }

  function photosField() {
    const box = el('div', 'field photos');
    const head = el('div', 'field-row');
    // <!-- MudFileUpload T="IReadOnlyList<IBrowserFile>" Accept="image/*" -->
    const up = el('label', 'btn btn--outlined');
    up.innerHTML = `${icon('image')}Adicionar fotos`;
    const file = el('input', 'vh');
    file.type = 'file';
    file.id = 'f-m-photos';
    file.accept = 'image/*';
    file.multiple = true;
    up.append(file);
    head.append(el('span', 'label', 'Fotos'), up);
    box.append(head, el('p', 'group-note', `Até ${MAX_MOMENT_PHOTOS} fotos. A primeira aparece em destaque.`));
    if (photosError) {
      file.setAttribute('aria-describedby', 'f-m-photos-err');
      box.append(errorNode('f-m-photos', photosError));
    }
    file.addEventListener('change', async () => {
      const files = [...file.files];
      file.value = '';
      photosError = '';
      for (const f of files) {
        if (draft.photos.length >= MAX_MOMENT_PHOTOS) { photosError = `Até ${MAX_MOMENT_PHOTOS} fotos por momento.`; break; }
        const src = await new Promise((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(r.result);
          r.onerror = () => reject(r.error);
          r.readAsDataURL(f);
        });
        draft.photos.push({ src, alt: '' });
      }
      draw();
      document.getElementById('f-m-photos')?.focus();
    });
    if (draft.photos.length) {
      const row = el('ul', 'photo-row');
      row.append(...draft.photos.map(photoCard));
      box.append(row);
    }
    return box;
  }

  function save() {
    errors = Object.fromEntries(validateMoment(draft).map((e) => [e.field, e.message]));
    const bad = Object.keys(errors);
    if (bad.length) {
      draw();
      // Focus the first invalid field in screen order (left column, then right).
      const first = ['title', 'text', 'date', 'projectId', 'video'].find((k) => errors[k]) ?? bad[0];
      document.getElementById(`f-m-${first === 'projectId' ? 'project' : first}`)?.focus();
      return;
    }
    const candidate = structuredClone(draft);
    if (!candidate.id) candidate.id = slugFor(candidate.title);
    if (!saveMoment(candidate)) return; // storage full: the toast is already up and the form keeps the input
    Object.assign(draft, candidate);
    baseline = JSON.stringify(draft);
    toast('Momento salvo', draft.published ? { href: '#/momentos', label: 'Ver no site' } : undefined);
    replace(`#/admin/momentos/${encodeURIComponent(draft.id)}`);
  }

  function saveButton() {
    const b = el('button', 'btn btn--filled', 'Salvar');
    b.type = 'button';
    b.addEventListener('click', save);
    return b;
  }

  const wrap = el('div', 'ed');
  main.replaceChildren(wrap);

  function draw() {
    const head = el('div', 'ed-head');
    const titleBox = el('div');
    const h1 = el('h1', 't-h1', stored?.title || 'Novo momento');
    h1.tabIndex = -1;
    titleBox.append(h1);
    const acts = el('div', 'acts');
    acts.append(saveButton());
    head.append(titleBox, acts);

    const grid = el('div', 'ed-grid');
    const left = el('div', 'ed-col');
    const text = el('textarea');
    text.rows = 4;
    left.append(field('Título', 'title', input('text')), field('Texto', 'text', text, 'Conte em poucas linhas.'));
    const right = el('div', 'ed-col');
    right.append(
      field('Data', 'date', input('date'), 'De hoje em diante aparece como "Vai acontecer".'),
      field('Projeto', 'projectId', projectSelect()),
      field('Vídeo no YouTube', 'video', input('url'), 'Cole o endereço que começa com https://', true),
      publishedSwitch(),
    );
    grid.append(left, right);

    // <!-- Mobile: bottom action bar (MudAppBar Bottom) repeating the head action -->
    const bar = el('div', 'ed-bar');
    const cancel = el('a', 'btn btn--text', 'Cancelar'); // <!-- MudButton Variant.Text Href -->
    cancel.href = '#/admin/momentos';
    bar.append(cancel, saveButton());
    wrap.replaceChildren(head, grid, photosField(), bar);
  }

  draw();
}

addRoute('#/admin/momentos/:id', render, 'admin');
