// Admin Editais page (Editais.razor). List (MudTable → mobile cards), new/edit dialog with PDF
// picker (MudFileUpload T="IBrowserFile" Accept=".pdf" + ActivatorContent), publish / unpublish / delete.
import { addRoute } from '../router.js';
import { getEditais, saveEditais, getSettings, onChange, today } from '../store.js';
import { formatBytes, formatFullDate } from '../format.js';
import { icon, openDialog, confirmDialog, toast } from '../ui.js';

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

function update(id, patch) {
  saveEditais(getEditais().map((e) => (e.id === id ? { ...e, ...patch } : e)));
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
  const h1 = el('h1', 't-h1', 'Editais');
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
    empty.append(art, el('p', 't-h3', 'Nenhum edital ainda'),
      el('p', 'muted', 'Envie o PDF de um edital. Ele fica como rascunho até você publicar.'), addButton());
    nodes.push(empty);
  } else {
    nodes.push(table(list));
  }
  main.replaceChildren(...nodes);
}

function addButton() {
  const b = el('button', 'btn btn--filled');
  b.type = 'button';
  b.innerHTML = `${icon('add')}Novo edital`;
  b.addEventListener('click', () => editDialog(null));
  return b;
}

function table(list) {
  // <!-- MudTable Items=editais Breakpoint.Sm (rows become cards on mobile) -->
  const t = el('table', 'tbl');
  const thead = el('thead');
  const hr = el('tr');
  for (const h of ['Título', 'Situação', 'Publicado em', 'Arquivo']) hr.append(el('th', '', h));
  const ha = el('th');
  ha.append(el('span', 'vh', 'Ações'));
  hr.append(ha);
  thead.append(hr);
  const tbody = el('tbody');
  for (const e of list) tbody.append(row(e));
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

function row(e) {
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

  tr.append(cell('Título', e.title), cell('Situação', chip),
    cell('Publicado em', published ? formatFullDate(e.publishedOn) : '—'), cell('Arquivo', file), acts);
  return tr;
}

function publish(e) {
  update(e.id, { status: 'published', publishedOn: today() });
  toast('Edital publicado', { label: 'Ver em Transparência', href: '#/transparencia' });
}

async function unpublish(e) {
  const ok = await confirmDialog({
    title: `Despublicar "${e.title}"?`,
    body: 'O PDF sai da página Transparência e volta a ser rascunho. Você pode publicar de novo quando quiser.',
    confirmLabel: 'Despublicar',
  });
  if (!ok) return;
  update(e.id, { status: 'draft', publishedOn: null });
  toast('Edital despublicado');
}

async function remove(e) {
  const gone = 'Quem já baixou continua com a cópia. Não dá para desfazer.';
  const ok = await confirmDialog({
    title: `Excluir "${e.title}"?`,
    body: e.status === 'published' ? `O PDF sai da página Transparência. ${gone}` : gone,
    confirmLabel: 'Excluir edital',
    danger: true,
  });
  if (!ok) return;
  saveEditais(getEditais().filter((x) => x.id !== e.id));
  toast('Edital excluído');
}

/** New (existing = null) or edit dialog. Saving happens after the dialog closes. */
function editDialog(existing) {
  const maxMb = getSettings().editalMaxMb;
  const n = ++seq;
  let chosen = existing ? { fileName: existing.fileName, size: existing.size, sha256: existing.sha256 } : null;
  let pending = null;

  const body = el('div');

  // <!-- MudTextField Label="Título do edital" Required -->
  const fTitle = el('div', 'field');
  const lbl = el('label', '', 'Título do edital');
  lbl.htmlFor = `ed-title-${n}`;
  const input = el('input', 'input');
  input.type = 'text';
  input.id = `ed-title-${n}`;
  input.value = existing ? existing.title : '';
  const titleErr = el('span');
  titleErr.id = `ed-title-err-${n}`;
  titleErr.hidden = true;
  fTitle.append(lbl, input, titleErr);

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
  body.append(fTitle, fFile);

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

  input.setAttribute('aria-describedby', titleErr.id);
  input.addEventListener('input', () => { if (input.value.trim()) setErr(titleErr, input, null); });
  drawFile();

  function save() {
    const title = input.value.trim();
    setErr(titleErr, input, title ? null : 'Escreva o título do edital.');
    const fi = slot.querySelector('input[type=file]');
    setErr(fileErr, fi, chosen ? null : 'Escolha um arquivo PDF.');
    if (!title) { input.focus(); return false; }
    if (!chosen) { (fi || input).focus(); return false; }
    pending = { title, ...chosen };
    return true;
  }

  openDialog({
    title: existing ? 'Editar edital' : 'Novo edital',
    body,
    actions: [
      { label: 'Cancelar', variant: 'text' },
      { label: existing ? 'Salvar' : 'Salvar como rascunho', variant: 'filled', onClick: save },
    ],
    onClose: () => {
      if (!pending) return;
      if (existing) {
        update(existing.id, pending);
        toast('Edital atualizado');
      } else {
        saveEditais([...getEditais(), {
          id: `ed-${Date.now()}`, ...pending, status: 'draft', publishedOn: null, createdOn: today(),
        }]);
        toast('Edital salvo como rascunho');
      }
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
