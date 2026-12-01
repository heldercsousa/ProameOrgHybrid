/* PROAME v3 prototype - admin shell (DESIGN 2.3 X04, F4, F10, F11; copy 7.5-7.6).
   Owns: the admin session (sessionStorage, proame-v3-session), the append-only audit log (F11), saved
   page and contact overrides (proame-v3-pages), the admin chrome markup (top bar, rail, drawer rows).
   Classic script, no build step. Exposes window.ProameAdmin. Loaded before app.js, which calls the chrome
   functions on every route. Stored overrides are applied at load so public screens read them. */
(function () {
  'use strict';

  var S = window.PROAME_V3_SEED;
  var KEY_SESSION = 'proame-v3-session';
  var KEY_AUDIT = 'proame-v3-audit';
  var KEY_PAGES = 'proame-v3-pages';
  var KEY_STATUS = 'proame-v3-status';

  /* Pristine seed values, copied before any override is applied; "Restaurar dados de exemplo" reads them back. */
  var PRISTINE = JSON.parse(JSON.stringify({
    home: S.pages.home, quemSomos: S.pages.quemSomos, servicos: S.pages.servicos, contact: S.contact,
    editais: S.editais, admins: S.admins, settings: S.settings, smtp: S.smtp, notifications: S.notifications,
    consentVersion: S.consentVersion, termHistory: S.termHistory, termBody: S.termBody
  }));
  /* Keys a restore keeps: the admin session and the reader's preferences (theme, accent, heading font). */
  var KEEP_KEYS = ['proame-v3-session', 'proame-v3-theme', 'proame-v3-accent', 'proame-v3-font', 'proame-v3-frame'];

  /* Local storage helpers: app.js helpers are not ready at load time. */
  function readStore(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function writeStore(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable: prototype keeps running */ }
  }
  function U() { return window.ProameUI; }
  function esc(v) { return U().esc(v); }

  /* Public-facing overrides (DESIGN 7.6 page fields) are applied to the seed so every public screen reads them. */
  function applyStoredPages() {
    var o = readStore(KEY_PAGES, null);
    if (!o) { return; }
    if (o.home) { Object.assign(S.pages.home, o.home); }
    if (o.quemSomos) { Object.assign(S.pages.quemSomos, o.quemSomos); }
    if (o.servicos) { Object.assign(S.pages.servicos, o.servicos); }
    if (o.contact) { Object.assign(S.contact, o.contact); }
  }
  applyStoredPages();

  /* ---------- session (DESIGN F4) ---------- */
  var gate = null;
  function session() {
    try { return JSON.parse(sessionStorage.getItem(KEY_SESSION)); } catch (e) { return null; }
  }
  function isLoggedIn() { return !!session(); }
  function signIn(admin) {
    try { sessionStorage.setItem(KEY_SESSION, JSON.stringify({ id: admin.id, name: admin.name, role: admin.role })); } catch (e) { /* ignore */ }
  }
  function signOut() {
    try { sessionStorage.removeItem(KEY_SESSION); } catch (e) { /* ignore */ }
  }
  /* The guard stores where the visitor was going; S09 reads it once and returns there after login. */
  function setGate(g) { gate = g; }
  function takeGate() { var g = gate; gate = null; return g; }

  /* ---------- audit log (DESIGN F11): entries are appended, never edited; restore resets them ---------- */
  function auditEntries() {
    var list = readStore(KEY_AUDIT, null);
    if (!Array.isArray(list)) { list = S.auditLog.slice(); }
    return list.slice().sort(function (a, b) { return a.at < b.at ? 1 : -1; });
  }
  function audit(event) {
    var me = session();
    var list = Array.isArray(readStore(KEY_AUDIT, null)) ? readStore(KEY_AUDIT, []) : S.auditLog.slice();
    list.push({ at: new Date().toISOString(), actor: me ? me.name : '', event: event });
    writeStore(KEY_AUDIT, list);
  }

  /* ---------- records shared by the admin screens ---------- */
  function signupStatusOverrides() { return readStore(KEY_STATUS, {}); }
  /* All inscriptions: seed plus those saved in this browser, with saved status overrides (same rule as app.js). */
  function signupsAll() {
    var overrides = signupStatusOverrides();
    return S.signups.concat(readStore(U().KEYS.signups, [])).map(function (s) {
      var copy = Object.assign({}, s);
      copy.status = overrides[s.id] || s.status;
      return copy;
    });
  }
  function offersAll() {
    return S.offers.concat(readStore(U().KEYS.offers, []));
  }
  function pagesValues() {
    return {
      home: { heroTitle: S.pages.home.heroTitle, heroText: S.pages.home.heroText, missionText: S.pages.home.missionText },
      quemSomos: { body: S.pages.quemSomos.body },
      servicos: { intro: S.pages.servicos.intro },
      contact: Object.assign({}, S.contact)
    };
  }
  /* Saves the S11 form: stores the overrides and applies them to the seed (public footer reads S.contact on next render). */
  function savePages(v) {
    var stored = readStore(KEY_PAGES, {});
    stored.home = v.home;
    stored.quemSomos = v.quemSomos;
    stored.servicos = v.servicos;
    stored.contact = v.contact;
    writeStore(KEY_PAGES, stored);
    Object.assign(S.pages.home, v.home);
    Object.assign(S.pages.quemSomos, v.quemSomos);
    Object.assign(S.pages.servicos, v.servicos);
    Object.assign(S.contact, v.contact);
  }
  /* "Restaurar dados de exemplo": clears what this browser changed and returns the seed values (theme is a preference, kept). */
  function restoreSample() {
    var keys = [];
    for (var i = 0; i < localStorage.length; i++) { keys.push(localStorage.key(i)); }
    keys.forEach(function (k) {
      if (k && k.indexOf('proame-v3-') === 0 && KEEP_KEYS.indexOf(k) < 0) {
        try { localStorage.removeItem(k); } catch (e) { /* ignore */ }
      }
    });
    writeStore(KEY_AUDIT, []);
    var fresh = JSON.parse(JSON.stringify(PRISTINE));
    Object.assign(S.pages.home, fresh.home);
    Object.assign(S.pages.quemSomos, fresh.quemSomos);
    Object.assign(S.pages.servicos, fresh.servicos);
    Object.assign(S.contact, fresh.contact);
    S.editais = fresh.editais;
    S.admins = fresh.admins;
    S.settings = fresh.settings;
    S.smtp = fresh.smtp;
    S.notifications = fresh.notifications;
    S.consentVersion = fresh.consentVersion;
    S.termHistory = fresh.termHistory;
    S.termBody = fresh.termBody;
  }

  /* ---------- chrome (X04): groups from DESIGN 2.3; route names match the router table ---------- */
  var GROUPS = [
    { title: '', items: [['admin-painel', 'Painel', 'index.html#/admin']] },
    { title: 'Conteúdo', items: [
      ['admin-paginas', 'Páginas e contato', 'index.html#/admin/paginas'],
      ['admin-projetos', 'Projetos', 'index.html#/admin/projetos'],
      ['admin-editais', 'Editais', 'index.html#/admin/editais']
    ] },
    { title: 'Participação', items: [
      ['admin-inscricoes', 'Inscrições', 'index.html#/admin/inscricoes'],
      ['admin-ofertas', 'Ofertas', 'index.html#/admin/ofertas']
    ] },
    { title: 'Sistema', items: [
      ['admin-administradores', 'Administradores', 'index.html#/admin/administradores'],
      ['admin-configuracoes', 'Configurações (Root)', 'index.html#/admin/configuracoes'],
      ['admin-auditoria', 'Auditoria', 'index.html#/admin/auditoria']
    ] },
    { title: 'Suporte', items: [
      ['admin-ajuda', 'Ajuda', 'index.html#/admin/ajuda'],
      ['admin-novidades', 'Novidades', 'index.html#/admin/novidades']
    ] }
  ];
  /* route name -> pageHelp key (data.js pageHelp); the "?" button in the top bar opens it */
  var HELP_KEY = {
    'admin-painel': '/admin', 'admin-paginas': '/admin/paginas', 'admin-projetos': '/admin/projetos',
    'admin-projeto-novo': '/admin/projeto', 'admin-projeto': '/admin/projeto', 'admin-inscricoes': '/admin/inscricoes',
    'admin-ofertas': '/admin/ofertas', 'admin-editais': '/admin/editais', 'admin-administradores': '/admin/administradores',
    'admin-configuracoes': '/admin/configuracoes', 'admin-auditoria': '/admin/auditoria', 'admin-ajuda': '/admin/ajuda',
    'admin-novidades': '/admin/novidades'
  };
  var ICON_BURGER = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 6h18v2H3zM3 11h18v2H3zM3 16h18v2H3z"/></svg>';

  function isDark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }

  /* Groups as lists; the same markup serves the rail (>= 960) and the drawer (< 960). */
  function groupsHtml() {
    return GROUPS.map(function (g) {
      var items = g.items.map(function (it) {
        return '<li><a href="' + it[2] + '" data-admin-route="' + it[0] + '">' + esc(it[1]) + '</a></li>';
      }).join('');
      return (g.title ? '<p class="rail-title" aria-hidden="true">' + esc(g.title) + '</p>' : '') +
        '<ul aria-label="' + esc(g.title || 'Painel') + '">' + items + '</ul>';
    }).join('');
  }
  function railHtml() {
    return '<div class="rail-inner">' + groupsHtml() + '</div>';
  }
  /* Drawer rows for admin (X03 admin tree), with "Ver site" and "Sair" last. */
  function drawerNavHtml() {
    return '<nav class="drawer-nav admin-drawer-nav" aria-label="Administração">' + groupsHtml() +
      '<ul class="admin-drawer-foot"><li class="drawer-sep"><a href="index.html#/">Ver site</a></li>' +
      '<li><button type="button" class="drawer-logout" data-admin-logout>Sair</button></li></ul></nav>';
  }
  /* Top bar: logo, "?" help (only when signed in), "Ver site", "Sair", theme toggle. Burger only when signed in (drawer). */
  function barHtml(loggedIn) {
    return '<header class="appbar admin-appbar"><div class="wrap appbar-inner">' +
      (loggedIn ? '<button type="button" class="burger" id="burger" aria-expanded="false" aria-controls="drawer">' + ICON_BURGER + '<span class="sr-only">Abrir menu</span></button>' : '') +
      '<a class="brand" href="index.html#/admin"><img src="../assets/logo/logo-light@2x.png" alt="PROAME.org"></a>' +
      '<div class="admin-bar-actions">' +
        (loggedIn ? '<button type="button" class="help-btn admin-help" aria-haspopup="dialog" data-page-help="/admin" aria-label="Ajuda sobre esta página">?</button>' : '') +
        '<a class="admin-bar-link" href="index.html#/">Ver site</a>' +
        (loggedIn ? '<button type="button" class="admin-bar-link" data-admin-logout>Sair</button>' : '') +
        '<button type="button" class="theme-toggle" aria-pressed="' + isDark() + '">Modo escuro</button>' +
      '</div></div></header>';
  }
  /* Marks the current admin route: aria-current on rail and drawer rows, and the help key for the "?" button. */
  function markRoute(name) {
    document.querySelectorAll('[data-admin-route]').forEach(function (a) {
      if (a.getAttribute('data-admin-route') === name) { a.setAttribute('aria-current', 'page'); }
      else { a.removeAttribute('aria-current'); }
    });
    document.querySelectorAll('.admin-help').forEach(function (b) {
      b.setAttribute('data-page-help', HELP_KEY[name] || '/admin');
    });
  }

  /* Sign-out (F4): clears the session, toast, routes to S01. Delegated so rebuilt chrome keeps working. */
  document.addEventListener('click', function (ev) {
    if (!ev.target.closest || !ev.target.closest('[data-admin-logout]')) { return; }
    signOut();
    U().toast('Você saiu da área do administrador.');
    location.hash = '#/';
  });

  window.ProameAdmin = {
    isLoggedIn: isLoggedIn,
    session: session,
    signIn: signIn,
    signOut: signOut,
    setGate: setGate,
    takeGate: takeGate,
    audit: audit,
    auditEntries: auditEntries,
    signupsAll: signupsAll,
    offersAll: offersAll,
    pagesValues: pagesValues,
    savePages: savePages,
    restoreSample: restoreSample,
    railHtml: railHtml,
    drawerNavHtml: drawerNavHtml,
    barHtml: barHtml,
    markRoute: markRoute
  };
})();
