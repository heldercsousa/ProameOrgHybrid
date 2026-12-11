// Shared parts of the long admin editors (catalog "c-seclist" and "c-toolbar"):
// the overview rows, the "Cancelar · Salvar" actions of a section and the "Sair sem salvar?" guard.
// Final code: MudList + MudListItem Href, a MudPaper + MudToolBar and NavigationLock.
import { setLeaveGuard } from '../router.js';
import { icon, openDialog } from '../ui.js';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/** One line of text for a row summary. */
export function snippet(text, max = 80) {
  const s = String(text ?? '').replace(/\s+/g, ' ').trim();
  return s.length > max ? `${s.slice(0, max).trimEnd()}…` : s;
}

/**
 * One row per section. A row: { href?, title, summary?, missing? (string or list), actions? (nodes), id?, type? }.
 * With href the whole row is a link; without it the row only informs. Actions sit beside the link, not inside it.
 */
export function sectionList(rows, { ordered = false, label = '' } = {}) {
  const list = el(ordered ? 'ol' : 'ul', 'sec-list');
  if (label) list.setAttribute('aria-label', label);
  for (const row of rows) {
    const li = el('li');
    if (row.id) li.id = row.id;
    if (row.type) li.dataset.type = row.type;
    const main = el(row.href ? 'a' : 'div', 'sec-row');
    if (row.href) main.href = row.href;
    const txt = el('span', 'txt');
    txt.append(el('strong', '', row.title));
    if (row.summary) txt.append(el('span', '', row.summary));
    const missing = [row.missing ?? []].flat().filter(Boolean);
    if (missing.length) {
      const miss = el('span', 'miss');
      miss.innerHTML = icon('err');
      miss.firstElementChild?.classList.add('ico--s');
      miss.append(document.createTextNode(missing.join(' ')));
      txt.append(miss);
    }
    main.append(txt);
    if (row.href) main.insertAdjacentHTML('beforeend', icon('chev'));
    li.append(main);
    if (row.actions?.length) {
      const acts = el('span', 'sec-acts');
      acts.append(...row.actions);
      li.append(acts);
    }
    list.append(li);
  }
  return list;
}

/** "Cancelar · Salvar" twice: inline for wide screens and in the floating toolbar for phones. */
export function editActions(cancelHref, onSave, saveLabel = 'Salvar') {
  const pair = () => {
    const cancel = el('a', 'btn btn--text', 'Cancelar');
    cancel.href = cancelHref;
    const save = el('button', 'btn btn--filled', saveLabel);
    save.type = 'button';
    save.dataset.act = 'save';
    save.addEventListener('click', onSave);
    return [cancel, save];
  };
  const inline = el('div', 'actions-row ed-save-inline');
  inline.append(...pair());
  const bar = el('div', 'ed-bar');
  bar.append(...pair());
  return [inline, bar];
}

/** Leaving with unsaved edits asks first. The router drops the guard on every render. */
export function guardLeave(isDirty, body = 'As alterações desta seção ainda não foram salvas.') {
  setLeaveGuard(() => {
    if (!isDirty()) return true;
    return new Promise((resolve) => {
      let ok = false;
      openDialog({
        title: 'Sair sem salvar?',
        body,
        actions: [
          { label: 'Continuar editando', variant: 'text' },
          { label: 'Sair sem salvar', variant: 'danger', onClick: () => { ok = true; } },
        ],
        onClose: () => resolve(ok),
      });
    });
  });
}
