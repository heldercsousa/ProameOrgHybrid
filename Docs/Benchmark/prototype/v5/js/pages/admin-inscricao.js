// Admin Inscrição detail (Inscricao.razor, route /admin/inscricoes/{protocol}).
// Situação saves at once with Desfazer; answers follow the project's current question order;
// answers to removed questions are shown apart, never dropped. Pages only render and bind.
import { addRoute } from '../router.js';
import { getProjects, getSignups, updateSignup, deleteSignup, onChange } from '../store.js';
import { STATUSES, statusInfo, signupName, answerText, removedAnswers } from '../signups.js';
import { formatFullDate } from '../format.js';
import { icon, toast, confirmDialog } from '../ui.js';
import { listHash } from './admin-inscricoes.js';

let mounted = null;
let protocol = '';
let busy = false; // our own store writes: refresh in place instead of rebuilding
let refs = null;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

const find = () => getSignups().find((x) => x.protocol === protocol);

function render(main, params) {
  mounted = main;
  protocol = params.protocol;
  refs = null;
  draw();
}

/** Phone answers dial; e-mail answers open the mail app. */
function answerNode(q, v) {
  const t = answerText(q, v);
  if (t === null) return el('span', 'muted', 'Sem resposta');
  if (q.kind === 'phone') {
    const digits = t.replace(/\D/g, '');
    const a = el('a', '', t);
    a.href = `tel:${digits.length >= 10 && digits.length <= 11 ? `+55${digits}` : digits}`;
    return a;
  }
  if (q.kind === 'email') {
    const a = el('a', '', t);
    a.href = `mailto:${t}`;
    return a;
  }
  return document.createTextNode(t);
}

function pair(label, content) {
  const d = el('div');
  const dd = el('dd');
  dd.append(content);
  d.append(el('dt', '', label), dd);
  return d;
}

function back() {
  const a = el('a', 'back-link');
  a.href = listHash();
  a.innerHTML = icon('back');
  a.append('Todas as inscrições');
  return a;
}

function draw() {
  const main = mounted;
  if (!main?.isConnected) return;
  const s = find();
  if (!s) {
    // <!-- Empty state: MudText + MudButton Href -->
    const empty = el('div', 'empty');
    const art = el('div', 'empty-art');
    art.setAttribute('aria-hidden', 'true');
    const link = el('a', 'btn btn--tonal', 'Ver inscrições');
    link.href = '#/admin/inscricoes';
    const h1 = el('h1', 't-h3', 'Inscrição não encontrada');
    h1.tabIndex = -1;
    empty.append(art, h1, el('p', 'muted', 'Ela pode ter sido apagada, ou o endereço está incompleto.'), link);
    refs = null;
    main.replaceChildren(back(), empty);
    return;
  }
  const p = getProjects().find((x) => x.id === s.projectId);
  const name = signupName(s, p);
  const keptNote = refs?.protocol === protocol && refs.note.dataset.dirty === '1' ? refs.note.value : null;

  // <!-- MudStack: back MudLink + MudText Typo.h1 + meta line -->
  const h1 = el('h1', 't-h1', name);
  h1.tabIndex = -1;
  const meta = el('p', 'meta muted');
  const plink = el('a', '', p?.title ?? s.projectId);
  plink.href = `#/admin/projetos/${encodeURIComponent(s.projectId)}`;
  meta.append(`${s.protocol} · `, plink, ` · Enviada em ${formatFullDate(s.createdOn)}`);

  // <!-- MudGrid: answers (md=8) + side panels (md=4) -->
  const grid = el('div', 'detail-grid');
  const left = el('div', 'stack');
  const answersBox = el('section', 'panel');
  answersBox.setAttribute('aria-labelledby', 'h-resp');
  const hr = el('h2', 't-h3', 'Respostas');
  hr.id = 'h-resp';
  // <!-- MudSimpleTable-free definition list: MudText Typo.caption label + MudText value -->
  const dl = el('dl', 'answers');
  for (const q of p?.signup?.questions ?? []) dl.append(pair(q.label || 'Pergunta sem título', answerNode(q, s.answers?.[q.id])));
  answersBox.append(hr, dl);
  left.append(answersBox);

  const gone = removedAnswers(s, p);
  if (gone.length) {
    const box = el('section', 'panel');
    box.setAttribute('aria-labelledby', 'h-rem');
    const h = el('h2', 't-h3', 'Respostas a perguntas removidas');
    h.id = 'h-rem';
    const rdl = el('dl', 'answers removed');
    for (const v of gone) rdl.append(pair('Pergunta removida', document.createTextNode(v)));
    box.append(h, el('p', 'muted', 'Estas perguntas saíram do formulário depois que a pessoa se inscreveu.'), rdl);
    left.append(box);
  }

  const side = el('div', 'stack');
  // <!-- MudToggleGroup T="string" SelectionMode.SingleSelection Vertical (role=radiogroup) -->
  const stBox = el('section', 'panel');
  const hs = el('h2', 't-h3', 'Situação');
  hs.id = 'h-sit';
  const seg = el('div', 'seg seg--stack');
  seg.setAttribute('role', 'radiogroup');
  seg.setAttribute('aria-labelledby', 'h-sit');
  for (const st of STATUSES) {
    const b = el('button');
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.dataset.v = st.id;
    b.innerHTML = icon('check');
    b.append(st.label);
    b.addEventListener('click', () => setStatus(st.id));
    seg.append(b);
  }
  stBox.append(hs, seg);

  // <!-- MudTextField Lines=4 + MudButton Variant.Tonal -->
  const noteBox = el('section', 'panel');
  const hn = el('h2', 't-h3', 'Observação da equipe');
  const field = el('div', 'field');
  const ln = el('label', '', 'Só a equipe vê. Não vai para a planilha.');
  ln.htmlFor = 'nota';
  const note = el('textarea', 'input');
  note.id = 'nota';
  note.rows = 4;
  note.value = keptNote ?? s.note ?? '';
  if (keptNote !== null) note.dataset.dirty = '1';
  note.addEventListener('input', () => { note.dataset.dirty = '1'; });
  field.append(ln, note);
  const save = el('button', 'btn btn--tonal', 'Salvar observação');
  save.type = 'button';
  save.addEventListener('click', () => {
    busy = true;
    const ok = updateSignup(protocol, { note: note.value.trim() });
    busy = false;
    if (!ok) { draw(); return; }
    delete note.dataset.dirty;
    toast('Observação salva');
  });
  noteBox.append(hn, field, save);

  const cBox = el('section', 'panel');
  cBox.append(el('h2', 't-h3', 'Consentimento'),
    el('p', 'consent', s.consentVersion
      ? `Termo de privacidade, versão ${s.consentVersion}, aceito em ${formatFullDate(s.createdOn)}`
      : 'Sem registro de consentimento'));

  // <!-- MudButton Variant.Text Color.Error StartIcon=Delete → MudMessageBox -->
  const del = el('button', 'btn btn--text btn--err');
  del.type = 'button';
  del.innerHTML = icon('trash');
  del.append('Apagar inscrição');
  del.addEventListener('click', async () => {
    const yes = await confirmDialog({
      title: `Apagar a inscrição de ${name}?`,
      body: 'Os dados desta pessoa são apagados de vez. Use quando a família pedir ou quando a inscrição for um engano.',
      confirmLabel: 'Apagar',
      danger: true,
    });
    if (!yes) return;
    deleteSignup(protocol);
    location.hash = listHash();
    toast('Inscrição apagada');
  });

  side.append(stBox, noteBox, cBox, del);
  grid.append(left, side);
  refs = { protocol, seg, note };
  main.replaceChildren(back(), h1, meta, grid);
  syncStatus(s.status);
}

function syncStatus(status) {
  for (const b of refs?.seg.children ?? []) b.setAttribute('aria-checked', String(b.dataset.v === status));
}

/** Saves at once; Desfazer restores this protocol's previous status, even from another page. */
function setStatus(next) {
  const s = find();
  if (!s || s.status === next) return;
  const prev = s.status;
  const target = s.protocol;
  busy = true;
  const ok = updateSignup(target, { status: next });
  busy = false;
  if (!ok) { draw(); return; }
  syncStatus(next);
  toast(`Situação: ${statusInfo(next).label}`, {
    label: 'Desfazer',
    onClick: () => {
      if (!updateSignup(target, { status: prev })) return;
      if (refs && protocol === target && mounted?.isConnected) syncStatus(prev);
      toast(`Situação: ${statusInfo(prev).label}`);
    },
  });
}

onChange(() => { if (!busy && refs) draw(); });

addRoute('#/admin/inscricoes/:protocol', render, 'admin');
