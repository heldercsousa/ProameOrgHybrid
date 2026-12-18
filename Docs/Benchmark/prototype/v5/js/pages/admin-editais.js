// Admin Documentos page (Documentos.razor). List (MudTable → mobile cards), new/edit dialog with category
// (MudSelect) and PDF picker (MudFileUpload T="IBrowserFile" Accept=".pdf" + ActivatorContent),
// publish / unpublish / delete, and the category list (MudList) with rename / delete.
import { addRoute } from '../router.js';
import { getEditais, saveEditais, getCategories, renameCategory, deleteCategory, getSettings, onChange, today } from '../store.js';
import { categoryNameError, cleanCategoryName } from '../categories.js';
import { formatBytes, formatFullDate } from '../format.js';
import { icon, openDialog, confirmDialog, toast, adorned } from '../ui.js';

/** SHA-256 of a file as lowercase hex (the API records it; stored file stays byte-identical). */
export async function sha256Hex(file) {
  const buf = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Returns the pt-BR error for an unusable PDF, or null when the file is fine. */
export function validatePdf(file, maxMb) {
  if (!file) return 'Escolha um arquivo PDF.';
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
  if (!isPdf) return 'Este arquivo não é PDF. Escolha um arquivo .pdf.';
  if (!file.size) return 'Este arquivo está vazio. Escolha outro PDF.';
  if (file.size > maxMb * 1024 * 1024) return `O arquivo tem ${formatBytes(file.size)}. Escolha um PDF de até ${maxMb} MB.`;
  return null;
}

/** Option value of "Nova categoria" in the category select. */
const NEW = '__new';

let mounted = null;
let seq = 0;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function sorted(list) {
  const drafts = list.filter((e) => e.status !== 'published').sort((a, b) => (b.createdOn || '').localeCompare(a.createdOn || ''));
  const pub = list.filter((e) => e.status === 'published').sort((a, b) => (b.publishedOn || '').localeCompare(a.publishedOn || ''));
  return [...drafts, ...pub];
}

/** Shows or clears the error under a field. */
function setErr(node, field, msg) {
  node.hidden = !msg;
  node.className = msg ? 'err' : ''; // only a shown error carries the class
  node.innerHTML = msg ? `<svg class="ico ico--s" aria-hidden="true"><use href="#i-err"/></svg>` : '';
  if (msg) node.append(msg);
  if (field) {
    if (msg) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }
}

/** Labelled control with its (hidden) error line. */
function textField(id, label, control, ico = '') {
  const box = el('div', 'field');
  const lbl = el('label', '', label);
  lbl.htmlFor = id;
  control.id = id;
  const err = el('span');
  err.id = `${id}-err`;
  err.hidden = true;
  control.setAttribute('aria-describedby', err.id);
  box.append(lbl, adorned(ico, control), err);
  return { box, err };
}

function textInput(value) {
  const i = el('input', 'input');
  i.type = 'text';
  i.value = value;
  return i;
}

/** Dialogs redraw the list under them, so the opener may be gone when they close. */
function keepFocus() {
  const a = document.activeElement;
  if (!a || a === document.body || !document.contains(a)) mounted?.querySelector('h1')?.focus();
}

function update(id, patch) {
  return saveEditais(getEditais().map((e) => (e.id === id ? { ...e, ...patch } : e)));
}

function render(main) {
  mounted = main;
  draw();
}

function draw() {
  const main = mounted;
  const list = sorted(getEditais());

  // <!-- MudStack Row Justify.SpaceBetween: MudText Typo.h1 + MudButton Variant.Filled StartIcon=Add -->
  const top = el('div', 'main-top');
  const head = el('div');
  const h1 = el('h1', 't-h1', 'Documentos');
  h1.tabIndex = -1;
  head.append(h1, el('p', 'muted', 'Documentos públicos que aparecem em Transparência.'));
  const add = addButton();
  top.append(head, list.length ? add : '');

  const nodes = [top];
  if (!list.length) {
    // <!-- Empty state: illustration + MudText + MudButton -->
    const empty = el('div', 'empty');
    const art = el('div', 'empty-art');
    art.setAttribute('aria-hidden', 'true');
    empty.append(art, el('p', 't-h3', 'Nenhum documento ainda'),
      el('p', 'muted', 'Envie o PDF de um documento. Ele fica como rascunho até você publicar.'), addButton());
    nodes.push(empty);
  } else {
    nodes.push(table(list));
  }
  nodes.push(categorySection(list));
  main.replaceChildren(...nodes);
}

function categorySection(list) {
  const box = el('section', 'cats');
  const h2 = el('h2', 't-h2', 'Categorias');
  h2.id = 'cats-title';
  box.setAttribute('aria-labelledby', h2.id);
  const hint = el('p', 'muted', 'Só dá para excluir uma categoria que nenhum documento usa.');
  hint.id = 'cats-hint';
  // <!-- MudList: one MudListItem per category + MudIconButton Edit / Delete -->
  const ul = el('ul', 'cat-list');
  for (const c of getCategories()) {
    const used = list.filter((d) => d.categoryId === c.id).length;
    const li = el('li');
    const txt = el('div', 'cat-txt');
    txt.append(el('strong', '', c.name),
      el('span', 't-small muted', used === 0 ? 'Nenhum documento' : used === 1 ? '1 documento' : `${used} documentos`));
    const rename = el('button', 'btn btn--text');
    rename.type = 'button';
    rename.setAttribute('aria-label', `Renomear categoria ${c.name}`);
    rename.innerHTML = `${icon('edit')}Renomear`;
    rename.addEventListener('click', () => renameDialog(c));
    const del = el('button', 'btn btn--text btn--icon');
    del.type = 'button';
    del.setAttribute('aria-label', `Excluir categoria ${c.name}`);
    del.innerHTML = icon('trash');
    del.disabled = used > 0;
    if (used) del.setAttribute('aria-describedby', hint.id);
    del.addEventListener('click', () => removeCategory(c));
    li.append(txt, rename, del);
    ul.append(li);
  }
  box.append(h2, hint, ul);
  return box;
}

function renameDialog(category) {
  const input = textInput(category.name);
  const { box, err } = textField(`cat-name-${++seq}`, 'Nome da categoria', input);
  input.addEventListener('input', () => setErr(err, input, null));
  let saved = false;
  const save = () => {
    const msg = categoryNameError(input.value, getCategories(), category.id);
    setErr(err, input, msg);
    if (msg) { input.focus(); return false; }
    saved = renameCategory(category.id, input.value);
    return saved;
  };
  openDialog({
    title: 'Renomear categoria',
    body: box,
    actions: [{ label: 'Cancelar', variant: 'text' }, { label: 'Salvar', variant: 'filled', onClick: save }],
    onClose: () => {
      if (saved) toast('Categoria renomeada');
      keepFocus();
    },
  });
}

async function removeCategory(category) {
  const ok = await confirmDialog({
    title: `Excluir a categoria "${category.name}"?`,
    body: 'Nenhum documento usa esta categoria. Não dá para desfazer.',
    confirmLabel: 'Excluir categoria',
    danger: true,
  });
  if (ok && deleteCategory(category.id)) toast('Categoria excluída');
  keepFocus();
}

function addButton() {
  const b = el('button', 'btn btn--filled');
  b.type = 'button';
  b.innerHTML = `${icon('add')}Novo documento`;
  b.addEventListener('click', () => editDialog(null));
  return b;
}

function table(list) {
  // <!-- MudTable Items=editais Breakpoint.Sm (rows become cards on mobile) -->
  const t = el('table', 'tbl');
  const thead = el('thead');
  const hr = el('tr');
  for (const h of ['Título', 'Categoria', 'Situação', 'Publicado em', 'Arquivo']) hr.append(el('th', '', h));
  const ha = el('th');
  ha.append(el('span', 'vh', 'Ações'));
  hr.append(ha);
  thead.append(hr);
  const tbody = el('tbody');
  const names = new Map(getCategories().map((c) => [c.id, c.name]));
  for (const e of list) tbody.append(row(e, names.get(e.categoryId) ?? '—'));
  t.append(thead, tbody);
  return t;
}

function cell(k, content) {
  const td = el('td');
  td.dataset.k = k;
  if (typeof content === 'string') td.textContent = content;
  else td.append(content);
  return td;
}

function row(e, category) {
  const tr = el('tr');
  const published = e.status === 'published';
  // <!-- MudChip Color.Success / Color.Default -->
  const chip = el('span', published ? 'chip chip--ok' : 'chip chip--soon', published ? 'Publicado' : 'Rascunho');
  const file = el('span');
  file.append(el('span', '', e.fileName), document.createElement('br'), el('span', 'muted', formatBytes(e.size)));

  const acts = el('td');
  acts.dataset.k = 'Ações';
  const pubBtn = el('button', published ? 'btn btn--text' : 'btn btn--tonal', published ? 'Despublicar' : 'Publicar');
  pubBtn.type = 'button';
  pubBtn.addEventListener('click', () => (published ? unpublish(e) : publish(e)));
  const editBtn = el('button', 'btn btn--text');
  editBtn.type = 'button';
  editBtn.innerHTML = `${icon('edit')}Editar`;
  editBtn.addEventListener('click', () => editDialog(e));
  // <!-- MudIconButton Icon=Delete AriaLabel="Excluir {title}" -->
  const del = el('button', 'btn btn--text btn--icon');
  del.type = 'button';
  del.setAttribute('aria-label', `Excluir ${e.title}`);
  del.innerHTML = icon('trash');
  del.addEventListener('click', () => remove(e));
  acts.append(pubBtn, editBtn, del);

  tr.append(cell('Título', e.title), cell('Categoria', category), cell('Situação', chip),
    cell('Publicado em', published ? formatFullDate(e.publishedOn) : '—'), cell('Arquivo', file), acts);
  return tr;
}

function publish(e) {
  if (!update(e.id, { status: 'published', publishedOn: today() })) return;
  toast('Documento publicado', { label: 'Ver em Transparência', href: '#/transparencia' });
}

async function unpublish(e) {
  const ok = await confirmDialog({
    title: `Despublicar "${e.title}"?`,
    body: 'O PDF sai da página Transparência e volta a ser rascunho. Você pode publicar de novo quando quiser.',
    confirmLabel: 'Despublicar',
  });
  if (!ok) return;
  if (update(e.id, { status: 'draft', publishedOn: null })) toast('Documento despublicado');
}

async function remove(e) {
  const gone = 'Quem já baixou continua com a cópia. Não dá para desfazer.';
  const ok = await confirmDialog({
    title: `Excluir "${e.title}"?`,
    body: e.status === 'published' ? `O PDF sai da página Transparência. ${gone}` : gone,
    confirmLabel: 'Excluir documento',
    danger: true,
  });
  if (!ok) return;
  if (saveEditais(getEditais().filter((x) => x.id !== e.id))) toast('Documento excluído');
}

/** New (existing = null) or edit dialog. A failed save keeps the dialog open with what was typed. */
function editDialog(existing) {
  const maxMb = getSettings().editalMaxMb;
  const n = ++seq;
  let chosen = existing ? { fileName: existing.fileName, size: existing.size, sha256: existing.sha256 } : null;
  let done = null;

  const body = el('div');

  // <!-- MudTextField Label="Título do documento" Required -->
  const input = textInput(existing ? existing.title : '');
  const { box: fTitle, err: titleErr } = textField(`ed-title-${n}`, 'Título do documento', input, 'doc');

  // <!-- MudSelect Label="Categoria" Required; "Nova categoria" reveals a MudTextField -->
  const select = el('select', 'input');
  const option = (value, label) => { const o = el('option', '', label); o.value = value; return o; };
  select.append(option('', 'Escolha uma categoria'), ...getCategories().map((c) => option(c.id, c.name)),
    option(NEW, 'Nova categoria'));
  select.value = existing ? existing.categoryId : '';
  const { box: fCat, err: catErr } = textField(`ed-cat-${n}`, 'Categoria', select);
  const newName = textInput('');
  const { box: fNew, err: newErr } = textField('ed-newcat', 'Nome da nova categoria', newName);
  select.addEventListener('change', () => {
    setErr(catErr, select, null);
    if (select.value === NEW) fCat.after(fNew);
    else fNew.remove();
  });
  newName.addEventListener('input', () => setErr(newErr, newName, null));

  // <!-- MudFileUpload T="IBrowserFile" Accept=".pdf" + ActivatorContent -->
  const fFile = el('div', 'field');
  const fileLbl = el('span', 'lbl', 'Arquivo PDF');
  fileLbl.id = `ed-file-lbl-${n}`;
  const slot = el('div');
  const fileErr = el('span');
  fileErr.id = `ed-file-err-${n}`;
  fileErr.hidden = true;
  const warn = el('p');
  warn.hidden = true;
  fFile.append(fileLbl, slot, fileErr, warn);
  body.append(fTitle, fCat, fFile);

  function drawFile() {
    if (chosen) {
      const box = el('div', 'file-chosen');
      const txt = el('span', 'txt', chosen.fileName);
      txt.append(el('span', '', formatBytes(chosen.size)));
      const rm = el('button', 'btn btn--icon');
      rm.type = 'button';
      rm.setAttribute('aria-label', `Remover arquivo ${chosen.fileName}`);
      rm.innerHTML = icon('close');
      rm.addEventListener('click', () => {
        chosen = null;
        warn.hidden = true; warn.className = '';
        drawFile();
        slot.querySelector('input').focus();
      });
      box.insertAdjacentHTML('afterbegin', icon('doc'));
      box.append(txt, rm);
      slot.replaceChildren(box);
      return;
    }
    const pick = el('div', 'file-pick');
    const btn = el('label', 'btn btn--outlined');
    btn.innerHTML = `${icon('doc')}Escolher PDF`;
    const fi = el('input', 'vh');
    fi.type = 'file';
    fi.accept = 'application/pdf';
    const help = el('span', 'help', `Só PDF, até ${maxMb} MB.`);
    help.id = `ed-file-help-${n}`;
    fi.setAttribute('aria-describedby', `${help.id} ${fileErr.id}`);
    fi.addEventListener('change', () => onPick(fi.files[0]));
    btn.append(fi);
    pick.append(btn, help);
    slot.replaceChildren(pick);
  }

  async function onPick(file) {
    const fi = slot.querySelector('input[type=file]');
    const msg = validatePdf(file, maxMb);
    setErr(fileErr, fi, msg);
    if (msg) { if (fi) fi.value = ''; return; }
    const sha = await sha256Hex(file);
    chosen = { fileName: file.name, size: file.size, sha256: sha };
    const dup = getEditais().find((x) => x.sha256 === sha && (!existing || x.id !== existing.id));
    warn.hidden = !dup;
    warn.className = dup ? 'note note--warn' : '';
    if (dup) {
      warn.replaceChildren();
      warn.insertAdjacentHTML('afterbegin', icon('warn'));
      warn.append(`Este PDF já foi enviado como "${dup.title}". Confira se é o arquivo certo antes de salvar.`);
    }
    drawFile();
    slot.querySelector('.file-chosen button').focus();
  }

  input.addEventListener('input', () => { if (input.value.trim()) setErr(titleErr, input, null); });
  drawFile();

  function save() {
    const title = input.value.trim();
    const isNew = select.value === NEW;
    const nameMsg = isNew ? categoryNameError(newName.value, getCategories()) : null;
    setErr(titleErr, input, title ? null : 'Escreva o título do documento.');
    setErr(catErr, select, select.value ? null : 'Escolha a categoria.');
    setErr(newErr, newName, nameMsg);
    const fi = slot.querySelector('input[type=file]');
    setErr(fileErr, fi, chosen ? null : 'Escolha um arquivo PDF.');
    if (!title) { input.focus(); return false; }
    if (!select.value) { select.focus(); return false; }
    if (nameMsg) { newName.focus(); return false; }
    if (!chosen) { (fi || input).focus(); return false; }

    const category = isNew ? { id: `cat-${Date.now()}`, name: cleanCategoryName(newName.value) } : null;
    const data = { title, categoryId: category ? category.id : select.value, ...chosen };
    const list = existing
      ? getEditais().map((e) => (e.id === existing.id ? { ...e, ...data } : e))
      : [...getEditais(), { id: `ed-${Date.now()}`, ...data, status: 'draft', publishedOn: null, createdOn: today() }];
    if (!saveEditais(list, category)) return false;
    done = existing ? 'Documento atualizado' : 'Documento salvo como rascunho';
    return true;
  }

  openDialog({
    title: existing ? 'Editar documento' : 'Novo documento',
    body,
    actions: [
      { label: 'Cancelar', variant: 'text' },
      { label: existing ? 'Salvar' : 'Salvar como rascunho', variant: 'filled', onClick: save },
    ],
    onClose: () => {
      if (done) toast(done);
      keepFocus();
    },
  });
}

onChange(() => {
  if (!mounted || !document.contains(mounted)) return;
  draw();
  const a = document.activeElement;
  if (!a || a === document.body || !document.contains(a)) mounted.querySelector('h1').focus();
});

addRoute('#/admin/editais', render, 'admin');
