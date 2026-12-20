// Admin page editor (PaginaEditor.razor, routes /admin/paginas/{id}, /{id}/{bloco} and /{id}/novo/{tipo}).
// A page is a title plus an ordered list of blocks. The overview lists them; moving and removing are stored at once.
// The title and each block have their own page, which validates and saves only that part. Rules live in page-rules.js.
import { addRoute, go } from '../router.js';
import { getPage, savePage, onChange } from '../store.js';
import { BLOCK_TYPES, blockType, LINK_TARGETS, PAGE_ROUTES, newBlock, validatePage, moveBlock } from '../page-rules.js';
import { sectionList, snippet, editActions, guardLeave } from './section-list.js';
import { icon, toast, adorned } from '../ui.js';

const TITLE_KEY = '_titulo';
/** Blocks with nothing to fill: no page of their own, only this explanation. */
const NOTES = {
  projetos: 'Mostra sozinho até 3 projetos com inscrições abertas. Muda quando os projetos mudam.',
  momentos: 'Mostra sozinho os 3 momentos mais recentes publicados. Sem momentos, o bloco não aparece.',
  contato: 'Mostra os dados de contato ao lado do formulário de mensagem. Os dados e os campos mudam em Contato.',
};

let mounted = null;
let mountedHash = '';
let params = {};
let pageId = null;
let view = 'overview'; // 'overview' | 'title' | 'block' | 'new'
let draft = null; // section pages only: { title } or one block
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

function load() {
  const stored = getPage(pageId);
  view = 'overview';
  draft = null;
  errors = {};
  dirty = false;
  if (!stored) return;
  if (params.tipo) {
    if (BLOCK_TYPES.some((t) => t.id === params.tipo) && !NOTES[params.tipo]) {
      view = 'new';
      draft = newBlock(params.tipo, structuredClone(stored)); // the real id is given when saved
    }
  } else if (params.bloco === TITLE_KEY) {
    view = 'title';
    draft = { title: stored.title };
  } else if (params.bloco) {
    const b = stored.blocks.find((x) => x.id === params.bloco);
    if (b && !NOTES[b.type]) {
      view = 'block';
      draft = structuredClone(b);
    }
  }
}

function render(main, routeParams) {
  mounted = main;
  mountedHash = location.hash.split('?')[0];
  params = routeParams;
  pageId = params.id;
  load();
  if (view !== 'overview') guardLeave(() => dirty);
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
function textField(key, label, value, onInput, { multiline = false, help = '', optional = false, ico = '' } = {}) {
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
  f.append(lb, adorned(ico || (/alt|caption|legenda/i.test(key) ? 'image' : ''), input));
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
  f.append(lb, adorned('link', sel));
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

/** Image picker for a block (`b`, key prefix `b.id`) or a list item (`b` = the item, key prefix `<block>.items.<i>`). */
function imageFields(b, prefix = b.id, withCaption = true) {
  // <!-- MudFileUpload T="IBrowserFile" Accept="image/*" + ActivatorContent (MudButton) — no size limit, no resize/crop -->
  const box = el('div', 'field');
  const lbl = el('span', 'lbl', 'Imagem');
  lbl.id = `${ctlId(`${prefix}.src`)}-lbl`;
  const file = el('input', 'vh');
  file.type = 'file';
  file.accept = 'image/*';
  file.tabIndex = -1;
  file.id = `${ctlId(`${prefix}.file`)}`;
  file.setAttribute('aria-hidden', 'true');
  const pick = el('button', 'btn btn--outlined');
  pick.type = 'button';
  pick.id = ctlId(`${prefix}.src`);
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
      delete errors[`${prefix}.src`];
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
  errorFor(pick, `${prefix}.src`, box);
  const out = [box, textField(`${prefix}.alt`, 'Descrição da imagem para quem não enxerga', b.alt ?? '', (v) => { b.alt = v; }, withCaption ? {} : { optional: true, help: 'Obrigatória quando há imagem.' })];
  if (withCaption) out.push(textField(`${prefix}.caption`, 'Legenda', b.caption, (v) => { b.caption = v; }, { optional: true }));
  return out;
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
      ...imageFields(it, `${b.id}.items.${i}`, false),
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
    b.items.push({ title: '', text: '', src: '', alt: '' });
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
      textField(`${b.id}.label`, 'Texto do botão', b.label, (v) => { b.label = v; },
        { help: 'Aparece como botão com contorno. No Início, no fim de uma seção que não é a última, aparece como link com seta. Só o botão da Faixa é preenchido.' }),
      linkSelect(`${b.id}.link`, 'Destino', b.link, (v) => { b.link = v; }),
    ];
    case 'lista': return listFields(b);
    default: return [];
  }
}

/** The stored page, changed and saved: moving, removing and adding a block with no fields act at once. */
function commit(id, change) {
  const stored = getPage(id);
  if (!stored) return;
  const page = structuredClone(stored);
  change(page);
  busy = true;
  savePage(page);
  busy = false;
}

function firstText(b) {
  if (NOTES[b.type]) return NOTES[b.type];
  if (b.type === 'faixa') return snippet(b.title || b.text);
  if (b.type === 'botao') return snippet(b.label);
  if (b.type === 'lista') return snippet(b.items[0]?.title);
  if (b.type === 'imagem') return snippet(b.alt || b.caption) || (b.src ? 'Imagem sem descrição' : 'Sem imagem');
  return snippet(b.text);
}

function blockRow(b, i, count, missing) {
  const t = blockType(b.type);
  const name = `bloco ${i + 1}: ${t.label}`;
  const move = (delta, ownSel, otherSel) => {
    commit(pageId, (page) => { page.blocks = moveBlock(page.blocks, i, delta); });
    const j = i + delta;
    const edge = delta < 0 ? j === 0 : j === count - 1;
    draw(edge ? otherSel : ownSel);
  };
  const actions = [];
  if (i > 0) actions.push(iconButton(`act-${b.id}-up`, 'up', `Subir ${name}`, () => move(-1, `#act-${b.id}-up`, `#act-${b.id}-dn`)));
  if (i < count - 1) actions.push(iconButton(`act-${b.id}-dn`, 'dn', `Descer ${name}`, () => move(1, `#act-${b.id}-dn`, `#act-${b.id}-up`)));
  // The contact section is fixed: every "Fale conosco" button points at it.
  if (b.type !== 'contato') actions.push(iconButton(`act-${b.id}-rm`, 'trash', `Remover ${name}`, () => removeBlock(i)));
  return {
    id: `blk-${b.id}`,
    type: b.type,
    href: NOTES[b.type] ? '' : `${route()}/${b.id}`,
    title: `${i + 1}. ${t.label}`,
    summary: firstText(b),
    missing,
    actions,
  };
}

function removeBlock(i) {
  const owner = pageId;
  let gone = null;
  commit(owner, (page) => { [gone] = page.blocks.splice(i, 1); });
  if (!gone) return;
  const blocks = getPage(owner).blocks;
  const next = blocks[i] ?? blocks[i - 1];
  draw(next ? `#act-${next.id}-rm` : '.add-block .btn');
  toast('Bloco removido', {
    label: 'Desfazer',
    onClick: () => {
      commit(owner, (page) => {
        if (!page.blocks.some((b) => b.id === gone.id)) page.blocks.splice(Math.min(i, page.blocks.length), 0, gone);
      });
      if (pageId === owner && view === 'overview' && location.hash.split('?')[0] === mountedHash) draw(`#act-${gone.id}-rm`);
    },
  });
}

function addBlock(type) {
  if (!NOTES[type]) { go(`${route()}/novo/${type}`); return; }
  let added = null;
  commit(pageId, (page) => {
    added = newBlock(type, page);
    page.blocks.push(added);
  });
  draw(`#act-${added.id}-rm`);
}

function backLink(href, label) {
  const back = el('a', 'back-link');
  back.href = href;
  back.innerHTML = icon('back');
  back.append(label);
  return back;
}

function heading(text) {
  const h1 = el('h1', 't-h1', text);
  h1.id = 'h-pg';
  h1.tabIndex = -1;
  return h1;
}

function notFound() {
  const wrap = el('div', 'ed-page');
  wrap.append(backLink('#/admin/paginas', 'Páginas'), heading('Página não encontrada'),
    el('p', 'muted', 'Esta página não existe. Volte à lista de páginas.'));
  return wrap;
}

function overview(stored) {
  const found = validatePage(stored).errors;
  const missingOf = (b) => [...new Set(Object.entries(found).filter(([k]) => k.startsWith(`${b.id}.`)).map(([, msg]) => msg))];

  const head = el('div', 'ed-head');
  const site = el('a', 'btn btn--text'); // not in .acts: stays visible on phones
  site.href = PAGE_ROUTES[pageId];
  site.innerHTML = icon('eye');
  site.append('Ver no site');
  head.append(heading(stored.title || 'Sem título'), site);

  const titleRow = sectionList([{
    href: `${route()}/${TITLE_KEY}`, title: 'Título da página', summary: snippet(stored.title) || 'Sem título', missing: found.title,
  }], { label: 'Título' });

  const hb = el('h2', 't-h3', 'Blocos');
  const count = stored.blocks.length;
  const blocks = count
    ? sectionList(stored.blocks.map((b, i) => blockRow(b, i, count, missingOf(b))), { ordered: true, label: 'Blocos' })
    : el('p', 'muted', 'A página está sem blocos. Adicione o primeiro abaixo.');

  // <!-- MudStack Row Wrap: one MudButton Variant.Filled Color.Secondary (tonal) per block type -->
  const add = el('div', 'add-block');
  add.setAttribute('role', 'group');
  add.setAttribute('aria-labelledby', 'add-block-lbl');
  const addLbl = el('span', 'lbl', 'Adicionar bloco:');
  addLbl.id = 'add-block-lbl';
  add.append(addLbl);
  const hasContato = getPage(pageId).blocks.some((x) => x.type === 'contato');
  for (const t of BLOCK_TYPES) {
    if (t.id === 'contato' && (pageId !== 'quem-somos' || hasContato)) continue;
    const b = el('button', 'btn btn--tonal');
    b.type = 'button';
    b.dataset.add = t.id;
    b.innerHTML = icon('add');
    b.append(t.label);
    b.addEventListener('click', () => addBlock(t.id));
    add.append(b);
  }

  const wrap = el('div', 'ed-page pg-ed');
  wrap.append(backLink('#/admin/paginas', 'Páginas'), head,
    el('p', 'muted', 'Monte a página com blocos. Mover e remover valem na hora; o conteúdo de um bloco, ao salvar.'),
    titleRow, hb, blocks, add);
  return wrap;
}

function sectionPage(stored) {
  let name = 'Título da página';
  if (view === 'new') name = `Novo bloco: ${blockType(draft.type).label}`;
  if (view === 'block') name = `Bloco ${stored.blocks.findIndex((b) => b.id === draft.id) + 1}: ${blockType(draft.type).label}`;

  const wrap = el('div', 'ed ed-page pg-ed');
  wrap.append(backLink(route(), stored.title || 'Sem título'), heading(name));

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

  const box = el('section', 'panel');
  box.setAttribute('aria-labelledby', 'h-pg');
  if (view === 'title') {
    box.append(textField('title', 'Título da página', draft.title, (v) => { draft.title = v; },
      { help: pageId === 'inicio' ? 'No Início, o título não aparece na tela; leitores de tela o anunciam.' : '' }));
  } else {
    box.append(...blockFields(draft));
  }
  wrap.append(box, ...editActions(route(), saveSection));
  return wrap;
}

function draw(focusSel) {
  const main = mounted;
  if (!main?.isConnected) return;
  const stored = getPage(pageId);
  if (!stored) main.replaceChildren(notFound());
  else main.replaceChildren(view === 'overview' ? overview(stored) : sectionPage(stored));
  if (focusSel) document.querySelector(focusSel)?.focus();
}

const trimBlock = (b) => {
  const out = { ...b };
  for (const k of ['title', 'text', 'buttonLabel', 'label', 'alt', 'caption']) if (typeof out[k] === 'string') out[k] = out[k].trim();
  if (out.items) out.items = out.items.map((it) => ({ title: it.title.trim(), text: it.text.trim(), src: it.src || '', alt: (it.alt ?? '').trim() }));
  return out;
};

function saveSection() {
  const part = view === 'title' ? { title: draft.title.trim() } : trimBlock(draft);
  const res = validatePage(view === 'title' ? { title: part.title, blocks: [] } : { title: '-', blocks: [part] });
  errors = res.errors;
  if (!res.ok) {
    draw();
    mounted.querySelector('[aria-invalid="true"]')?.focus();
    return;
  }
  // The stored page with only this part replaced.
  commit(pageId, (page) => {
    if (view === 'title') { page.title = part.title; return; }
    if (view === 'new') { page.blocks.push({ ...part, id: newBlock(part.type, page).id }); return; }
    const i = page.blocks.findIndex((b) => b.id === part.id);
    if (i < 0) page.blocks.push(part); else page.blocks[i] = part;
  });
  dirty = false;
  const id = pageId;
  go(route());
  toast('Página salva', { label: 'Ver no site', onClick: () => { location.hash = PAGE_ROUTES[id]; } });
}

// Another tab or page changed the store: show it unless the admin is mid-edit.
onChange(() => {
  if (busy || dirty || !mounted?.isConnected || !pageId || location.hash.split('?')[0] !== mountedHash) return;
  load();
  draw();
});

addRoute('#/admin/paginas/:id/novo/:tipo', render, 'admin');
addRoute('#/admin/paginas/:id/:bloco', render, 'admin');
addRoute('#/admin/paginas/:id', render, 'admin');
