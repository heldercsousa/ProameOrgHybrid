// Admin page editor (PaginaEditor.razor, route /admin/paginas/{id}).
// A page is a title plus an ordered list of blocks. Rules (types, new block, validation, move) live in page-rules.js.
// Leaving with unsaved edits is not guarded in the prototype (final code: NavigationLock).
import { addRoute } from '../router.js';
import { getPage, savePage, onChange } from '../store.js';
import { BLOCK_TYPES, blockType, LINK_TARGETS, PAGE_ROUTES, newBlock, validatePage, moveBlock } from '../page-rules.js';
import { icon, toast } from '../ui.js';

let mounted = null;
let pageId = null;
let draft = null;
let errors = {};
let dirty = false;
let busy = false;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

const route = () => `#/admin/paginas/${pageId}`;
/** Error key (`title`, `<blockId>.<field>`, `<blockId>.items.<i>.title`) → control id. */
const ctlId = (key) => (key === 'title' ? 'pg-title' : `f-${key.replaceAll('.', '-')}`);

function render(main, params) {
  mounted = main;
  pageId = params.id;
  const stored = getPage(pageId);
  draft = stored ? structuredClone(stored) : null;
  errors = {};
  dirty = false;
  draw();
}

function errorFor(control, key, host) {
  const msg = errors[key];
  const help = control.dataset.help;
  if (!msg) return;
  control.setAttribute('aria-invalid', 'true');
  const err = el('span', 'err');
  err.id = `${control.id}-err`;
  err.innerHTML = icon('err');
  err.append(document.createTextNode(msg));
  control.setAttribute('aria-describedby', [help, err.id].filter(Boolean).join(' '));
  host.append(err);
}

/** <!-- MudTextField Label Variant.Outlined (Lines=4 when multiline) HelperText --> */
function textField(key, label, value, onInput, { multiline = false, help = '', optional = false } = {}) {
  const id = ctlId(key);
  const f = el('div', 'field');
  const lb = el('label', '', label);
  lb.htmlFor = id;
  if (optional) lb.append(' ', el('span', 'opt-tag', '(opcional)'));
  const input = el(multiline ? 'textarea' : 'input', 'input');
  input.id = id;
  if (multiline) input.rows = 4; else input.type = 'text';
  input.value = value ?? '';
  input.addEventListener('input', () => { onInput(input.value); dirty = true; delete errors[key]; });
  f.append(lb, input);
  if (help) {
    const h = el('span', 'help', help);
    h.id = `${id}-help`;
    input.dataset.help = h.id;
    input.setAttribute('aria-describedby', h.id);
    f.append(h);
  }
  errorFor(input, key, f);
  return f;
}

/** <!-- MudSelect T="string" Variant.Outlined (internal pages) --> */
function linkSelect(key, label, value, onPick) {
  const id = ctlId(key);
  const f = el('div', 'field');
  const lb = el('label', '', label);
  lb.htmlFor = id;
  const sel = el('select', 'input');
  sel.id = id;
  for (const [hash, name] of LINK_TARGETS) {
    const o = el('option', '', name);
    o.value = hash;
    sel.append(o);
  }
  sel.value = value;
  sel.addEventListener('change', () => { onPick(sel.value); dirty = true; });
  f.append(lb, sel);
  return f;
}

function iconButton(id, ico, label, onClick) {
  // <!-- MudIconButton Icon=... aria-label -->
  const b = el('button', 'btn btn--text btn--icon');
  b.type = 'button';
  b.id = id;
  b.innerHTML = icon(ico);
  b.setAttribute('aria-label', label);
  b.addEventListener('click', onClick);
  return b;
}

function imageFields(b) {
  // <!-- MudFileUpload T="IBrowserFile" Accept="image/*" + ActivatorContent (MudButton) — no size limit, no resize/crop -->
  const box = el('div', 'field');
  const lbl = el('span', 'lbl', 'Imagem');
  lbl.id = `f-${b.id}-src-lbl`;
  const file = el('input', 'vh');
  file.type = 'file';
  file.accept = 'image/*';
  file.tabIndex = -1;
  file.id = `f-${b.id}-file`;
  file.setAttribute('aria-hidden', 'true');
  const pick = el('button', 'btn btn--outlined');
  pick.type = 'button';
  pick.id = ctlId(`${b.id}.src`);
  pick.innerHTML = icon('image');
  pick.append(b.src ? 'Trocar imagem' : 'Escolher imagem');
  pick.setAttribute('aria-describedby', lbl.id);
  pick.addEventListener('click', () => file.click());
  file.addEventListener('change', () => {
    const f = file.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      b.src = String(reader.result);
      dirty = true;
      delete errors[`${b.id}.src`];
      draw(`#${pick.id}`);
    };
    reader.readAsDataURL(f);
  });
  box.append(lbl);
  if (b.src) {
    const img = el('img', 'block-img');
    img.src = b.src;
    img.alt = '';
    box.append(img);
  }
  box.append(pick, file);
  errorFor(pick, `${b.id}.src`, box);
  return [
    box,
    textField(`${b.id}.alt`, 'Descrição da imagem para quem não enxerga', b.alt, (v) => { b.alt = v; }),
    textField(`${b.id}.caption`, 'Legenda', b.caption, (v) => { b.caption = v; }, { optional: true }),
  ];
}

function listFields(b) {
  // <!-- MudPaper Outlined per item: MudTextField Título + MudTextField Texto + MudButton Remover -->
  const wrap = el('div', 'list-items');
  b.items.forEach((it, i) => {
    const card = el('div', 'list-item');
    card.setAttribute('role', 'group');
    card.setAttribute('aria-label', `Item ${i + 1}`);
    const rm = el('button', 'btn btn--text');
    rm.type = 'button';
    rm.id = `act-${b.id}-item-${i}-rm`;
    rm.innerHTML = icon('trash');
    rm.append(`Remover item ${i + 1}`);
    rm.addEventListener('click', () => {
      b.items.splice(i, 1);
      dirty = true;
      const next = b.items[i] ? i : i - 1;
      draw(next >= 0 ? `#${ctlId(`${b.id}.items.${next}.title`)}` : `#act-${b.id}-item-add`);
    });
    card.append(
      textField(`${b.id}.items.${i}.title`, 'Título', it.title, (v) => { it.title = v; }),
      textField(`${b.id}.items.${i}.text`, 'Texto', it.text, (v) => { it.text = v; }, { multiline: true }),
      rm,
    );
    wrap.append(card);
  });
  const add = el('button', 'btn btn--outlined');
  add.type = 'button';
  add.id = `act-${b.id}-item-add`;
  add.innerHTML = icon('add');
  add.append('Adicionar item');
  add.addEventListener('click', () => {
    b.items.push({ title: '', text: '' });
    dirty = true;
    draw(`#${ctlId(`${b.id}.items.${b.items.length - 1}.title`)}`);
  });
  const out = [wrap, add];
  if (errors[`${b.id}.items`]) {
    const host = el('div');
    errorFor(add, `${b.id}.items`, host);
    out.push(host);
  }
  return out;
}

function blockFields(b) {
  switch (b.type) {
    case 'faixa': return [
      textField(`${b.id}.title`, 'Título', b.title, (v) => { b.title = v; }),
      textField(`${b.id}.text`, 'Texto', b.text, (v) => { b.text = v; }, { multiline: true }),
      textField(`${b.id}.buttonLabel`, 'Texto do botão', b.buttonLabel, (v) => { b.buttonLabel = v; }, { optional: true, help: 'Deixe vazio para não mostrar o botão.' }),
      linkSelect(`${b.id}.buttonLink`, 'Destino do botão', b.buttonLink, (v) => { b.buttonLink = v; }),
    ];
    case 'titulo': return [textField(`${b.id}.text`, 'Texto do título', b.text, (v) => { b.text = v; })];
    case 'texto': return [textField(`${b.id}.text`, 'Texto', b.text, (v) => { b.text = v; },
      { multiline: true, help: 'Deixe uma linha em branco para começar outro parágrafo.' })];
    case 'imagem': return imageFields(b);
    case 'botao': return [
      textField(`${b.id}.label`, 'Texto do botão', b.label, (v) => { b.label = v; }),
      linkSelect(`${b.id}.link`, 'Destino', b.link, (v) => { b.link = v; }),
    ];
    case 'lista': return listFields(b);
    case 'projetos': {
      // <!-- MudAlert Severity.Info Variant.Text -->
      const n = el('p', 'note');
      n.innerHTML = icon('info');
      n.append(el('span', '', 'Mostra sozinho até 3 projetos com inscrições abertas. Muda quando os projetos mudam.'));
      return [n];
    }
    case 'momentos': {
      // <!-- MudAlert Severity.Info Variant.Text -->
      const n = el('p', 'note');
      n.innerHTML = icon('info');
      n.append(el('span', '', 'Mostra sozinho os 3 momentos mais recentes publicados. Sem momentos, o bloco não aparece.'));
      return [n];
    }
    default: return [];
  }
}

function blockItem(b, i, count) {
  // <!-- MudPaper Outlined (one block): kind label + fields | MudIconButton Subir / Descer / Remover -->
  const t = blockType(b.type);
  const name = `bloco ${i + 1}: ${t.label}`;
  const li = el('li', 'block');
  li.id = `blk-${b.id}`;
  li.dataset.type = b.type;
  const body = el('div', 'block-body');
  const kind = el('p', 'block-kind');
  kind.id = `blk-${b.id}-kind`;
  kind.innerHTML = icon(t.icon);
  kind.append(el('span', '', `${i + 1}. ${t.label}`));
  li.setAttribute('aria-labelledby', kind.id);
  body.append(kind, ...blockFields(b));

  const acts = el('div', 'block-acts');
  const move = (delta, ownSel, otherSel) => {
    draft.blocks = moveBlock(draft.blocks, i, delta);
    dirty = true;
    const j = i + delta;
    const edge = delta < 0 ? j === 0 : j === draft.blocks.length - 1;
    draw(edge ? otherSel : ownSel);
  };
  if (i > 0) acts.append(iconButton(`act-${b.id}-up`, 'up', `Subir ${name}`, () => move(-1, `#act-${b.id}-up`, `#act-${b.id}-dn`)));
  if (i < count - 1) acts.append(iconButton(`act-${b.id}-dn`, 'dn', `Descer ${name}`, () => move(1, `#act-${b.id}-dn`, `#act-${b.id}-up`)));
  acts.append(iconButton(`act-${b.id}-rm`, 'trash', `Remover ${name}`, () => removeBlock(i)));
  li.append(body, acts);
  return li;
}

function removeBlock(i) {
  const [gone] = draft.blocks.splice(i, 1);
  const owner = draft;
  dirty = true;
  const next = draft.blocks[i] ?? draft.blocks[i - 1];
  draw(next ? `#act-${next.id}-rm` : '.add-block .btn');
  toast('Bloco removido', {
    label: 'Desfazer',
    onClick: () => {
      if (owner !== draft || !mounted?.isConnected) return;
      draft.blocks.splice(Math.min(i, draft.blocks.length), 0, gone);
      draw(`#act-${gone.id}-rm`);
    },
  });
}

function addBlock(type) {
  const b = newBlock(type, draft);
  draft.blocks.push(b);
  dirty = true;
  draw();
  const li = document.getElementById(`blk-${b.id}`);
  (li?.querySelector('.block-body .input, .block-body button') ?? document.getElementById(`act-${b.id}-rm`))?.focus();
}

function actionButtons() {
  const site = el('a', 'btn btn--text');
  site.href = PAGE_ROUTES[pageId];
  site.innerHTML = icon('eye');
  site.append('Ver no site');
  // <!-- MudButton Variant.Filled OnClick=Save -->
  const save = el('button', 'btn btn--filled', 'Salvar');
  save.type = 'button';
  save.dataset.act = 'save';
  save.addEventListener('click', saveDraft);
  return [site, save];
}

function drawNotFound(main) {
  const back = el('a', 'back-link');
  back.href = '#/admin/paginas';
  back.innerHTML = icon('back');
  back.append('Páginas');
  const h1 = el('h1', 't-h1', 'Página não encontrada');
  h1.tabIndex = -1;
  const p = el('p', 'muted', 'Esta página não existe. Volte à lista de páginas.');
  const wrap = el('div', 'ed-page');
  wrap.append(back, h1, p);
  main.replaceChildren(wrap);
}

function draw(focusSel) {
  const main = mounted;
  if (!main?.isConnected) return;
  if (!draft) { drawNotFound(main); return; }

  const back = el('a', 'back-link');
  back.href = '#/admin/paginas';
  back.innerHTML = icon('back');
  back.append('Páginas');

  const head = el('div', 'ed-head');
  const h1 = el('h1', 't-h1', getPage(pageId)?.title || 'Sem título');
  h1.tabIndex = -1;
  const acts = el('div', 'acts');
  acts.append(...actionButtons());
  head.append(h1, acts);
  const lead = el('p', 'muted', 'Monte a página com blocos. As mudanças aparecem no site depois de salvar.');

  const wrap = el('div', 'ed ed-page pg-ed');
  wrap.append(back, head, lead);

  const nErr = Object.keys(errors).length;
  if (nErr) {
    // <!-- MudAlert Severity.Error (error summary) -->
    const sum = el('div', 'note note--err');
    sum.id = 'pg-sum';
    sum.setAttribute('role', 'alert');
    sum.innerHTML = icon('err');
    sum.append(el('span', '', nErr === 1 ? 'Falta corrigir 1 item.' : `Faltam corrigir ${nErr} itens.`));
    wrap.append(sum);
  }

  const titleBox = el('section', 'panel');
  titleBox.setAttribute('aria-label', 'Título da página');
  titleBox.append(textField('title', 'Título da página', draft.title, (v) => { draft.title = v; },
    { help: pageId === 'inicio' ? 'No Início, o título não aparece na tela; leitores de tela o anunciam.' : '' }));

  const hb = el('h2', 't-h3', 'Blocos');
  hb.id = 'h-blocos';
  const ol = el('ol', 'blocks');
  ol.setAttribute('aria-labelledby', hb.id);
  draft.blocks.forEach((b, i) => ol.append(blockItem(b, i, draft.blocks.length)));
  if (!draft.blocks.length) ol.append(el('li', 'muted', 'A página está sem blocos. Adicione o primeiro abaixo.'));

  // <!-- MudStack Row Wrap: one MudButton Variant.Filled Color.Secondary (tonal) per block type -->
  const add = el('div', 'add-block');
  add.setAttribute('role', 'group');
  add.setAttribute('aria-labelledby', 'add-block-lbl');
  const addLbl = el('span', 'lbl', 'Adicionar bloco:');
  addLbl.id = 'add-block-lbl';
  add.append(addLbl);
  for (const t of BLOCK_TYPES) {
    const b = el('button', 'btn btn--tonal');
    b.type = 'button';
    b.dataset.add = t.id;
    b.innerHTML = icon('add');
    b.append(t.label);
    b.addEventListener('click', () => addBlock(t.id));
    add.append(b);
  }

  // <!-- Mobile: bottom action bar (MudAppBar Bottom) repeating the head actions -->
  const bar = el('div', 'ed-bar');
  bar.append(...actionButtons());

  wrap.append(titleBox, hb, ol, add, bar);
  main.replaceChildren(wrap);
  if (focusSel) document.querySelector(focusSel)?.focus();
}

const trimBlock = (b) => {
  const out = { ...b };
  for (const k of ['title', 'text', 'buttonLabel', 'label', 'alt', 'caption']) if (typeof out[k] === 'string') out[k] = out[k].trim();
  if (out.items) out.items = out.items.map((it) => ({ title: it.title.trim(), text: it.text.trim() }));
  return out;
};

function saveDraft() {
  const page = { ...draft, title: draft.title.trim(), blocks: draft.blocks.map(trimBlock) };
  const res = validatePage(page);
  errors = res.errors;
  if (!res.ok) {
    draw();
    mounted.querySelector('[aria-invalid="true"]')?.focus();
    return;
  }
  busy = true;
  savePage(page);
  busy = false;
  draft = structuredClone(page);
  dirty = false;
  draw();
  mounted.querySelector('h1')?.focus();
  toast('Página salva', { label: 'Ver no site', onClick: () => { location.hash = PAGE_ROUTES[pageId]; } });
}

// Another tab or page changed the store: show it unless the admin is mid-edit.
onChange(() => {
  if (busy || dirty || !mounted?.isConnected || !pageId || location.hash.split('?')[0] !== route()) return;
  const stored = getPage(pageId);
  draft = stored ? structuredClone(stored) : null;
  errors = {};
  draw();
});

addRoute('#/admin/paginas/:id', render, 'admin');
