/* PROAME v3 prototype - hash router (DESIGN 2.2).
   Classic script, no build step. Exposes window.ProameRouter:
   start({ main, render, notFound, guard }) renders the route table into `main`.
   The route table holds the 21 registered routes; S08 (404) is the fallback for anything else. */
(function () {
  'use strict';

  /* [name, path pattern, admin?] - order matters: literal segments are listed before `:id` patterns. */
  var ROUTES = [
    { name: 'home', path: '', admin: false },
    { name: 'quem-somos', path: 'quem-somos', admin: false },
    { name: 'servicos', path: 'servicos', admin: false },
    { name: 'projetos', path: 'projetos', admin: false },
    { name: 'projeto', path: 'projeto/:id', admin: false },
    { name: 'colaborar', path: 'colaborar', admin: false },
    { name: 'transparencia', path: 'transparencia', admin: false },
    { name: 'acessibilidade', path: 'acessibilidade', admin: false }, /* S22, prototype-only (DESIGN 2.5) */
    { name: 'admin-login', path: 'admin/login', admin: true },
    { name: 'admin-painel', path: 'admin', admin: true },
    { name: 'admin-paginas', path: 'admin/paginas', admin: true },
    { name: 'admin-projetos', path: 'admin/projetos', admin: true },
    { name: 'admin-projeto-novo', path: 'admin/projetos/novo', admin: true },
    { name: 'admin-projeto', path: 'admin/projetos/:id', admin: true },
    { name: 'admin-inscricoes', path: 'admin/inscricoes', admin: true },
    { name: 'admin-ofertas', path: 'admin/ofertas', admin: true },
    { name: 'admin-editais', path: 'admin/editais', admin: true },
    { name: 'admin-administradores', path: 'admin/administradores', admin: true },
    { name: 'admin-configuracoes', path: 'admin/configuracoes', admin: true },
    { name: 'admin-auditoria', path: 'admin/auditoria', admin: true },
    { name: 'admin-ajuda', path: 'admin/ajuda', admin: true },
    { name: 'admin-novidades', path: 'admin/novidades', admin: true }
  ];

  /* Old links keep working; the redirect replaces the history entry (DESIGN 2.2). */
  var ALIASES = [
    { from: 'home', to: '' },
    { from: 'admin/projeto/novo', to: 'admin/projetos/novo' },
    { from: 'admin/projeto/:id', to: 'admin/projetos/:id' }
  ];

  var options = null;
  var rendered = false; /* true after the first render; later in-page fragments are ignored */
  var lastPath = null; /* scroll resets only when the route path changes (a same-route re-render keeps the position) */

  function segments(path) {
    return path.split('/').filter(function (s) { return s !== ''; });
  }

  /* Matches a concrete path (no leading '#') against a pattern; returns params or null. */
  function matchPattern(pattern, path) {
    var want = segments(pattern);
    var have = segments(path);
    if (want.length !== have.length) { return null; }
    var params = {};
    for (var i = 0; i < want.length; i++) {
      if (want[i].charAt(0) === ':') {
        params[want[i].slice(1)] = safeDecode(have[i]);
      } else if (want[i] !== have[i]) {
        return null;
      }
    }
    return params;
  }

  function safeDecode(s) {
    try { return decodeURIComponent(s); } catch (e) { return s; }
  }

  /* Reads location.hash. Only '#/...' is a route; any other fragment is treated as unknown. */
  function pathFromHash(hash) {
    if (hash === '' || hash === '#') { return ''; }
    if (hash.indexOf('#/') !== 0) { return null; }
    return hash.slice(2).split('?')[0].replace(/\/+$/, '');
  }

  /* Returns { redirect: path } for aliases, { route, params } for a match, or { route: null } for 404. */
  function resolve(hash) {
    var path = pathFromHash(hash);
    if (path === null) { return { route: null, params: {} }; }
    for (var a = 0; a < ALIASES.length; a++) {
      var ap = matchPattern(ALIASES[a].from, path);
      if (ap) {
        var target = ALIASES[a].to.replace(/:(\w+)/g, function (_, k) { return ap[k]; });
        return { redirect: target };
      }
    }
    for (var r = 0; r < ROUTES.length; r++) {
      var params = matchPattern(ROUTES[r].path, path);
      if (params) { return { route: ROUTES[r], params: params }; }
    }
    return { route: null, params: {} };
  }

  function dispatch(isNavigation) {
    // A non-route fragment (e.g. '#contato') is an in-page anchor: stay put, never render a 404 for it.
    if (pathFromHash(location.hash) === null && rendered) { return; }
    rendered = true;
    var r = resolve(location.hash);
    if (r.redirect !== undefined) { location.replace('#/' + r.redirect); return; }
    if (r.route && options.guard) {
      var target = options.guard(r.route, r.params);
      if (target) { location.replace('#/' + target); return; }
    }
    var main = options.main();
    if (r.route) { options.render(main, r.route.name, r.params); }
    else { options.notFound(main); }
    var path = pathFromHash(location.hash);
    if (path !== lastPath) { window.scrollTo(0, 0); lastPath = path; }
    if (isNavigation) { main.focus({ preventScroll: true }); }
  }

  /* options: { main: () => element, render(main, name, params), notFound(main), guard(route, params) -> path | null } */
  function start(opts) {
    options = opts;
    window.addEventListener('hashchange', function () { dispatch(true); });
    dispatch(false);
  }

  window.ProameRouter = {
    start: start,
    resolve: resolve,
    routes: ROUTES.map(function (r) { return r.name; })
  };
})();
