// Shared UI helpers for prototype v5.
// openDialog/confirmDialog → MudDialog / MudMessageBox (IDialogService); toast → MudSnackbar (ISnackbar).

let dialogSeq = 0;
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Inline icon from the page sprite. */
export function icon(name) {
  return `<svg class="ico" aria-hidden="true"><use href="#i-${name}"/></svg>`;
}

/** Icon for an input that was given none: by what it holds (the catalog's "Campo de texto" rule). */
export function defaultIcon(input) {
  const t = input.type;
  if (t === 'tel') return 'phone';
  if (t === 'email') return 'mail';
  if (t === 'password') return 'lock';
  if (t === 'date') return 'cal';
  if (t === 'time') return 'clock';
  if (t === 'search') return 'search';
  if (t === 'url') return 'link';
  if (input.tagName === 'TEXTAREA') return 'chat';
  if (input.tagName === 'SELECT') return 'apps';
  return 'text';
}

/**
 * Wraps an input with a leading icon inside it (MudTextField Adornment.Start). Every text field, search box,
 * select and text area carries one; `name` says what the field means, else it follows the input kind.
 */
export function adorned(name, input) {
  const w = document.createElement('div');
  w.className = 'adorn';
  w.innerHTML = icon(name || defaultIcon(input));
  w.append(input);
  return w;
}

const VARIANT_CLASS = { filled: 'btn btn--filled', text: 'btn btn--text', danger: 'btn btn--danger' };

/**
 * Modal dialog. Focus moves inside and is trapped; Esc closes; focus returns to the opener.
 * An action whose onClick returns false keeps the dialog open.
 * `pattern` names the catalog pattern (data-pattern); leave it empty for a dialog the catalog does not cover yet.
 */
export function openDialog({ title, body, actions = [], onClose, className = '', pattern = '' }) {
  const opener = document.activeElement;
  const id = `dlg-t-${++dialogSeq}`;

  // <!-- MudDialog (MudDialogProvider overlay); className "dialog--full" ≈ DialogOptions FullScreen on phones -->
  const scrim = document.createElement('div');
  scrim.className = 'scrim';
  const dlg = document.createElement('div');
  dlg.className = className ? `dialog ${className}` : 'dialog';
  dlg.setAttribute('role', 'dialog');
  dlg.setAttribute('aria-modal', 'true');
  dlg.setAttribute('aria-labelledby', id);
  if (pattern) dlg.dataset.pattern = pattern;

  const h = document.createElement('h2');
  h.className = 't-h2';
  h.id = id;
  h.textContent = title;
  const content = document.createElement('div');
  content.className = 'dialog-body';
  if (typeof body === 'string') content.innerHTML = body;
  else if (body) content.append(body);
  const acts = document.createElement('div');
  acts.className = 'dialog-actions';

  let closed = false;
  function close() {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKey, true);
    scrim.remove();
    if (opener && document.contains(opener) && typeof opener.focus === 'function') opener.focus();
    if (onClose) onClose();
  }

  for (const a of actions) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = VARIANT_CLASS[a.variant] || VARIANT_CLASS.text;
    b.textContent = a.label;
    b.addEventListener('click', () => {
      const result = a.onClick ? a.onClick() : undefined;
      if (result !== false) close();
    });
    acts.append(b);
  }

  function onKey(e) {
    if (closed) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== 'Tab') return;
    const items = [...dlg.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (!items.length) { e.preventDefault(); return; }
    const first = items[0];
    const last = items[items.length - 1];
    const inside = dlg.contains(document.activeElement);
    if (e.shiftKey && (document.activeElement === first || !inside)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !inside)) { e.preventDefault(); first.focus(); }
  }

  dlg.append(h, content, acts);
  scrim.append(dlg);
  document.body.append(scrim);
  document.addEventListener('keydown', onKey, true);

  const firstField = content.querySelector(FOCUSABLE);
  (firstField || acts.querySelector('button') || dlg).focus();
  return { close };
}

/** Confirmation (MudMessageBox). Cancelar comes first; resolves true only on confirm. */
export function confirmDialog({ title, body, confirmLabel, danger = false }) {
  return new Promise((resolve) => {
    let answer = false;
    openDialog({
      title,
      body,
      pattern: 'confirm-dialog',
      actions: [
        { label: 'Cancelar', variant: 'text' },
        { label: confirmLabel, variant: danger ? 'danger' : 'filled', onClick: () => { answer = true; } },
      ],
      onClose: () => resolve(answer), // any close path: button or Esc
    });
  });
}

const THEME_KEY = 'proame-v5-theme';

function syncThemeToggles() {
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  for (const b of document.querySelectorAll('[data-theme-toggle]')) {
    b.setAttribute('aria-label', dark ? 'Usar tema claro' : 'Usar tema escuro');
    b.innerHTML = icon(dark ? 'sun' : 'moon');
  }
}

const SET_KEY = 'proame-v5-set';
const SETS = [
  ['cerrado', 'Cerrado (atual)', 'Fundo branco no claro e verde profundo no escuro.'],
  ['cinza', 'Cerrado Cinza', 'Fundo cinza claro ou grafite, com o verde nos botões e destaques.'],
  ['coral', 'Creme e Coral', 'Fundo creme, verde na estrutura e coral só na ação principal.'],
  ['sobrio', 'Grafite e Esmeralda', 'Base neutra, com o verde só na ação e nos links.'],
];

function applySet(set) {
  if (set !== 'cerrado') document.documentElement.setAttribute('data-set', set);
  else document.documentElement.removeAttribute('data-set');
  try { localStorage.setItem(SET_KEY, set); } catch { /* storage blocked: applies until reload */ }
  const url = new URL(location.href); // a leftover ?tema= would override the new choice on reload
  url.searchParams.delete('tema');
  history.replaceState(history.state, '', url.pathname + url.search + url.hash);
}

/** Prototype review tool only (not an app feature): picks one of the ready-made colour sets. */
function openSetDialog() {
  const current = document.documentElement.getAttribute('data-set') || 'cerrado';
  const body = document.createElement('fieldset');
  body.style.cssText = 'border:0;margin:0;padding:0';
  body.innerHTML = '<legend>Ferramenta de avaliação do protótipo. Não fará parte do app final.</legend>'
    + SETS.map(([id, name, desc]) => `<label class="set-opt"><input type="radio" name="color-set" value="${id}"${id === current ? ' checked' : ''}>`
      + `<span><strong>${name}</strong><span>${desc}</span></span></label>`).join('');
  body.addEventListener('change', (e) => applySet(e.target.value));
  openDialog({ title: 'Conjunto de cores', body, actions: [{ label: 'Fechar', variant: 'filled' }] });
  // Start keyboard users on the set in use, not on the first radio.
  body.querySelector('input:checked').focus();
}

function setButton() {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn btn--text btn--icon';
  b.setAttribute('data-set-picker', '');
  b.setAttribute('aria-label', 'Escolher conjunto de cores');
  b.innerHTML = icon('palette');
  b.addEventListener('click', openSetDialog);
  return b;
}

/** Theme switch (MudThemeProvider IsDarkMode, bound to a MudIconButton). The choice is saved. */
export function themeToggle() {
  // <!-- MudIconButton Icon="@(_dark ? LightMode : DarkMode)" -->
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn btn--text btn--icon';
  b.setAttribute('data-theme-toggle', '');
  b.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
    syncThemeToggles();
  });
  queueMicrotask(syncThemeToggles);
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  b.setAttribute('aria-label', dark ? 'Usar tema claro' : 'Usar tema escuro');
  b.innerHTML = icon(dark ? 'sun' : 'moon');
  const tools = document.createElement('span');
  tools.className = 'theme-tools';
  tools.append(setButton(), b);
  return tools;
}

/** Skip link (first focusable element of each layout). Moves focus without touching the hash route. */
export function skipLink(target) {
  const a = document.createElement('a');
  a.className = 'skip';
  a.href = '#conteudo';
  a.textContent = 'Pular para o conteúdo';
  a.addEventListener('click', (e) => { e.preventDefault(); target.focus(); });
  return a;
}

let toastTimer = null;

/** Snackbar: one at a time, 4 s (15 s with an action), paused while hovered or focused. `action`: {label, href} or {label, onClick}. */
export function toast(message, action) {
  const region = document.getElementById('snackbar');
  if (!region) return;
  clearTimeout(toastTimer);
  region.replaceChildren();

  // <!-- MudSnackbar -->
  const snack = document.createElement('div');
  snack.className = 'snack';
  const msg = document.createElement('span');
  msg.className = 'msg';
  msg.textContent = message;
  snack.append(msg);
  if (action) {
    // href → link; onClick → button (e.g. Desfazer). Either way the snack closes.
    const a = document.createElement(action.onClick ? 'button' : 'a');
    a.className = 'btn btn--text';
    if (action.onClick) a.type = 'button'; else a.href = action.href;
    a.textContent = action.label;
    a.addEventListener('click', () => { clearTimeout(toastTimer); snack.remove(); action.onClick?.(); });
    snack.append(a);
  }
  region.append(snack);

  const ms = action ? 15000 : 4000;
  const arm = () => { clearTimeout(toastTimer); toastTimer = setTimeout(() => snack.remove(), ms); };
  const hold = () => clearTimeout(toastTimer);
  snack.addEventListener('mouseenter', hold);
  snack.addEventListener('mouseleave', () => { if (!snack.contains(document.activeElement)) arm(); });
  snack.addEventListener('focusin', hold);
  snack.addEventListener('focusout', (e) => { if (!snack.contains(e.relatedTarget) && !snack.matches(':hover')) arm(); });
  arm();
}

// Consent label text with the termo as the link itself: "...<a>termo de privacidade</a>...".
// The link opens the static #/termo page in a new tab (inside a label it does not toggle the checkbox).
export function termLink() {
  const a = document.createElement('a');
  a.className = 'sf-term';
  a.href = '#/termo';
  a.target = '_blank';
  a.rel = 'noopener';
  a.textContent = 'termo de privacidade';
  return a;
}
