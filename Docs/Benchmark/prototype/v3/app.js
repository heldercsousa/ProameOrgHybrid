/* PROAME v3 prototype - three pages (Início, Projeto + inscrição, Admin > Inscrições).
   Plain script, no build step, works from file://. Seed copy comes from data.js (copied from v2). */
(function () {
  'use strict';

  var S = window.PROAME_V3_SEED;
  var KEY_THEME = 'proame-v3-theme';
  var KEY_SIGNUPS = 'proame-v3-signups';
  var KEY_STATUS = 'proame-v3-status';
  var KEY_SESSION = 'proame-v3-session';
  var STATUSES = ['Nova', 'Confirmada', 'Lista de espera', 'Recusada'];
  var STATUS_CLASS = { 'Nova': 'status-nova', 'Confirmada': 'status-confirmada', 'Lista de espera': 'status-espera', 'Recusada': 'status-recusada' };
  var STATUS_ICON = { 'Nova': '●', 'Confirmada': '✓', 'Lista de espera': '◷', 'Recusada': '✕' };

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
  function fmtStamp(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) { return ''; }
    return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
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
  function answerOf(signup, key) {
    var a = signup.answers.filter(function (x) { return x.key === key; })[0];
    return a ? a.value : '';
  }
  /* ---------- shared UI helpers (X20, X22, X23): reused by 5b and 5c ---------- */
  /* Toast (X22): #toast is the role=status live region, 5 s, never takes focus. */
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { t.hidden = true; }, 5000);
  }
  /* Copies text: Clipboard API first, textarea fallback (file:// and older browsers). */
  function copyText(text, done, fail) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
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
     Destructive: focus starts on the safe button. Escape cancels. Focus returns to the opener on close. */
  function confirmDialog(o) {
    return new Promise(function (resolve) {
      var opener = document.activeElement;
      var dlg = document.createElement('dialog');
      dlg.className = 'sheet';
      dlg.setAttribute('aria-labelledby', 'confirm-title');
      dlg.innerHTML = '<div class="sheet-body"><h2 id="confirm-title">' + esc(o.title) + '</h2><p>' + esc(o.body) + '</p></div>' +
        '<div class="sheet-actions">' +
        '<button type="button" class="btn btn-outline" data-confirm="cancel">' + esc(o.cancel) + '</button>' +
        '<button type="button" class="btn ' + (o.danger ? 'btn-danger' : 'btn-primary') + '" data-confirm="ok">' + esc(o.ok) + '</button>' +
        '</div>';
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
      dlg.querySelector(o.danger ? '[data-confirm="cancel"]' : '[data-confirm="ok"]').focus();
    });
  }
  /* Error summary (X20): heading "Confira os campos marcados", one anchor per invalid field.
     errors: [{ id: control id, message }]. Empty list hides it. Anchor clicks are handled in onDocClick. */
  function errorSummary(host, errors) {
    if (!errors.length) { host.hidden = true; host.innerHTML = ''; return; }
    host.classList.add('summary-error');
    host.innerHTML = '<strong>Confira os campos marcados</strong><ul>' + errors.map(function (e) {
      return '<li><a href="#' + esc(e.id) + '">' + esc(e.message) + '</a></li>';
    }).join('') + '</ul>';
    host.hidden = false;
    host.focus();
  }

  /* ---------- theme ---------- */
  function currentTheme() { return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem(KEY_THEME, t); } catch (e) { /* ignore */ }
    var b = $('.theme-toggle');
    if (b) { b.setAttribute('aria-pressed', String(t === 'dark')); }
  }

  /* ---------- chrome ---------- */
  /* public nav (X02): 6 items in order; routes are hash routes, the router lands in 5a2 */
  var NAV_PUBLIC = [
    ['home', 'Início', 'index.html#/'],
    ['quem-somos', 'Quem somos', 'index.html#/quem-somos'],
    ['servicos', 'O que realizamos', 'index.html#/servicos'],
    ['projetos', 'O que temos', 'index.html#/projetos'],
    ['colaborar', 'Como posso colaborar', 'index.html#/colaborar'],
    ['transparencia', 'Transparência', 'index.html#/transparencia']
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
    var dark = currentTheme() === 'dark';
    return '<header class="appbar"><div class="wrap appbar-inner">' +
      '<a class="brand" href="index.html"><img src="../assets/logo/logo-light@2x.png" alt="PROAME.org"></a>' +
      '<button type="button" class="burger" id="burger" aria-expanded="false" aria-controls="drawer">' + ICON_BURGER + '<span class="sr-only">Abrir menu</span></button>' +
      '<nav class="nav-inline" aria-label="Principal">' + navLinks() + '</nav>' +
      '<button type="button" class="theme-toggle" aria-pressed="' + dark + '">Modo escuro</button>' +
      '</div></header>';
  }
  /* adaptive drawer (X03): role=dialog, shown below 960 px through the burger; footer and admin rows last */
  function drawerHtml() {
    var rows = NAV_PUBLIC.map(function (l) {
      return '<li><a href="' + l[2] + '" data-nav="' + l[0] + '">' + l[1] + '</a></li>';
    }).join('');
    return '<div class="drawer-scrim" data-drawer-close hidden></div>' +
      '<div class="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="Menu" hidden>' +
      '<div class="drawer-head"><button type="button" class="drawer-close" data-drawer-close>Fechar</button></div>' +
      '<nav class="drawer-nav" aria-label="Principal"><ul>' + rows +
      '<li class="drawer-sep"><a href="#contato" data-contato>Contato</a></li>' +
      '<li><a href="index.html#/admin">Área do administrador</a></li>' +
      '</ul></nav></div>';
  }
  /* footer#contato (X07-X15, DESIGN 2.4 and 7.2). Mobile order: contact, navigation, prototype options. */
  function copyButton(value, label, name) {
    return ' <button type="button" class="copy-btn" data-copy="' + esc(value) + '" data-label="' + esc(label) + '" aria-label="' + esc(name) + '">Copiar</button>';
  }
  function optionRadios(name, items, checked) {
    return items.map(function (it) {
      return '<label class="opt-radio"><input type="radio" name="' + name + '" value="' + it[0] + '"' + (it[0] === checked ? ' checked' : '') + '><span>' + esc(it[1]) + '</span></label>';
    }).join('');
  }
  function footer() {
    var c = S.contact;
    var digits = c.whatsapp;
    var newTab = ' <span class="sr-only">(abre em nova aba)</span>';
    var mapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c.address);
    var nav = NAV_PUBLIC.map(function (l) { return '<li><a href="' + l[2] + '" data-nav="' + l[0] + '">' + l[1] + '</a></li>'; }).join('');
    return '<footer class="site-footer" id="contato" tabindex="-1" aria-labelledby="contato-titulo"><div class="wrap footer-grid">' +
      '<section class="footer-block" aria-labelledby="contato-titulo">' +
        '<img class="footer-logo" src="' + S.org.logoBase + '@2x.png" width="107" height="40" alt="PROAME">' +
        '<p class="caption">' + esc(S.org.fullName) + ', Gama (DF)</p>' +
        '<h2 id="contato-titulo">Contato</h2>' +
        '<ul class="contact-list">' +
          '<li><span class="contact-label">Endereço</span><span>' + esc(c.address) + '</span> <a href="' + mapUrl + '" target="_blank" rel="noopener">Ver no mapa' + newTab + '</a></li>' +
          '<li><span class="contact-label">Telefone</span><a href="tel:+' + esc(digits) + '">' + esc(c.phone) + '</a>' + copyButton(c.phone, 'Telefone', 'Copiar telefone') + '</li>' +
          '<li><span class="contact-label">WhatsApp</span><a href="https://wa.me/' + esc(digits) + '">' + esc(c.phone) + '</a>' + copyButton('+' + digits, 'WhatsApp', 'Copiar WhatsApp') + '</li>' +
          '<li><span class="contact-label">E-mail</span><a href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a>' + copyButton(c.email, 'E-mail', 'Copiar e-mail') + '</li>' +
          '<li><span class="contact-label">Instagram</span><a href="https://www.instagram.com/' + esc(c.instagram.replace(/^@/, '')) + '" target="_blank" rel="noopener">' + esc(c.instagram) + '</a>' + newTab + '</li>' +
          '<li><span class="contact-label">YouTube</span><a href="https://www.youtube.com/@' + esc(c.youtube) + '" target="_blank" rel="noopener">' + esc(c.youtube) + '</a>' + newTab + '</li>' +
        '</ul>' +
      '</section>' +
      '<nav class="footer-block" aria-labelledby="navegue-titulo"><h2 id="navegue-titulo">Navegue</h2><ul>' + nav +
        '<li><a href="index.html#/admin">Área do administrador</a></li></ul></nav>' +
      '<section class="footer-block footer-options" aria-labelledby="opcoes-titulo"><h2 id="opcoes-titulo">Opções do protótipo</h2>' +
        '<fieldset class="opt-group"><legend>Cor de destaque</legend>' +
          optionRadios('accent', [['a', 'Opção A (roxo)'], ['b', 'Opção B (azul-violeta)'], ['c', 'Opção C (âmbar)']], 'b') + '</fieldset>' +
        '<fieldset class="opt-group"><legend>Fonte dos títulos</legend>' +
          optionRadios('heading', [['a', 'Opção A (Fraunces)'], ['b', 'Opção B (Source Serif 4)']], 'b') + '</fieldset>' +
        '<label class="opt-check"><input type="checkbox" name="frame"><span>Ver em moldura de celular</span></label>' +
        '<ul><li><a href="../index.html">Protótipo v1</a></li><li><a href="../v2/index.html">Protótipo v2</a></li></ul>' +
      '</section>' +
      '</div>' +
      '<div class="wrap footer-meta caption"><span>© 2026 PROAME</span><span>Protótipo com dados fictícios</span>' +
        '<a href="index.html#/admin/novidades">Versão ' + esc(S.releases[0].version) + '. Ver novidades</a></div>' +
      '</footer>';
  }

  /* ---------- home (persuade) ---------- */
  function projectCard(p, first) {
    var open = p.signupOpen;
    return '<article class="card project-card">' +
      '<div class="meta"><span class="chip">' + esc(typeName(p)) + '</span>' + (first ? '<span class="badge-lime">Novo</span>' : '') + '</div>' +
      '<h3 class="card-title">' + esc(p.title) + '</h3>' +
      '<p class="caption">' + esc(fmtDate(p.startsAt)) + ' a ' + esc(fmtDate(p.endsAt)) + '</p>' +
      '<p class="caption">' + esc(p.location) + '</p>' +
      '<p>' + esc(p.description.split('\n')[0]) + '</p>' +
      '<div class="foot">' + (open
        ? '<a class="btn-text" href="index.html#/projeto/' + esc(p.id) + '">Ver projeto e inscrição</a>'
        : '<a class="btn-text" href="index.html#/projeto/' + esc(p.id) + '">Ver projeto</a>') + '</div>' +
      '</article>';
  }
  function renderHome(main) {
    var h = S.pages.home;
    var pubs = published();
    var services = S.services.filter(function (s) { return s.active; }).sort(function (a, b) { return a.sort - b.sort; });
    main.innerHTML =
      '<section class="wrap hero" aria-labelledby="hero-title">' +
        '<div>' +
          '<h1 id="hero-title">' + esc(h.heroTitle) + '</h1>' +
          '<p class="lead">' + esc(h.heroText) + '</p>' +
          '<div class="hero-cta">' +
            '<a class="btn btn-primary" href="index.html#/projeto/' + esc(pubs[0].id) + '">Inscreva-se</a>' +
            '<a class="btn btn-accent" href="index.html#/colaborar">Quero colaborar</a>' +
          '</div>' +
        '</div>' +
        '<section class="card" aria-labelledby="mission-title">' +
          '<h2 id="mission-title">Nossa missão</h2>' +
          '<p class="mt-3">' + esc(h.missionText) + '</p>' +
          '<p class="caption mt-4">' + esc(S.contact.address) + '</p>' +
        '</section>' +
      '</section>' +
      '<section class="wrap section" id="projetos" aria-labelledby="projects-title">' +
        '<div class="section-head"><h2 id="projects-title">Projetos</h2>' +
        '<p class="caption">' + pubs.length + ' projetos publicados</p></div>' +
        '<div class="grid-cards three">' + pubs.map(function (p, i) { return projectCard(p, i === 0); }).join('') + '</div>' +
      '</section>' +
      '<section class="wrap section" id="servicos" aria-labelledby="services-title">' +
        '<div class="section-head"><h2 id="services-title">O que realizamos</h2></div>' +
        '<div class="grid-cards four">' + services.map(function (s) {
          return '<article class="card service-card"><h3 class="card-title">' + esc(s.title) + '</h3><p>' + esc(s.description) + '</p></article>';
        }).join('') + '</div>' +
      '</section>' +
      '<section class="band" id="colaborar" aria-labelledby="collab-title"><div class="wrap">' +
        '<div class="section-head"><h2 id="collab-title">Como posso colaborar</h2>' +
        '<p class="caption">Escolha uma forma de ajudar. Entraremos em contato pelo telefone ou e-mail informado.</p></div>' +
        '<div class="grid-cards four">' + S.helpOffers.map(function (o) {
          return '<article class="card service-card"><h3 class="card-title">' + esc(o.title) + '</h3><p>' + esc(o.text) + '</p></article>';
        }).join('') + '</div>' +
      '</div></section>';
  }

  /* ---------- projeto + inscrição ---------- */
  function fieldHtml(f) {
    var id = 'f-' + f.key;
    var req = f.required ? ' <span class="req" aria-hidden="true">*</span>' : '';
    var helpId = f.help ? 'h-' + f.key : '';
    var describe = (helpId ? helpId + ' ' : '') + 'e-' + f.key;
    var help = f.help ? '<p class="help" id="' + helpId + '">' + esc(f.help) + '</p>' : '';
    var err = '<p class="error-msg" id="e-' + f.key + '" hidden></p>';
    var reqAttr = f.required ? ' aria-required="true"' : '';
    var ctl = '';
    if (f.type === 'checkbox') {
      return '<div class="field"><div class="check"><input type="checkbox" id="' + id + '" name="' + f.key + '" aria-describedby="' + describe + '">' +
        '<label for="' + id + '">' + esc(f.label) + '</label></div>' + help + err + '</div>';
    }
    if (f.type === 'datetime-range') {
      return '<fieldset class="field fieldset"><legend class="field-label">' + esc(f.label) + req + '</legend>' + help +
        '<div class="datetime-pair">' +
        '<div><label for="' + id + '_ini">Início</label><input class="input" type="datetime-local" id="' + id + '_ini" name="' + f.key + '_ini" aria-describedby="' + describe + '"' + reqAttr + '></div>' +
        '<div><label for="' + id + '_fim">Fim</label><input class="input" type="datetime-local" id="' + id + '_fim" name="' + f.key + '_fim" aria-describedby="' + describe + '"' + reqAttr + '></div>' +
        '</div>' + err + '</fieldset>';
    }
    if (f.type === 'select') {
      ctl = '<select class="input" id="' + id + '" name="' + f.key + '" aria-describedby="' + describe + '"' + reqAttr + '>' +
        '<option value="">Selecione</option>' +
        f.options.map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + '</option>'; }).join('') + '</select>';
    } else if (f.type === 'textarea') {
      ctl = '<textarea class="input" id="' + id + '" name="' + f.key + '" rows="4" aria-describedby="' + describe + '"' + reqAttr + '></textarea>';
    } else {
      var type = f.type === 'phone' ? 'tel' : f.type;
      var extra = '';
      if (f.key === 'nome') { extra = ' autocomplete="name"'; }
      if (f.key === 'telefone') { extra = ' autocomplete="tel" inputmode="tel"'; }
      if (f.key === 'cad_unico') { extra = ' inputmode="numeric"'; }
      if (f.type === 'email') { extra = ' autocomplete="email"'; }
      if (f.type === 'number') { extra = ' inputmode="numeric" min="0"'; }
      ctl = '<input class="input" id="' + id + '" name="' + f.key + '" type="' + type + '"' + extra + ' aria-describedby="' + describe + '"' + reqAttr + '>';
    }
    return '<div class="field"><label for="' + id + '">' + esc(f.label) + req + '</label>' + ctl + help + err + '</div>';
  }

  function readValue(f, form) {
    if (f.type === 'datetime-range') {
      return { ini: form.elements[f.key + '_ini'].value, fim: form.elements[f.key + '_fim'].value };
    }
    var el = form.elements[f.key];
    if (!el) { return ''; }
    if (f.type === 'checkbox') { return el.checked; }
    return String(el.value).trim();
  }

  function setError(key, msg, control) {
    var el = document.getElementById('e-' + key);
    if (msg) {
      el.textContent = msg;
      el.hidden = false;
      control.setAttribute('aria-invalid', 'true');
    } else {
      el.textContent = '';
      el.hidden = true;
      control.removeAttribute('aria-invalid');
    }
  }

  function validateField(f, form) {
    var v = readValue(f, form);
    var msg = '';
    if (f.type === 'checkbox') { return true; }
    if (f.type === 'datetime-range') {
      if (!v.ini || !v.fim) { msg = 'Informe início e fim do período.'; }
      else if (v.fim <= v.ini) { msg = 'A data final deve ser depois da inicial.'; }
      setError(f.key, msg, form.elements[f.key + '_ini']);
      return !msg;
    }
    var el = form.elements[f.key];
    var digits = String(v).replace(/\D/g, '');
    if (f.required && !v) { msg = 'Preencha este campo.'; }
    else if (v && f.key === 'telefone' && !/^\d{10,11}$/.test(digits)) { msg = 'Informe seu telefone com DDD.'; }
    else if (v && f.key === 'cad_unico' && !/^\d{9,11}$/.test(digits)) { msg = 'Informe só os números do Cadastro Único.'; }
    else if (v && f.type === 'email' && !el.checkValidity()) { msg = 'Informe um e-mail válido.'; }
    else if (v && f.type === 'number' && Number(v) <= 0) { msg = 'Informe um número maior que zero.'; }
    setError(f.key, msg, el);
    return !msg;
  }

  function answersFor(fields, form) {
    return fields.map(function (f) {
      var v = readValue(f, form);
      var val;
      if (f.type === 'datetime-range') { val = fmtDT(v.ini) + ' até ' + fmtDT(v.fim); }
      else if (f.type === 'checkbox') { val = v ? 'Sim' : 'Não'; }
      else { val = v; }
      return { key: f.key, label: f.label, value: val };
    });
  }

  function renderProjeto(main, id) {
    var p = projectById(id);
    if (!p) {
      main.innerHTML = '<div class="wrap section"><h1>Projeto não encontrado</h1><p class="mt-3"><a href="index.html#/projetos">Ver projetos</a></p></div>';
      return;
    }
    var facts = '<dl class="facts">' +
      '<div><dt>Período</dt><dd>' + esc(fmtDate(p.startsAt)) + ' a ' + esc(fmtDate(p.endsAt)) + '</dd></div>' +
      '<div><dt>Local</dt><dd>' + esc(p.location) + '</dd></div>' +
      '<div><dt>Vagas</dt><dd>' + esc(p.capacity) + '</dd></div></dl>';
    var photos = p.photos.length ? '<div class="photos">' + p.photos.map(function (ph) {
      return '<figure class="photo"><div class="ph-block" role="img" aria-label="' + esc(ph.caption) + '">' + esc(ph.caption) + '</div>' +
        '<figcaption>' + esc(ph.caption) + '</figcaption></figure>';
    }).join('') + '</div>' : '';
    var openNote = p.signupOpen
      ? '<div class="info-msg" role="note"><span aria-hidden="true">i</span><p><strong>Inscrições abertas.</strong> Vagas: ' + esc(p.capacity) + '. Preencha o formulário ao lado.</p></div>'
      : '<div class="info-msg" role="note"><span aria-hidden="true">i</span><p><strong>Inscrições fechadas.</strong> Acompanhe os próximos projetos na página inicial.</p></div>';
    var form = !p.signupOpen ? '' :
      '<form class="form-card" id="signup" novalidate aria-labelledby="signup-title">' +
        '<h2 id="signup-title">Inscrição</h2>' +
        '<p class="caption mb-4">Campos com * são obrigatórios.</p>' +
        '<div class="summary-error" id="form-summary" tabindex="-1" role="alert" hidden></div>' +
        p.fields.map(fieldHtml).join('') +
        '<div class="consent">' +
          '<div class="check"><input type="checkbox" id="f-consent" name="consent" aria-describedby="e-consent"><label for="f-consent">' + esc(S.consentText) + '</label></div>' +
          '<p class="error-msg" id="e-consent" hidden></p>' +
          '<p class="caption mt-2">Usamos seus dados só para organizar a inscrição. Você pode pedir a remoção a qualquer momento.</p>' +
        '</div>' +
        '<button type="submit" class="btn btn-primary btn-block mt-5">Inscreva-se</button>' +
      '</form>';
    main.innerHTML =
      '<div class="wrap">' +
        '<div class="pt-4"><a class="btn-text" href="index.html#/projetos">Voltar aos projetos</a></div>' +
        '<div class="project-layout">' +
          '<article>' +
            '<span class="chip">' + esc(typeName(p)) + '</span>' +
            '<h1 class="mt-3">' + esc(p.title) + '</h1>' +
            facts +
            '<p class="prose">' + esc(p.description) + '</p>' +
            photos +
          '</article>' +
          '<div class="sticky">' + openNote + '<div class="mt-4">' + form + '</div></div>' +
        '</div>' +
      '</div>';
    if (p.signupOpen) { bindSignup(p, $('#signup')); }
  }

  /* Turns the inline errors of the signup form into errorSummary entries; each links to its first control. */
  function signupErrors(fields) {
    var list = [];
    fields.forEach(function (f) {
      var el = document.getElementById('e-' + f.key);
      if (!el || el.hidden) { return; }
      list.push({ id: (f.type === 'datetime-range' ? 'f-' + f.key + '_ini' : 'f-' + f.key), message: f.label + ': ' + el.textContent });
    });
    var cErr = document.getElementById('e-consent');
    if (!cErr.hidden) { list.push({ id: 'f-consent', message: cErr.textContent }); }
    return list;
  }

  function bindSignup(p, form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var ok = true;
      p.fields.forEach(function (f) { if (!validateField(f, form)) { ok = false; } });
      var consent = form.elements.consent;
      var cErr = document.getElementById('e-consent');
      if (!consent.checked) {
        cErr.textContent = 'Marque o termo para enviar sua inscrição.';
        cErr.hidden = false;
        consent.setAttribute('aria-invalid', 'true');
        ok = false;
      } else {
        cErr.hidden = true;
        cErr.textContent = '';
        consent.removeAttribute('aria-invalid');
      }
      var summary = document.getElementById('form-summary');
      if (!ok) {
        errorSummary(summary, signupErrors(p.fields));
        return;
      }
      errorSummary(summary, []);
      var list = readJSON(KEY_SIGNUPS, []);
      list.push({
        id: 'l-' + Date.now(), projectId: p.id, status: 'Nova', createdAt: new Date().toISOString(),
        consent: true, consentText: S.consentText, answers: answersFor(p.fields, form)
      });
      writeJSON(KEY_SIGNUPS, list);
      var area = form.parentNode;
      area.innerHTML = '<div class="form-done card" tabindex="-1" id="done"><h2>Inscrição enviada</h2>' +
        '<p role="status">Entraremos em contato pelo telefone informado.</p>' +
        '<p><a href="index.html#/projetos">Ver outros projetos</a></p></div>';
      document.getElementById('done').focus();
    });
  }

  /* ---------- admin > inscrições (operate, dense) ---------- */
  var admin = { status: 'Todas', project: '', q: '', rows: [], openId: null };

  function allSignups() {
    var overrides = readJSON(KEY_STATUS, {});
    return S.signups.concat(readJSON(KEY_SIGNUPS, [])).map(function (s) {
      var copy = Object.assign({}, s);
      copy.status = overrides[s.id] || s.status;
      return copy;
    });
  }
  function maskCad(v) { var d = String(v || ''); return d ? '***.***.' + d.slice(-3) : ''; }
  function statusChip(st) {
    return '<span class="status-chip ' + STATUS_CLASS[st] + '"><span aria-hidden="true">' + STATUS_ICON[st] + '</span>' + esc(st) + '</span>';
  }
  function filteredRows() {
    var q = admin.q.trim().toLowerCase();
    return allSignups().filter(function (s) {
      if (admin.status !== 'Todas' && s.status !== admin.status) { return false; }
      if (admin.project && s.projectId !== admin.project) { return false; }
      if (q && answerOf(s, 'nome').toLowerCase().indexOf(q) < 0) { return false; }
      return true;
    }).sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
  }
  function renderTable() {
    var rows = filteredRows();
    admin.rows = rows;
    var body = document.getElementById('rows');
    var count = document.getElementById('count');
    var all = allSignups().length;
    count.textContent = rows.length + (rows.length === 1 ? ' inscrição' : ' inscrições') + (rows.length !== all ? ' de ' + all : '');
    if (!all) {
      body.innerHTML = '';
      document.getElementById('empty').textContent = 'Nenhuma inscrição ainda. Quando alguém se inscrever, a inscrição aparece aqui.';
      document.getElementById('empty').hidden = false;
      document.getElementById('table-wrap').hidden = true;
      return;
    }
    document.getElementById('table-wrap').hidden = false;
    document.getElementById('empty').hidden = rows.length > 0;
    if (!rows.length) { document.getElementById('empty').textContent = 'Nenhuma inscrição com esses filtros.'; }
    body.innerHTML = rows.map(function (s) {
      var p = projectById(s.projectId);
      var nome = answerOf(s, 'nome');
      return '<tr data-id="' + esc(s.id) + '">' +
        '<td class="name">' + esc(nome) + '</td>' +
        '<td class="projeto sub">' + esc(p ? p.title : '—') + '</td>' +
        '<td class="opt num">' + esc(answerOf(s, 'telefone')) + '</td>' +
        '<td class="opt num">' + esc(maskCad(answerOf(s, 'cad_unico'))) + '</td>' +
        '<td class="status">' + statusChip(s.status) + '</td>' +
        '<td class="opt num">' + esc(fmtStamp(s.createdAt)) + '</td>' +
        '<td class="act"><button type="button" class="row-btn" data-open="' + esc(s.id) + '" aria-label="Ver inscrição de ' + esc(nome) + '">Ver</button></td>' +
        '</tr>';
    }).join('');
  }
  function openDetail(id) {
    var s = allSignups().filter(function (x) { return x.id === id; })[0];
    if (!s) { return; }
    admin.openId = id;
    var p = projectById(s.projectId);
    var dlg = document.getElementById('detail');
    var kv = s.answers.map(function (a) {
      return '<div><dt>' + esc(a.label) + '</dt><dd>' + esc(a.key === 'cad_unico' ? maskCad(a.value) : a.value) + '</dd></div>';
    }).join('');
    dlg.innerHTML =
      '<form method="dialog" class="sheet-form" id="detail-form">' +
        '<div class="sheet-body">' +
          '<h2>' + esc(answerOf(s, 'nome')) + '</h2>' +
          '<p class="caption">' + esc(p ? p.title : '') + ' · recebida em ' + esc(fmtStamp(s.createdAt)) + '</p>' +
          '<dl class="kv">' + kv + '</dl>' +
          '<div class="field"><label for="d-status">Status</label>' +
            '<select class="input" id="d-status">' + STATUSES.map(function (st) {
              return '<option' + (st === s.status ? ' selected' : '') + '>' + esc(st) + '</option>';
            }).join('') + '</select></div>' +
        '</div>' +
        '<div class="sheet-actions">' +
          '<button type="button" class="btn btn-outline" data-close>Fechar</button>' +
          '<button type="button" class="btn btn-primary" data-save>Salvar status</button>' +
        '</div>' +
      '</form>';
    dlg.showModal();
    $('#d-status', dlg).focus();
  }
  function saveStatus() {
    var st = document.getElementById('d-status').value;
    var ov = readJSON(KEY_STATUS, {});
    ov[admin.openId] = st;
    writeJSON(KEY_STATUS, ov);
    document.getElementById('detail').close();
    renderTable();
    toast('Status atualizado para ' + st + '.');
  }
  function exportCsv() {
    var head = ['Projeto', 'Nome', 'Telefone', 'Cad. Único', 'Status', 'Recebida em'];
    var lines = [head].concat(admin.rows.map(function (s) {
      var p = projectById(s.projectId);
      return [p ? p.title : '', answerOf(s, 'nome'), answerOf(s, 'telefone'), answerOf(s, 'cad_unico'), s.status, fmtStamp(s.createdAt)];
    })).map(function (r) {
      return r.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(';');
    });
    var blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'inscricoes-proame.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast('CSV exportado com ' + admin.rows.length + ' inscrições.');
  }
  function renderAdmin(main) {
    var projOpts = S.projects.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.title) + '</option>'; }).join('');
    var chips = ['Todas'].concat(STATUSES).map(function (st) {
      return '<button type="button" class="filter" data-status="' + esc(st) + '" aria-pressed="' + (st === admin.status) + '">' + esc(st) + '</button>';
    }).join('');
    main.innerHTML =
      '<div class="wrap">' +
        '<div class="admin-head">' +
          '<p class="caption">Área admin</p>' +
          '<h1>Inscrições</h1>' +
        '</div>' +
        '<div class="toolbar" role="search">' +
          '<div class="search"><label for="q">Buscar por nome</label><input class="input" id="q" type="search" autocomplete="off" value="' + esc(admin.q) + '"></div>' +
          '<div class="select"><label for="proj">Projeto</label><select class="input" id="proj"><option value="">Todos os projetos</option>' + projOpts + '</select></div>' +
          '<button type="button" class="btn btn-outline" id="export">Exportar CSV</button>' +
        '</div>' +
        '<div class="filters" role="group" aria-label="Filtrar por status">' + chips + '</div>' +
        '<p class="count-line" id="count" aria-live="polite"></p>' +
        '<p class="empty card" id="empty" hidden></p>' +
        '<div class="table-wrap" id="table-wrap">' +
          '<table class="dense"><caption class="sr-only">Inscrições recebidas</caption>' +
          '<thead><tr><th scope="col">Nome</th><th scope="col">Projeto</th><th scope="col">Telefone</th><th scope="col">Cad. Único</th><th scope="col">Status</th><th scope="col">Recebida em</th><th scope="col"><span class="sr-only">Ações</span></th></tr></thead>' +
          '<tbody id="rows"></tbody></table>' +
        '</div>' +
        '<dialog class="sheet" id="detail" aria-label="Detalhes da inscrição"></dialog>' +
      '</div>';

    document.getElementById('proj').value = admin.project;
    /* bound to the rendered root, which is replaced on every visit (main itself persists across routes) */
    var root = main.firstElementChild;
    root.addEventListener('click', function (ev) {
      var t = ev.target;
      var f = t.closest('[data-status]');
      if (f) {
        admin.status = f.getAttribute('data-status');
        root.querySelectorAll('[data-status]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === f)); });
        renderTable();
        return;
      }
      if (t.closest('#export')) { exportCsv(); return; }
      var open = t.closest('[data-open]');
      if (open) { openDetail(open.getAttribute('data-open')); return; }
      if (t.closest('[data-save]')) { saveStatus(); return; }
      if (t.closest('[data-close]')) { document.getElementById('detail').close(); }
    });
    document.getElementById('q').addEventListener('input', function (ev) { admin.q = ev.target.value; renderTable(); });
    document.getElementById('proj').addEventListener('change', function (ev) { admin.project = ev.target.value; renderTable(); });
    renderTable();
  }

  /* ---------- drawer (X03) ---------- */
  function focusables(root) {
    return Array.prototype.slice.call(root.querySelectorAll('a[href], button:not([disabled])'));
  }
  function setPageInert(on) {
    // While the modal drawer is open, everything outside it is inert (no focus, no clicks).
    Array.prototype.forEach.call(document.body.children, function (el) {
      if (el.id === 'drawer-root') { return; }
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
        function () { toast(label + ' copiado.'); },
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
  /* Admin gate (DESIGN F4): no session -> S09 with the message. The session is written by S09 in 5c1. */
  var GATE = null;
  function sessionActive() {
    try { return !!sessionStorage.getItem(KEY_SESSION); } catch (e) { return false; }
  }
  function adminGuard(route) {
    if (route.name === 'admin-login' || !route.admin || sessionActive()) { return null; }
    GATE = { message: 'Entre para acessar a área do administrador.', returnTo: route.name };
    return 'admin/login';
  }
  /* S08 page not found (DESIGN 7.1 copy). */
  function renderNotFound(main) {
    setCurrent('');
    main.innerHTML = '<div class="wrap section"><h1>Página não encontrada</h1>' +
      '<p class="mt-3">O endereço não existe ou foi trocado. Volte ao início ou veja os projetos.</p>' +
      '<p class="mt-4"><a class="btn btn-primary" href="index.html#/">Ir para o início</a> ' +
      '<a class="btn btn-outline" href="index.html#/projetos">Ver projetos</a></p></div>';
  }
  /* Routes whose screens arrive in 5b and 5c. The admin login shows the gate message until S09 replaces it. */
  function renderStub(main, name) {
    var msg = name === 'admin-login' && GATE ? GATE.message : 'Esta tela ainda não está montada neste protótipo.';
    main.innerHTML = '<div class="wrap section"><h1>Em construção</h1><p class="mt-3">' + esc(msg) + '</p>' +
      '<p class="mt-4"><a class="btn btn-outline" href="index.html#/">Ir para o início</a></p></div>';
  }
  var PAGES = {
    'home': function (main) { renderHome(main); },
    'projeto': function (main, params) { renderProjeto(main, params.id); },
    'admin-inscricoes': function (main) { renderAdmin(main); }
  };
  function renderRoute(main, name, params) {
    setCurrent(name);
    if (PAGES[name]) { PAGES[name](main, params); } else { renderStub(main, name); }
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
    document.addEventListener('keydown', onDrawerKey);
    window.addEventListener('hashchange', function () { closeDrawer(false); });
    // leaving the burger range (960 px and up) closes an open drawer
    window.matchMedia('(min-width: 960px)').addEventListener('change', function (ev) { if (ev.matches) { closeDrawer(false); } });
    var toggle = $('.theme-toggle');
    toggle.addEventListener('click', function () { setTheme(currentTheme() === 'dark' ? 'light' : 'dark'); });
    setTheme(currentTheme());
    // shared helpers for 5b and 5c screens and for QA
    window.ProameUI = { toast: toast, confirmDialog: confirmDialog, errorSummary: errorSummary };
    ProameRouter.start({
      main: function () { return document.getElementById('conteudo'); },
      render: renderRoute,
      notFound: renderNotFound,
      guard: adminGuard
    });
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
