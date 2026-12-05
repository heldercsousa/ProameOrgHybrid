/* PROAME v3 prototype - three pages (Início, Projeto + inscrição, Admin > Inscrições).
   Plain script, no build step, works from file://. Seed copy comes from data.js (copied from v2). */
(function () {
  'use strict';

  var S = window.PROAME_V3_SEED;
  var KEY_THEME = 'proame-v4-theme';
  var KEY_FONT = 'proame-v4-font';
  var KEY_SIGNUPS = 'proame-v4-signups';
  var KEY_OFFERS = 'proame-v4-offers';
  var KEY_PROJECTS = 'proame-v4-projects'; /* same key as pages-admin-projects.js (D13 demo cleanup) */

  /* ---------- helpers ---------- */
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function fmtDate(iso) {
    if (!iso) { return ''; }
    var d = String(iso).slice(0, 10).split('-');
    return d[2] + '/' + d[1] + '/' + d[0];
  }
  function fmtDT(iso) {
    if (!iso) { return ''; }
    var t = String(iso).slice(11, 16);
    return fmtDate(iso) + (t ? ' às ' + t : '');
  }
  function readJSON(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable: prototype keeps running */ }
  }
  function published() { return S.projects.filter(function (p) { return p.status === 'published'; }); }
  function projectById(id) { return S.projects.filter(function (p) { return p.id === id; })[0] || null; }
  function typeName(p) {
    var t = S.projectTypes.filter(function (x) { return x.id === p.typeId; })[0];
    return t ? t.name : '';
  }
  /* ---------- shared UI helpers (X20, X22, X23): reused by 5b and 5c ---------- */
  /* Toast (X22) and snackbar (R2-C2): one role=status live region (#toast), kept in the DOM (W8-02).
     Shown and hidden with the is-shown class. Text is cleared, then set TOAST_TEXT_DELAY ms later so a repeated
     message is announced again. Auto-hide runs 5 s and pauses on hover or focus (W8-03). ms 0 keeps the toast until
     it is acted on or closed. action {label, onClick} adds one button that takes focus (W8-01). Escape, "Fechar"
     and the action return focus to the element focused before the toast appeared. */
  var TOAST_TEXT_DELAY = 100;
  var TOAST_MS = 5000;
  var COPIED_FLAG_MS = 2000; /* how long a copy button shows its "copied" state */
  var toastState = { msg: '', action: null, ms: 0, left: 0, since: null, timer: null, render: null, opener: null, hover: false };
  function toastEl() { return document.getElementById('toast'); }
  function toastStopTimer() {
    if (toastState.since === null) { return; }
    clearTimeout(toastState.timer);
    toastState.left -= Date.now() - toastState.since;
    toastState.since = null;
  }
  function toastCanRun() {
    var t = toastEl();
    return !toastState.hover && !t.contains(document.activeElement);
  }
  function toastRunTimer() {
    if (!toastState.ms || toastState.since !== null || !toastCanRun()) { return; }
    toastState.since = Date.now();
    toastState.timer = setTimeout(function () { hideToast(false); }, toastState.left);
  }
  function renderToast() {
    var t = toastEl();
    t.textContent = '';
    var text = document.createElement('span');
    text.textContent = toastState.msg;
    t.appendChild(text);
    if (toastState.action) {
      var act = document.createElement('button');
      act.type = 'button';
      act.className = 'toast-action';
      act.textContent = toastState.action.label;
      act.addEventListener('click', function () {
        var onClick = toastState.action.onClick;
        hideToast(true);
        onClick();
      });
      t.appendChild(act);
      act.focus();
    }
    if (toastState.ms === 0 || toastState.action) {
      var close = document.createElement('button');
      close.type = 'button';
      close.className = 'toast-close';
      close.textContent = 'Fechar';
      close.addEventListener('click', function () { hideToast(true); });
      t.appendChild(close);
    }
  }
  function notify(msg, ms, action) {
    var t = toastEl();
    if (!t.contains(document.activeElement)) { toastState.opener = document.activeElement; }
    toastStopTimer();
    clearTimeout(toastState.timer);
    clearTimeout(toastState.render);
    toastState.msg = msg;
    toastState.action = action || null;
    toastState.ms = action ? 0 : (ms > 0 ? ms : 0);
    toastState.left = toastState.ms;
    t.classList.add('is-shown');
    t.textContent = '';
    toastState.render = setTimeout(renderToast, TOAST_TEXT_DELAY);
    toastRunTimer();
  }
  /* Hides the toast; restore returns focus to the opener (Escape, "Fechar", action). Focus inside the toast is restored too. */
  function hideToast(restore) {
    var t = toastEl();
    var hadFocus = t.contains(document.activeElement);
    var back = toastState.opener;
    clearTimeout(toastState.timer);
    clearTimeout(toastState.render);
    toastState.msg = '';
    toastState.action = null;
    toastState.ms = 0;
    toastState.left = 0;
    toastState.since = null;
    toastState.opener = null;
    toastState.hover = false;
    t.classList.remove('is-shown');
    t.textContent = '';
    if ((restore || hadFocus) && back && back.focus && document.body.contains(back)) { back.focus(); }
  }
  function bindToast() {
    var t = toastEl();
    t.removeAttribute('hidden');
    t.addEventListener('mouseenter', function () { toastState.hover = true; toastStopTimer(); });
    t.addEventListener('mouseleave', function () { toastState.hover = false; toastRunTimer(); });
    t.addEventListener('focusin', toastStopTimer);
    t.addEventListener('focusout', function (ev) {
      if (!ev.relatedTarget || !t.contains(ev.relatedTarget)) { toastRunTimer(); }
    });
    t.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { hideToast(true); } });
  }
  function toast(msg, ms, action) { notify(msg, ms === undefined ? TOAST_MS : ms, action); }
  function snackbar(msg) { notify(msg, TOAST_MS); }
  /* Copies text: Clipboard API first, textarea fallback (file:// and older browsers). */
  function copyText(text, done, fail) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.className = 'copy-fallback';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      if (ok) { done(); } else { fail(); }
    }
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(done, fallback); }
    else { fallback(); }
  }
  /* Confirmation dialog (X23, MudMessageBox pattern): native <dialog>, resolves true for the primary action.
     Destructive: focus starts on the safe button. Escape cancels. Focus returns to the opener on close.
     info: true renders an information dialog (X18 term, X21 help) with one "Fechar" button; body is then o.lines (paragraphs). */
  function confirmDialog(o) {
    return new Promise(function (resolve) {
      var opener = document.activeElement;
      var dlg = document.createElement('dialog');
      dlg.className = 'sheet';
      dlg.setAttribute('aria-labelledby', 'confirm-title');
      var paras = o.info ? o.lines : [o.body];
      var body = paras.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
      var actions = o.info
        ? '<button type="button" class="btn btn-primary" data-confirm="ok">' + esc(o.ok || 'Fechar') + '</button>'
        : '<button type="button" class="btn btn-outline" data-confirm="cancel">' + esc(o.cancel) + '</button>' +
          '<button type="button" class="btn ' + (o.danger ? 'btn-danger' : 'btn-primary') + '" data-confirm="ok">' + esc(o.ok) + '</button>';
      dlg.innerHTML = '<div class="sheet-body"><h2 id="confirm-title">' + esc(o.title) + '</h2>' + body + '</div>' +
        '<div class="sheet-actions">' + actions + '</div>';
      document.body.appendChild(dlg);
      dlg.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-confirm]');
        if (b) { dlg.close(b.getAttribute('data-confirm')); }
      });
      dlg.addEventListener('close', function () {
        var accepted = dlg.returnValue === 'ok';
        dlg.remove();
        if (opener && opener.focus) { opener.focus(); }
        resolve(accepted);
      });
      dlg.showModal();
      dlg.querySelector(o.danger && !o.info ? '[data-confirm="cancel"]' : '[data-confirm="ok"]').focus();
    });
  }
  /* Error summary (X20): heading "Confira os campos marcados", one anchor per invalid field.
     errors: [{ id: control id, message }]. Empty list hides it. Anchor clicks are handled in onDocClick. */
  function errorSummary(host, errors, heading) {
    if (!errors.length) { host.hidden = true; host.innerHTML = ''; return; }
    host.classList.add('summary-error');
    /* W8-04: a group named by its heading, not role=alert, so the summary is announced once while focus is on it. */
    var titleId = (host.id || 'error-summary') + '-title';
    host.setAttribute('role', 'group');
    host.setAttribute('aria-labelledby', titleId);
    host.innerHTML = '<strong id="' + esc(titleId) + '">' + esc(heading || 'Confira os campos marcados') + '</strong><ul>' + errors.map(function (e) {
      return '<li><a href="#' + esc(e.id) + '">' + esc(e.message) + '</a></li>';
    }).join('') + '</ul>';
    host.hidden = false;
    host.focus();
  }

  /* ---------- theme ---------- */
  function currentTheme() { return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  /* applies the mode without writing storage (load path); meta theme-color follows the mode (DESIGN.md 5.6) */
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) { meta.setAttribute('content', t === 'dark' ? '#1E201C' : '#166E00'); }
  }
  /* Theme menu (R2-A1..A5): stored choice auto|light|dark; absent = auto. Storage is written only on a pick, never on load. */
  var THEME_MODES = [
    { id: 'auto', short: 'Automático', item: 'Automático (segue o aparelho)', icon: 'auto' },
    { id: 'light', short: 'Claro', item: 'Claro', icon: 'light' },
    { id: 'dark', short: 'Escuro', item: 'Escuro', icon: 'dark' }
  ];
  var OS_DARK = window.matchMedia('(prefers-color-scheme: dark)');
  function storedMode() {
    var s = null;
    try { s = localStorage.getItem(KEY_THEME); } catch (e) { s = null; }
    return s === 'light' || s === 'dark' ? s : 'auto';
  }
  function effectiveTheme(mode) { return mode === 'auto' ? (OS_DARK.matches ? 'dark' : 'light') : mode; }
  function modeOf(id) { return THEME_MODES.filter(function (m) { return m.id === id; })[0]; }
  function themeIconSvg(kind) {
    var body = {
      auto: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3a9 9 0 0 1 0 18z"/>',
      light: '<circle cx="12" cy="12" r="4"/><path d="M11 2h2v3h-2zM11 19h2v3h-2zM2 11h3v2H2zM19 11h3v2h-3zM4.9 5.5l1.4-1.4 2.1 2.1-1.4 1.4zM15.6 16.6l1.4-1.4 2.1 2.1-1.4 1.4zM4.9 18.5l2.1-2.1 1.4 1.4-2.1 2.1zM15.6 7.4l2.1-2.1 1.4 1.4-2.1 2.1z"/>',
      dark: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'
    }[kind];
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + body + '</svg>';
  }
  /* markup for the header and admin top bar; the stored choice sets the name and the checked item */
  function themeControlHtml() {
    var mode = modeOf(storedMode());
    return '<div class="theme-menu">' +
      '<button type="button" class="theme-btn" aria-haspopup="menu" aria-expanded="false" aria-controls="theme-menu-list" aria-label="Tema: ' + mode.short + '">' + themeIconSvg(mode.icon) + '</button>' +
      '<ul class="theme-menu-list" id="theme-menu-list" role="menu" aria-label="Tema" hidden>' +
      THEME_MODES.map(function (m) {
        return '<li role="none"><button type="button" role="menuitemradio" tabindex="-1" aria-checked="' + (m.id === mode.id) + '" data-theme-mode="' + m.id + '">' +
          '<span class="theme-check" aria-hidden="true"></span>' + esc(m.item) + '</button></li>';
      }).join('') + '</ul></div>';
  }
  function themeBtn() { return document.querySelector('.theme-btn'); }
  function setThemeMenu(open, returnFocus) {
    var list = document.getElementById('theme-menu-list');
    if (!list || list.hidden === !open) { return; }
    list.hidden = !open;
    themeBtn().setAttribute('aria-expanded', String(open));
    if (open) { var c = list.querySelector('[aria-checked="true"]'); if (c) { c.focus(); } }
    else if (returnFocus) { themeBtn().focus(); }
  }
  /* user pick: the one place that writes the theme key */
  function chooseTheme(id) {
    try { localStorage.setItem(KEY_THEME, id); } catch (e) { /* ignore */ }
    applyTheme(effectiveTheme(id));
    var m = modeOf(id);
    themeBtn().setAttribute('aria-label', 'Tema: ' + m.short);
    document.querySelectorAll('[data-theme-mode]').forEach(function (el) {
      el.setAttribute('aria-checked', String(el.getAttribute('data-theme-mode') === id));
    });
  }
  /* Arrow keys move between the three items; Escape closes and returns focus to the button; Tab closes. */
  function onThemeKey(ev) {
    var list = document.getElementById('theme-menu-list');
    if (!list || list.hidden) { return; }
    var items = Array.prototype.slice.call(list.querySelectorAll('[role="menuitemradio"]'));
    var i = items.indexOf(document.activeElement);
    if (ev.key === 'Escape') { ev.preventDefault(); setThemeMenu(false, true); }
    else if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault();
      items[(i + (ev.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
    }
    else if (ev.key === 'Home' || ev.key === 'End') {
      ev.preventDefault();
      items[ev.key === 'Home' ? 0 : items.length - 1].focus();
    }
    else if (ev.key === 'Tab') { setThemeMenu(false, false); }
  }
  /* heading font: URL preview (?fonte=) > saved > default; the pre-paint script applies the same rule */
  function optionValue(param, key, allowed, dflt) {
    var u = new URLSearchParams(location.search).get(param);
    if (allowed.indexOf(u) >= 0) { return u; }
    var s = null;
    try { s = localStorage.getItem(key); } catch (e) { s = null; }
    return allowed.indexOf(s) >= 0 ? s : dflt;
  }
  function currentFont() { return optionValue('fonte', KEY_FONT, ['a', 'b'], 'b'); }
  /* footer radios: a click persists the choice; the URL preview never writes */
  function onOptionChoice(ev) {
    var t = ev.target;
    if (!t || t.type !== 'radio') { return; }
    if (t.name === 'heading') { document.documentElement.setAttribute('data-font', t.value); writeOption(KEY_FONT, t.value); }
  }
  function writeOption(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }

  /* phone-frame preview (X17): >= 960 px only; an iframe of the same page with ?moldura=0 so it never nests */
  var KEY_FRAME = 'proame-v4-frame';
  var IN_FRAME = new URLSearchParams(location.search).get('moldura') === '0';
  var WIDE = window.matchMedia('(min-width: 960px)');
  function frameWanted() {
    try { return localStorage.getItem(KEY_FRAME) === '1'; } catch (e) { return false; }
  }
  function frameSrc() {
    return location.pathname.replace(/[^\/]*$/, '') + 'index.html?moldura=0' + location.hash;
  }
  function frameToggleHtml() {
    return '<div class="phone-bar"><label class="opt-check"><input type="checkbox" name="frame-stage" checked><span>Ver em moldura de celular</span></label></div>';
  }
  function applyFrame() {
    if (IN_FRAME) { return; }
    var root = document.documentElement;
    var on = frameWanted() && WIDE.matches;
    var stage = document.getElementById('phone-stage');
    root.classList.toggle('frame-on', on);
    if (on && !stage) {
      stage = document.createElement('div');
      stage.id = 'phone-stage';
      stage.innerHTML = frameToggleHtml() + '<div class="phone-shell"><iframe class="phone-frame" title="Pré-visualização em celular" src="' + frameSrc() + '"></iframe></div>';
      document.body.appendChild(stage);
    } else if (!on && stage) {
      stage.remove();
    }
    Array.prototype.forEach.call(document.querySelectorAll('input[name="frame"]'), function (i) { i.checked = frameWanted(); i.disabled = !WIDE.matches; });
  }
  function onFrameChoice(ev) {
    var t = ev.target;
    if (!t || t.type !== 'checkbox' || (t.name !== 'frame' && t.name !== 'frame-stage')) { return; }
    writeOption(KEY_FRAME, t.checked ? '1' : '0');
    closeProto(); // the frame hides the page chrome, so the panel must not stay open behind it
    applyFrame();
    if (!t.checked) { var f = document.querySelector('input[name="frame"]'); if (f && WIDE.matches) { f.focus(); } }
  }
  function syncFrameHash() {
    var fr = document.querySelector('#phone-stage iframe');
    if (fr && fr.contentWindow && fr.contentWindow.location.hash !== location.hash) { fr.contentWindow.location.hash = location.hash; }
  }
  function initFrame() {
    if (IN_FRAME) {
      document.documentElement.classList.add('in-frame');
      window.addEventListener('hashchange', function () { if (parent !== window && parent.location.hash !== location.hash) { parent.location.hash = location.hash; } });
      return;
    }
    document.addEventListener('change', onFrameChoice);
    window.addEventListener('hashchange', syncFrameHash);
    if (WIDE.addEventListener) { WIDE.addEventListener('change', applyFrame); }
    applyFrame();
  }

  /* ---------- chrome ---------- */
  /* public nav (X02): 6 items in order; routes are hash routes, the router lands in 5a2 */
  var NAV_PUBLIC = [
    ['home', 'Início', '#/'],
    ['quem-somos', 'Quem somos', '#/quem-somos'],
    ['servicos', 'O que realizamos', '#/servicos'],
    ['projetos', 'O que temos', '#/projetos'],
    ['colaborar', 'Como posso colaborar', '#/colaborar'],
    ['transparencia', 'Transparência', '#/transparencia']
  ];
  /* route name -> public nav item (DESIGN 2.3); admin routes have no public item */
  var ROUTE_NAV = { 'home': 'home', 'quem-somos': 'quem-somos', 'servicos': 'servicos', 'projetos': 'projetos', 'projeto': 'projetos', 'colaborar': 'colaborar', 'transparencia': 'transparencia' };
  var ICON_BURGER = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 6h18v2H3zM3 11h18v2H3zM3 16h18v2H3z"/></svg>';

  /* data-nav marks each public link; setCurrent() sets aria-current on every link with the active key */
  function navLinks() {
    return NAV_PUBLIC.map(function (l) {
      return '<a href="' + l[2] + '" data-nav="' + l[0] + '">' + l[1] + '</a>';
    }).join('');
  }
  function setCurrent(routeName) {
    var key = ROUTE_NAV[routeName] || '';
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      if (key && a.getAttribute('data-nav') === key) { a.setAttribute('aria-current', 'page'); }
      else { a.removeAttribute('aria-current'); }
    });
  }
  function header() {
    return '<header class="appbar"><div class="wrap appbar-inner">' +
      '<a class="brand" href="#/" aria-label="' + esc(S.org.domain) + '"><img src="../assets/logo/logo-light@2x.png" alt="" aria-hidden="true"></a>' +
      '<button type="button" class="burger" id="burger" aria-expanded="false" aria-controls="drawer">' + ICON_BURGER + '<span class="sr-only">Abrir menu</span></button>' +
      '<nav class="nav-inline" aria-label="Principal">' + navLinks() + '</nav>' +
      themeControlHtml() +
      '</div></header>';
  }
  /* adaptive drawer (X03): role=dialog, shown below 960 px through the burger; footer and admin rows last */
  function drawerHtml(adminTree) {
    var nav = adminTree ? ProameAdmin.drawerNavHtml() : '<nav class="drawer-nav" aria-label="Principal"><ul>' + NAV_PUBLIC.map(function (l) {
      return '<li><a href="' + l[2] + '" data-nav="' + l[0] + '">' + l[1] + '</a></li>';
    }).join('') +
      '<li class="drawer-sep"><a href="#contato" data-contato>Contato</a></li>' +
      '<li><a href="#/admin">Área do administrador</a></li>' +
      '</ul></nav>';
    return '<div class="drawer-scrim" data-drawer-close hidden></div>' +
      '<div class="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="Menu" hidden>' +
      '<div class="drawer-head"><button type="button" class="drawer-close" data-drawer-close>Fechar</button></div>' +
      nav + '</div>';
  }
  /* footer#contato (X07-X15, DESIGN 2.4 and 7.2). Mobile order: contact, navigation, prototype options. */
  /* contact rows (R2-C1, C2, D1): decorative leading icon, label + value, trailing 48 px copy icon button */
  var ICON_COPY = 'M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z';
  var ICON_CHECK = 'M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z';
  var CONTACT_ICON = {
    place: '<path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/>',
    call: '<path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1C10.61 21 3 13.39 3 4c0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>',
    whatsapp: '<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>',
    mail: '<path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/>',
    youtube: '<rect x="2" y="5" width="20" height="14" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 9.5v5l4.5-2.5z"/>'
  };
  function contactRow(icon, label, valueHtml, action, extraClass) {
    return '<li class="contact-row' + (extraClass ? ' ' + extraClass : '') + '"><svg class="contact-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + icon + '</svg>' +
      '<div class="contact-text"><span class="contact-label">' + esc(label) + '</span><span class="contact-value">' + valueHtml + action + '</span></div></li>';
  }
  /* DESIGN 2.4: '5561991616494' -> '+55 (61) 99161-6494'; values that are not a 13-digit BR number are shown as given */
  function formatPhone(value) {
    var d = String(value).replace(/\D/g, '');
    if (d.length === 13 && d.indexOf('55') === 0) return '+55 (' + d.slice(2, 4) + ') ' + d.slice(4, 9) + '-' + d.slice(9);
    return String(value);
  }
  /* icon button, name "Copiar <rótulo>"; the check icon shows for 2 s after a successful copy (markCopied) */
  function copyButton(value, label, name) {
    return '<button type="button" class="copy-btn" data-copy="' + esc(value) + '" data-label="' + esc(label) + '" aria-label="' + esc(name) + '" title="' + esc(name) + '">' +
      '<svg class="copy-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + ICON_COPY + '"/></svg>' +
      '<svg class="copy-check" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + ICON_CHECK + '"/></svg></button>';
  }
  function markCopied(btn) {
    clearTimeout(btn.copyTimer);
    btn.classList.add('is-copied');
    btn.copyTimer = setTimeout(function () { btn.classList.remove('is-copied'); }, COPIED_FLAG_MS);
  }
  function optionRadios(name, items, checked) {
    return items.map(function (it) {
      return '<label class="opt-radio"><input type="radio" name="' + name + '" value="' + it[0] + '"' + (it[0] === checked ? ' checked' : '') + '><span>' + esc(it[1]) + '</span></label>';
    }).join('');
  }
  /* ---------- Protótipo panel (R2-B1..B3): every prototype option lives here, never in the footer ---------- */
  var KEY_EMPTY = 'proame-v4-empty';
  function emptyWanted() {
    try { return localStorage.getItem(KEY_EMPTY) === '1'; } catch (e) { return false; }
  }
  /* R2-I1..I4: one empty-state card for every listing (message + one next step, HTML). */
  function emptyState(message, next) {
    return '<div class="empty-state"><p class="empty-msg">' + esc(message) + '</p>' +
      (next ? '<p class="empty-next">' + next + '</p>' : '') + '</div>';
  }
  function protoPanelHtml() {
    return '<div class="sheet-body proto-body">' +
      '<h2 id="proto-title">Protótipo</h2>' +
      '<p class="caption">Opções desta amostra. Não fazem parte do aplicativo.</p>' +
      '<fieldset class="opt-group"><legend>Fonte dos títulos</legend>' +
        optionRadios('heading', [['a', 'Opção A (Fraunces)'], ['b', 'Opção B (Source Serif 4)']], currentFont()) + '</fieldset>' +
      '<fieldset class="opt-group"><legend>Listas</legend>' +
        '<label class="opt-check"><input type="checkbox" name="empty"' + (emptyWanted() ? ' checked' : '') + '><span>Simular listas vazias</span></label></fieldset>' +
      '<fieldset class="opt-group"><legend>Projetos de exemplo</legend>' +
        '<label class="opt-check"><input type="checkbox" name="demo-projects"' + (demoOn ? ' checked' : '') + '><span>Mostrar mais projetos de exemplo</span></label>' +
        '<p class="caption">Só nesta sessão: ao recarregar a página, a opção volta ao padrão.</p></fieldset>' +
      '<div class="opt-frame"><label class="opt-check"><input type="checkbox" name="frame"' + (frameWanted() ? ' checked' : '') + (WIDE.matches ? '' : ' disabled') + '><span>Ver em moldura de celular</span></label>' +
        '<p class="caption opt-frame-note">Disponível só em telas largas.</p></div>' +
      '<ul class="proto-links"><li><a href="../index.html">Protótipo v1</a></li><li><a href="../v2/index.html">Protótipo v2</a></li><li><a href="../v3/index.html">Protótipo v3</a></li>' +
        '<li><a href="#/acessibilidade" data-proto-close>Testar acessibilidade</a></li></ul>' +
      '<p class="caption">Protótipo com dados fictícios.</p>' +
      '</div>' +
      '<div class="sheet-actions"><button type="button" class="btn btn-outline" data-proto-close>Fechar</button></div>';
  }
  function protoDialog() { return document.getElementById('proto-dialog'); }
  /* rebuilt on each open so the checked states match the stored choices */
  function protoPanelOpen() {
    var d = protoDialog();
    d.innerHTML = protoPanelHtml();
    d.setAttribute('aria-labelledby', 'proto-title'); /* set with the content, so it never dangles while the panel is empty */
    if (!d.open) { d.showModal(); }
  }
  function closeProto() {
    var d = protoDialog();
    if (d && d.open) { d.close(); }
  }
  /* D13: demo projects are in memory only. Turning the toggle on adds them to S.projects; off (or any load) removes them,
     including any stored copy, so they never survive a reload. Admin-saved projects with other ids are untouched. */
  var demoOn = false;
  function setDemoProjects(on) {
    var ids = S.demoExtraProjects.map(function (p) { return p.id; });
    var isDemo = function (p) { return ids.indexOf(p.id) >= 0; };
    for (var i = S.projects.length - 1; i >= 0; i--) { if (isDemo(S.projects[i])) { S.projects.splice(i, 1); } }
    var stored = readJSON(KEY_PROJECTS, null);
    if (Array.isArray(stored) && stored.some(isDemo)) { writeJSON(KEY_PROJECTS, stored.filter(function (p) { return !isDemo(p); })); }
    if (on) { S.demoExtraProjects.forEach(function (p) { S.projects.push(JSON.parse(JSON.stringify(p))); }); }
    demoOn = on;
  }
  /* re-renders the current route in place (the Protótipo dialog stays open) */
  function rerenderCurrent() {
    var r = ProameRouter.resolve(location.hash);
    if (r.route && !r.redirect) { renderRoute(document.getElementById('conteudo'), r.route.name, r.params); }
  }
  function onEmptyChoice(ev) {
    var t = ev.target;
    if (t && t.type === 'checkbox' && t.name === 'empty') { writeOption(KEY_EMPTY, t.checked ? '1' : '0'); }
    if (t && t.type === 'checkbox' && t.name === 'demo-projects') { setDemoProjects(t.checked); rerenderCurrent(); }
  }
  /* v4: reviewer chrome (Protótipo pill, restore-sample control, login notes) shows only with ?revisao=1.
     The flag persists for the browser session (sessionStorage), so it survives route changes. */
  function reviewMode() {
    if (new URLSearchParams(location.search).get('revisao') === '1') {
      try { sessionStorage.setItem('proame-v4-revisao', '1'); } catch (e) { /* ignore */ }
      return true;
    }
    try { return sessionStorage.getItem('proame-v4-revisao') === '1'; } catch (e) { return false; }
  }
  window.proameReviewMode = reviewMode;
  /* floating button (bottom-left, 16 px) and its native dialog; the phone-frame iframe hides both (CSS) */
  function initProto() {
    if (!reviewMode()) { return; } /* v4: no Protótipo pill for stakeholders; the panel is review-only */
    var fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'proto-fab';
    fab.className = 'proto-fab';
    fab.setAttribute('aria-haspopup', 'dialog');
    fab.setAttribute('aria-controls', 'proto-dialog');
    fab.textContent = 'Protótipo';
    var d = document.createElement('dialog');
    d.id = 'proto-dialog';
    d.className = 'sheet proto-dialog';
    document.body.appendChild(fab);
    document.body.appendChild(d);
    fab.addEventListener('click', protoPanelOpen);
    d.addEventListener('click', function (ev) { if (ev.target.closest('[data-proto-close]')) { closeProto(); } });
    d.addEventListener('close', function () {
      // restore focus only when it was lost with the dialog; a navigation may already have moved it to main
      var a = document.activeElement;
      if (!a || a === document.body || d.contains(a)) { fab.focus(); }
    });
    // native showModal does not stop Tab at the last control, so the panel wraps focus itself (R2-B2)
    d.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Tab') { return; }
      var f = Array.prototype.slice.call(d.querySelectorAll('a[href], button:not([disabled]), input:not([disabled])'));
      var first = f[0];
      var last = f[f.length - 1];
      if (ev.shiftKey && (document.activeElement === first || !d.contains(document.activeElement))) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && (document.activeElement === last || !d.contains(document.activeElement))) { ev.preventDefault(); first.focus(); }
    });
    document.addEventListener('change', onEmptyChoice);
  }

  var EXT_ICO = ' <svg class="ext-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/></svg><span class="sr-only">(abre em nova aba)</span>';
  function footer() {
    var c = S.contact;
    var waDigits = String(c.whatsapp).replace(/\D/g, '');
    var telDigits = String(c.phone).replace(/\D/g, '');
    if (telDigits.length <= 11) telDigits = '55' + telDigits; /* a national number typed without +55 still dials correctly */
    var waText = formatPhone(c.whatsapp);
    var igHandle = c.instagram.replace(/^@/, '');
    var mapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c.address);
    return '<footer class="site-footer" id="contato" tabindex="-1" aria-label="Rodapé"><div class="wrap footer-grid">' +
      '<div class="footer-block footer-brand">' +
        '<img class="footer-logo footer-logo-full" src="' + S.org.logoBase + '@2x.png" width="120" height="45" alt="' + esc(S.org.name) + '">' +
        '<img class="footer-logo footer-logo-light" src="' + S.org.logoLightBase + '@2x.png" width="120" height="45" alt="' + esc(S.org.name) + '">' +
        '<p class="caption">' + esc(S.org.fullName) + ', ' + esc(S.org.city) + '</p>' +
        /* Helder 2026-12-03: like v2, the meta items sit under the logo (lowest emphasis), not in a strip below */
        '<ul class="footer-meta caption">' +
          '<li>© 2026 ' + esc(S.org.name) + '</li>' +
          '<li><a href="#/admin">Área do administrador</a></li>' +
          '<li>Versão ' + esc(S.releases[0].version) + ' · <a href="#/admin/novidades">Ver novidades</a></li>' +
        '</ul>' +
      '</div>' +
      '<section class="footer-block footer-contact" aria-label="Contato">' +
        '<ul class="contact-list">' +
          /* Helder 2026-12-03: Endereço first, then Telefone, WhatsApp, E-mail, Instagram, YouTube (Helder 2026-12-03, no section title or top rule). R3-8: the copy button sits inline, named after what it copies. */
          contactRow(CONTACT_ICON.place, 'Endereço', '<a href="' + mapUrl + '" target="_blank" rel="noopener">' + esc(c.address) + EXT_ICO + '</a>', copyButton(c.address, 'Endereço', 'Copiar endereço')) +
          contactRow(CONTACT_ICON.call, 'Telefone', '<a href="tel:+' + esc(telDigits) + '">' + esc(c.phone) + '</a>', copyButton(c.phone, 'Telefone', 'Copiar telefone')) +
          contactRow(CONTACT_ICON.whatsapp, 'WhatsApp', '<a href="https://wa.me/' + esc(waDigits) + '">' + esc(waText) + '</a>', copyButton(waText, 'WhatsApp', 'Copiar WhatsApp')) +
          contactRow(CONTACT_ICON.mail, 'E-mail', '<a href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a>', copyButton(c.email, 'E-mail', 'Copiar e-mail')) +
          /* Instagram and YouTube follow the same pattern as the other rows (grey icon, label, link, copy): recognised by glyph and name */
          contactRow(CONTACT_ICON.instagram, 'Instagram', '<a href="https://instagram.com/' + esc(igHandle) + '" target="_blank" rel="noopener">@' + esc(igHandle) + EXT_ICO + '</a>', copyButton('@' + igHandle, 'Instagram', 'Copiar Instagram')) +
          contactRow(CONTACT_ICON.youtube, 'YouTube', '<a href="https://youtube.com/@' + esc(c.youtube) + '" target="_blank" rel="noopener">@' + esc(c.youtube) + EXT_ICO + '</a>', copyButton('@' + c.youtube, 'YouTube', 'Copiar YouTube')) +
        '</ul>' +
      '</section>' +
      '</div>' +
      '</footer>';
  }

  /* ---------- drawer (X03) ---------- */
  function focusables(root) {
    return Array.prototype.slice.call(root.querySelectorAll('a[href], button:not([disabled])'));
  }
  function setPageInert(on) {
    // While the modal drawer is open, everything outside it is inert (no focus, no clicks).
    Array.prototype.forEach.call(document.body.children, function (el) {
      if (el.id === 'drawer-root' || el.id === 'toast') { return; }
      if (on) { el.setAttribute('inert', ''); } else { el.removeAttribute('inert'); }
    });
  }
  function openDrawer() {
    document.getElementById('drawer').hidden = false;
    document.querySelector('.drawer-scrim').hidden = false;
    $('#burger').setAttribute('aria-expanded', 'true');
    setPageInert(true);
    // focus moves to the first nav item on open, per DESIGN 2.3
    document.querySelector('#drawer .drawer-nav a').focus();
  }
  function closeDrawer(returnFocus) {
    if (document.getElementById('drawer').hidden) { return; }
    document.getElementById('drawer').hidden = true;
    document.querySelector('.drawer-scrim').hidden = true;
    $('#burger').setAttribute('aria-expanded', 'false');
    setPageInert(false);
    if (returnFocus) { $('#burger').focus(); }
  }
  function onDrawerKey(ev) {
    var d = document.getElementById('drawer');
    if (d.hidden) { return; }
    if (ev.key === 'Escape') { ev.preventDefault(); closeDrawer(true); return; }
    if (ev.key !== 'Tab') { return; }
    // focus trap: Tab wraps between the first and last focusable inside the drawer
    var f = focusables(d);
    var first = f[0];
    var last = f[f.length - 1];
    var inside = d.contains(document.activeElement);
    if (ev.shiftKey && (!inside || document.activeElement === first)) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && (!inside || document.activeElement === last)) { ev.preventDefault(); first.focus(); }
  }
  function onChromeClick(ev) {
    var t = ev.target;
    // delegated: the header is rebuilt when the chrome mode changes (public / admin)
    var themeTrigger = t.closest('.theme-btn');
    if (themeTrigger) { setThemeMenu(document.getElementById('theme-menu-list').hidden, false); return; }
    var themeItem = t.closest('[data-theme-mode]');
    if (themeItem) { chooseTheme(themeItem.getAttribute('data-theme-mode')); setThemeMenu(false, true); return; }
    if (!t.closest('.theme-menu')) { setThemeMenu(false, false); }
    if (t.closest('#burger')) { openDrawer(); return; }
    if (t.closest('[data-drawer-close]')) { closeDrawer(true); return; }
    var contato = t.closest('[data-contato]');
    if (contato) {
      // jumps to footer#contato and focuses it; focus does not return to the burger
      ev.preventDefault();
      closeDrawer(false);
      var target = document.getElementById('contato');
      if (target) { target.setAttribute('tabindex', '-1'); target.focus(); }
    }
  }

  /* ---------- clicks: skip link, copy buttons, error-summary anchors ---------- */
  function onDocClick(ev) {
    var t = ev.target;
    var skip = t.closest('a.skip');
    if (skip) { ev.preventDefault(); document.getElementById('conteudo').focus(); return; }
    var copy = t.closest('[data-copy]');
    if (copy) {
      var label = copy.getAttribute('data-label');
      copyText(copy.getAttribute('data-copy'),
        function () { snackbar(label + ' copiado'); markCopied(copy); },
        function () { toast('Não foi possível copiar. Selecione o texto e copie.'); });
      return;
    }
    var anchor = t.closest('.summary-error a[href^="#"]');
    if (anchor) {
      // summary links focus their field; they must not change the hash (the router would read it as a route)
      ev.preventDefault();
      var target = document.getElementById(anchor.getAttribute('href').slice(1));
      if (target) { target.focus(); }
    }
  }

  /* ---------- routes (router.js owns the table; these are the screens) ---------- */
  /* Admin gate (DESIGN F4): no session -> S09 with the message; S09 returns to the stored hash after login. */
  function adminGuard(route) {
    if (route.name === 'admin-login' || !route.admin || ProameAdmin.isLoggedIn()) { return null; }
    ProameAdmin.setGate({ message: 'Entre para acessar a área do administrador.', returnTo: location.hash });
    return 'admin/login';
  }
  /* S08 page not found (DESIGN 7.1 copy). */
  function renderNotFound(main) {
    setMode(false);
    setCurrent('');
    main.innerHTML = '<div class="wrap section"><h1>Página não encontrada</h1>' +
      '<p class="mt-3">O endereço não existe ou foi trocado. Volte ao início ou veja os projetos.</p>' +
      '<p class="mt-4"><a class="btn btn-primary" href="#/">Ir para o início</a> ' +
      '<a class="btn btn-outline" href="#/projetos">Ver projetos</a></p></div>';
  }
  /* Routes whose screens arrive in 5c2 and 5c3. */
  function renderStub(main) {
    main.innerHTML = '<div class="wrap section"><h1>Em construção</h1><p class="mt-3">Esta tela ainda não está montada neste protótipo.</p>' +
      '<p class="mt-4"><a class="btn btn-outline" href="#/admin">Voltar ao painel</a></p></div>';
  }
  /* Public screens (S01-S07) register into window.ProamePages from pages-public.js; admin screens from pages-admin*.js. */
  function renderRoute(main, name, params) {
    var admin = name.indexOf('admin') === 0;
    setMode(admin);
    setCurrent(name);
    if (admin) { ProameAdmin.markRoute(name); }
    var page = window.ProamePages && window.ProamePages[name];
    if (page) { page(main, params); } else { renderStub(main, name); }
  }

  /* ---------- chrome mode: public header/footer/drawer, or admin top bar + rail (X04) ---------- */
  var MODE_KEY = '';
  /* Rebuilds the chrome only when the mode or the session changes; theme and route do not need a rebuild. */
  function setMode(admin) {
    var loggedIn = admin && ProameAdmin.isLoggedIn();
    var key = !admin ? 'public' : (loggedIn ? 'admin-in' : 'admin-out');
    if (key === MODE_KEY) { return; }
    MODE_KEY = key;
    document.body.classList.toggle('is-admin', admin);
    document.getElementById('site-header').innerHTML = admin ? ProameAdmin.barHtml(loggedIn) : header();
    var foot = document.getElementById('site-footer');
    foot.innerHTML = admin ? '' : footer();
    foot.hidden = admin;
    var rail = document.getElementById('admin-rail');
    rail.innerHTML = loggedIn ? ProameAdmin.railHtml() : '';
    rail.hidden = !loggedIn;
    document.getElementById('drawer-root').innerHTML = drawerHtml(loggedIn);
  }

  /* ---------- mount ---------- */
  function init() {
    document.getElementById('site-header').innerHTML = header();
    document.getElementById('site-footer').innerHTML = footer();
    var drawerRoot = document.createElement('div');
    drawerRoot.id = 'drawer-root';
    drawerRoot.innerHTML = drawerHtml();
    document.body.appendChild(drawerRoot);
    document.addEventListener('click', onChromeClick);
    document.addEventListener('click', onDocClick);
    // footer radios: 'click' catches re-selecting the checked option, 'change' catches arrow keys; both are idempotent
    document.addEventListener('click', onOptionChoice);
    document.addEventListener('change', onOptionChoice);
    document.addEventListener('keydown', onDrawerKey);
    document.addEventListener('keydown', onThemeKey);
    // Automático follows the OS live; an explicit Claro or Escuro choice never changes (R2-A3, Review Focus 1)
    OS_DARK.addEventListener('change', function () { if (storedMode() === 'auto') { applyTheme(effectiveTheme('auto')); } });
    initFrame();
    bindToast();
    window.addEventListener('hashchange', function () {
      closeDrawer(false); closeProto();
      /* a route change never leaves an admin dialog open on the next page (review finding: privacy) */
      Array.prototype.forEach.call(document.querySelectorAll('dialog[open]'), function (d) { d.close(); });
    });
    initProto();
    // leaving the burger range (960 px and up) closes an open drawer
    window.matchMedia('(min-width: 960px)').addEventListener('change', function (ev) { if (ev.matches) { closeDrawer(false); } });
    // load path: reflect the mode without writing storage (the old unconditional setTheme write is the persistence bug)
    applyTheme(currentTheme());
    // shared helpers for 5b and 5c screens and for QA
    window.ProameUI = {
      toast: toast, snackbar: snackbar, hideToast: hideToast, confirmDialog: confirmDialog, errorSummary: errorSummary, copyText: copyText,
      emptyWanted: emptyWanted, emptyState: emptyState,
      esc: esc, fmtDate: fmtDate, fmtDT: fmtDT, readJSON: readJSON, writeJSON: writeJSON,
      projectById: projectById, published: published, typeName: typeName, setCurrent: setCurrent,
      KEYS: { signups: KEY_SIGNUPS, offers: KEY_OFFERS }, S: S, themeControlHtml: themeControlHtml
    };
    /* WCAG 2.4.2: the document title follows the route (first h1; the home hero heading is long, so Início). */
    function syncTitle(main, name) {
      var h = main.querySelector('h1');
      var label = name === 'home' ? 'Início' : (h ? h.textContent.replace(/\s+/g, ' ').trim() : 'Início');
      var area = name.indexOf('admin') === 0 ? ' · Administração' : ''; /* W2-05 */
      document.title = S.org.name + ' – ' + label + area + ' (v4)';
    }
    setDemoProjects(false); // D13: demo projects never survive a load, even if a stored copy exists
    ProameRouter.start({
      main: function () { return document.getElementById('conteudo'); },
      render: function (main, name, params) { renderRoute(main, name, params); syncTitle(main, name); },
      notFound: function (main) { renderNotFound(main); syncTitle(main, 'notfound'); },
      guard: adminGuard
    });
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
