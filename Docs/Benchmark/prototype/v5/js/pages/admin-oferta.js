// Admin Oferta detail (Oferta.razor, route /admin/ofertas/{id}).
// Situação saves at once with Desfazer; contact dials or opens the mail app. Pages only render and bind.
import { addRoute } from '../router.js';
import { getOffers, getColaborarPage, updateOffer, deleteOffer, onChange } from '../store.js';
import { OFFER_STATUSES, offerStatusInfo, typeLabel } from '../offers.js';
import { telHref } from '../masks.js';
import { formatFullDate } from '../format.js';
import { icon, toast, confirmDialog } from '../ui.js';
import { offersListHash } from './admin-ofertas.js';

let mounted = null;
let offerId = '';
let busy = false; // our own store writes: refresh in place instead of rebuilding
let refs = null;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

const find = () => getOffers().find((x) => x.id === offerId);

function render(main, params) {
  mounted = main;
  offerId = params.id;
  refs = null;
  draw();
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
  a.href = offersListHash();
  a.innerHTML = icon('back');
  a.append('Todas as ofertas');
  return a;
}

function phoneNode(phone) {
  const t = String(phone ?? '').trim();
  if (!t) return el('span', 'muted', 'Não informado');
  const a = el('a', '', t);
  a.href = telHref(t);
  return a;
}

function emailNode(email) {
  const t = String(email ?? '').trim();
  if (!t) return el('span', 'muted', 'Não informado');
  const a = el('a', '', t);
  a.href = `mailto:${t}`;
  return a;
}

function panel(title, id) {
  const box = el('section', 'panel');
  const h = el('h2', 't-h3', title);
  h.id = id;
  box.setAttribute('aria-labelledby', id);
  box.append(h);
  return box;
}

function draw() {
  const main = mounted;
  if (!main?.isConnected) return;
  const o = find();
  if (!o) {
    // <!-- Empty state: MudText + MudButton Href -->
    const empty = el('div', 'empty');
    const art = el('div', 'empty-art');
    art.setAttribute('aria-hidden', 'true');
    const link = el('a', 'btn btn--tonal', 'Ver ofertas');
    link.href = '#/admin/ofertas';
    const h1 = el('h1', 't-h3', 'Oferta não encontrada');
    h1.tabIndex = -1;
    empty.append(art, h1, el('p', 'muted', 'Ela pode ter sido apagada, ou o endereço está incompleto.'), link);
    refs = null;
    main.replaceChildren(back(), empty);
    return;
  }
  const keptNote = refs?.offerId === offerId && refs.note.dataset.dirty === '1' ? refs.note.value : null;

  // <!-- MudStack: back MudLink + MudText Typo.h1 + meta line -->
  const h1 = el('h1', 't-h1', o.name || 'Sem nome');
  h1.tabIndex = -1;
  const meta = el('p', 'meta muted', `${o.id} · ${typeLabel(o, getColaborarPage().types)} · Enviada em ${formatFullDate(o.createdOn)}`);

  // <!-- MudGrid: contact + their note (md=8) + side panels (md=4) -->
  const grid = el('div', 'detail-grid');
  const left = el('div', 'stack');
  const contact = panel('Contato', 'h-cont');
  // <!-- Definition list: MudText Typo.caption label + MudLink Href=tel:/mailto: -->
  const dl = el('dl', 'answers');
  dl.append(pair('Telefone', phoneNode(o.phone)), pair('E-mail', emailNode(o.email)));
  contact.append(dl);
  const theirs = panel('Observação de quem ofereceu', 'h-obs');
  theirs.append(o.note ? el('p', 'offer-note', o.note) : el('p', 'offer-note muted', 'Sem observação'));
  left.append(contact);
  if (o.other) {
    // The answer to "Como você quer ajudar?" (help type "Outro")
    const how = panel('Como quer ajudar', 'h-como');
    how.append(el('p', 'offer-note', o.other));
    left.append(how);
  }
  left.append(theirs);

  const side = el('div', 'stack');
  // <!-- MudToggleGroup T="string" SelectionMode.SingleSelection Vertical (role=radiogroup) -->
  const stBox = panel('Situação', 'h-sit');
  const seg = el('div', 'seg seg--stack');
  seg.setAttribute('role', 'radiogroup');
  seg.setAttribute('aria-labelledby', 'h-sit');
  for (const st of OFFER_STATUSES) {
    const b = el('button');
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.dataset.v = st.id;
    b.innerHTML = icon('check');
    b.append(st.label);
    b.addEventListener('click', () => setStatus(st.id));
    seg.append(b);
  }
  stBox.append(seg);

  // <!-- MudTextField Lines=4 + MudButton Variant.Tonal -->
  const noteBox = panel('Observação da equipe', 'h-nota');
  const field = el('div', 'field');
  const ln = el('label', '', 'Só a equipe vê.');
  ln.htmlFor = 'nota';
  const note = el('textarea', 'input');
  note.id = 'nota';
  note.rows = 4;
  note.value = keptNote ?? o.teamNote ?? '';
  if (keptNote !== null) note.dataset.dirty = '1';
  note.addEventListener('input', () => { note.dataset.dirty = '1'; });
  field.append(ln, note);
  const save = el('button', 'btn btn--tonal', 'Salvar observação');
  save.type = 'button';
  save.addEventListener('click', () => {
    busy = true;
    const ok = updateOffer(offerId, { teamNote: note.value.trim() });
    busy = false;
    if (!ok) { draw(); return; }
    delete note.dataset.dirty;
    toast('Observação salva');
  });
  noteBox.append(field, save);

  const cBox = panel('Consentimento', 'h-cons');
  cBox.append(el('p', 'consent', o.consentVersion
    ? `Termo de privacidade, versão ${o.consentVersion}, aceito em ${formatFullDate(o.createdOn)}`
    : 'Sem registro de consentimento'));

  // <!-- MudButton Variant.Text Color.Error StartIcon=Delete → MudMessageBox -->
  const del = el('button', 'btn btn--text btn--err');
  del.type = 'button';
  del.innerHTML = icon('trash');
  del.append('Apagar oferta');
  del.addEventListener('click', async () => {
    const yes = await confirmDialog({
      title: `Apagar a oferta de ${o.name || 'Sem nome'}?`,
      body: 'Os dados de contato desta pessoa são apagados de vez. Use quando ela pedir ou quando a oferta for um engano.',
      confirmLabel: 'Apagar',
      danger: true,
    });
    if (!yes) return;
    deleteOffer(offerId);
    location.hash = offersListHash();
    toast('Oferta apagada');
  });

  side.append(stBox, noteBox, cBox, del);
  grid.append(left, side);
  refs = { offerId, seg, note };
  main.replaceChildren(back(), h1, meta, grid);
  syncStatus(o.status);
}

function syncStatus(status) {
  for (const b of refs?.seg.children ?? []) b.setAttribute('aria-checked', String(b.dataset.v === status));
}

/** Saves at once; Desfazer restores this offer's previous status, even from another page. */
function setStatus(next) {
  const o = find();
  if (!o || o.status === next) return;
  const prev = o.status;
  const target = o.id;
  busy = true;
  const ok = updateOffer(target, { status: next });
  busy = false;
  if (!ok) { draw(); return; }
  syncStatus(next);
  toast(`Situação: ${offerStatusInfo(next).label}`, {
    label: 'Desfazer',
    onClick: () => {
      if (!updateOffer(target, { status: prev })) return;
      if (refs && offerId === target && mounted?.isConnected) syncStatus(prev);
      toast(`Situação: ${offerStatusInfo(prev).label}`);
    },
  });
}

onChange(() => { if (!busy && refs && mounted?.isConnected && location.hash.startsWith('#/admin/ofertas/')) draw(); });

addRoute('#/admin/ofertas/:id', render, 'admin');
