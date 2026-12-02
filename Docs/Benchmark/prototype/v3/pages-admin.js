/* PROAME v3 prototype - admin screens 5c1: S09 login, S10 Painel, S11 Páginas e contato, S19 Auditoria,
   S20 Ajuda, S21 Novidades (DESIGN 4.1, F4, F11; copy 7.5-7.6). Registers into window.ProamePages.
   Plain script, no build step. Uses window.ProameUI (app.js), window.ProameForms (forms.js), window.ProameAdmin (admin-shell.js). */
(function () {
  'use strict';

  var S = window.PROAME_V3_SEED;
  function U() { return window.ProameUI; }
  function A() { return window.ProameAdmin; }
  function esc(v) { return U().esc(v); }
  var GENERIC_LOGIN_ERROR = 'E-mail ou senha incorretos. Confira os dados e tente de novo.';
  /* Prototype demo accounts: e-mail -> seed administrator id (data.js). Any non-empty password is accepted. */
  var DEMO_EMAILS = { 'ana@exemplo.org': 'adm-1', 'pedro@exemplo.org': 'adm-2' };

  function pageHead(title, intro) {
    return '<div class="admin-head"><h1>' + esc(title) + '</h1>' +
      (intro ? '<p class="caption">' + esc(intro) + '</p>' : '') + '</div>';
  }
  function showError(id, message) {
    var el = document.getElementById(id);
    el.textContent = message;
    el.hidden = false;
    el.focus();
  }
  function inputValue(id) { return String(document.getElementById(id).value); }
  function digits(v) { return String(v || '').replace(/\D/g, ''); }
  function stamp(iso) {
    var d = new Date(iso);
    return isNaN(d.getTime()) ? '' : d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }
  function answerOf(signup, key) {
    var a = signup.answers.filter(function (x) { return x.key === key; })[0];
    return a ? a.value : '';
  }
  function newestFirst(list) {
    return list.slice().sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
  }
  /* Admin lists load through window.ProameListState.loadList (pages-admin-projects.js): skeleton, then data, empty or error. */
  function L() { return window.ProameListState; }

  /* ---------- S09 Entrar (two steps, F4) ---------- */
  var login = { step: 1, recovery: false, message: '', returnTo: '', account: null, email: '' };

  function renderLogin(main) {
    var gate = A().takeGate();
    login = { step: 1, recovery: false, message: gate ? gate.message : '', returnTo: gate ? gate.returnTo : '', account: null, email: '' };
    drawLogin(main);
  }
  function drawLogin(main) {
    var inner = login.step === 1 ? stepOneHtml() : stepTwoHtml();
    main.innerHTML = '<section class="login-page" aria-labelledby="login-title"><div class="login-card card">' + inner + '</div></section>';
    bindLogin(main);
  }
  function stepOneHtml() {
    return '<h1 id="login-title">Entrar na área do administrador</h1>' +
      (login.message ? '<p class="alert-info mt-4" role="status"><span class="alert-icon" aria-hidden="true">i</span>' + esc(login.message) + '</p>' : '') +
      '<form id="login-form" class="mt-4" novalidate>' +
        '<div class="field"><label for="l-email">E-mail</label>' +
          '<input class="input" id="l-email" name="email" type="email" autocomplete="username" value="' + esc(login.email) + '" required></div>' +
        '<div class="field"><label for="l-senha">Senha</label>' +
          '<input class="input" id="l-senha" name="senha" type="password" autocomplete="current-password" required></div>' +
        '<p class="error-msg" id="l-error" tabindex="-1" role="alert" hidden></p>' +
        '<p class="caption mt-3">Dados de exemplo: Root ana@exemplo.org, Admin pedro@exemplo.org; qualquer código é aceito.</p>' +
        '<div class="mt-4"><button type="submit" class="btn btn-primary btn-block">Continuar</button></div>' +
      '</form>';
  }
  function stepTwoHtml() {
    var rec = login.recovery;
    return '<h1 id="login-title">Verificação em duas etapas</h1>' +
      '<p class="mt-3">' + (rec ? 'Perdeu o acesso ao aplicativo? Use um código de recuperação.' : 'Digite o código de 6 dígitos do aplicativo autenticador.') + '</p>' +
      '<form id="code-form" class="mt-4" novalidate>' +
        '<div class="field"><label for="l-code">' + (rec ? 'Código de recuperação' : 'Código de verificação (6 dígitos)') + '</label>' +
          '<input class="input" id="l-code" name="codigo" type="text" autocomplete="one-time-code" inputmode="' + (rec ? 'text' : 'numeric') + '">' +
          '<p class="error-msg" id="l-code-error" tabindex="-1" role="alert" hidden></p></div>' +
        '<p class="alert-warn mt-2" role="note"><span class="alert-icon" aria-hidden="true">!</span>Protótipo: qualquer código é aceito. Só o formato é conferido.</p>' +
        '<div class="login-actions mt-4"><button type="submit" class="btn btn-primary">Entrar</button>' +
          '<button type="button" class="btn btn-outline" data-login-back>Voltar</button></div>' +
        '<p class="mt-3"><button type="button" class="btn btn-text" data-login-recovery>' +
          (rec ? 'Usar código do aplicativo' : 'Usar código de recuperação') + '</button></p>' +
      '</form>';
  }
  function bindLogin(main) {
    var first = main.querySelector('#login-form, #code-form');
    if (login.step === 1) {
      first.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var email = inputValue('l-email').trim().toLowerCase();
        var senha = inputValue('l-senha');
        login.email = email;
        if (!email || !senha) { showError('l-error', 'Informe o e-mail e a senha.'); return; }
        var id = DEMO_EMAILS[email];
        var account = id ? S.admins.filter(function (a) { return a.id === id && a.active; })[0] : null;
        if (!account) { showError('l-error', GENERIC_LOGIN_ERROR); return; }
        login.account = account;
        login.step = 2;
        login.recovery = false;
        drawLogin(main);
        document.getElementById('l-code').focus();
      });
      document.getElementById('l-email').focus();
      return;
    }
    first.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var code = inputValue('l-code').trim();
      if (!code) { showError('l-code-error', 'Digite o código de 6 números.'); return; }
      if (!login.recovery && !/^\d{6}$/.test(code)) { showError('l-code-error', 'O código tem 6 números. Confira o aplicativo e digite de novo.'); return; }
      A().signIn(login.account);
      A().audit(login.recovery ? 'Login com código de recuperação' : 'Login com verificação em duas etapas');
      location.hash = login.returnTo || '#/admin';
    });
    main.querySelector('[data-login-back]').addEventListener('click', function () {
      login.step = 1;
      drawLogin(main);
    });
    main.querySelector('[data-login-recovery]').addEventListener('click', function () {
      login.recovery = !login.recovery;
      drawLogin(main);
      document.getElementById('l-code').focus();
    });
    document.getElementById('l-code').focus();
  }

  /* ---------- S10 Painel (DESIGN 7.6) ---------- */
  function ans(s, key) { return answerOf(s, key); }
  function renderPainel(main) {
    main.innerHTML = '<div class="wrap admin-page">' + pageHead('Painel') +
      '<div id="painel-tiles"></div>' +
      '<div class="two-col">' +
        '<section class="card" aria-labelledby="rec-signups-title"><h2 id="rec-signups-title">Inscrições recentes</h2><div id="rec-signups"></div></section>' +
        '<section class="card" aria-labelledby="rec-offers-title"><h2 id="rec-offers-title">Ofertas recentes</h2><div id="rec-offers"></div></section>' +
      '</div>' +
      '<section class="card mt-5" aria-labelledby="restore-title"><h2 id="restore-title">Dados de exemplo</h2>' +
        '<p class="mt-2">Restaura o conteúdo de exemplo neste navegador.</p>' +
        '<div class="mt-4"><button type="button" class="btn btn-outline" id="restore">Restaurar dados de exemplo</button></div></section>' +
      '</div>';
    L().loadList('painel-tiles', function () {
      var signups = A().signupsAll();
      var offers = A().offersAll();
      return [
        [signups.filter(function (s) { return s.status === 'Nova'; }).length, 'Novas inscrições', 'index.html#/admin/inscricoes'],
        [offers.filter(function (o) { return o.status === 'Nova'; }).length, 'Novas ofertas', 'index.html#/admin/ofertas'],
        [S.editais.filter(function (e) { return e.status === 'published'; }).length, 'Editais publicados', 'index.html#/admin/editais'],
        [U().published().length, 'Projetos publicados', 'index.html#/admin/projetos']
      ];
    }, function (tiles) {
      return '<ul class="tiles">' + tiles.map(function (t) {
        return '<li><a class="tile card" href="' + t[2] + '"><strong class="tile-num">' + t[0] + '</strong><span>' + esc(t[1]) + '</span></a></li>';
      }).join('') + '</ul>';
    });
    L().loadList('rec-signups', function () {
      return newestFirst(A().signupsAll()).slice(0, 5);
    }, function (rows) {
      if (!rows.length) { return emptyNote('Nada por aqui ainda. Quando alguém se inscrever, aparece neste quadro.'); }
      return '<ul class="ruled recent">' + rows.map(function (s) {
        var p = U().projectById(s.projectId);
        return '<li><strong>' + esc(ans(s, 'nome') || 'Sem nome') + '</strong> · ' + esc(p ? p.title : '') +
          '<p class="caption">' + esc(stamp(s.createdAt)) + ' · ' + esc(s.status) + '</p></li>';
      }).join('') + '</ul>';
    });
    L().loadList('rec-offers', function () {
      return newestFirst(A().offersAll()).slice(0, 5);
    }, function (rows) {
      if (!rows.length) { return emptyNote('Nada por aqui ainda. Quando alguém se inscrever, aparece neste quadro.'); }
      return '<ul class="ruled recent">' + rows.map(function (o) {
        return '<li><strong>' + esc(o.name) + '</strong> · ' + esc(o.contribution) +
          '<p class="caption">' + esc(stamp(o.createdAt)) + ' · ' + esc(o.status) + '</p></li>';
      }).join('') + '</ul>';
    });
    main.querySelector('#restore').addEventListener('click', function () {
      U().confirmDialog({
        title: 'Restaurar dados de exemplo?',
        body: 'Isso apaga o que você mudou neste navegador e volta aos dados de exemplo.',
        ok: 'Restaurar dados', cancel: 'Manter meus dados', danger: true
      }).then(function (accepted) {
        if (!accepted) { return; }
        A().restoreSample();
        U().toast('Dados de exemplo restaurados.');
        renderPainel(main);
        // focus returns to the restore button after the dialog; re-render replaced it, so focus the new one
        main.querySelector('#restore').focus();
      });
    });
  }
  function emptyNote(text) { return '<p class="empty-note">' + esc(text) + '</p>'; }

  /* ---------- S11 Páginas e contato (DESIGN 7.6, 2.4; X08-X11 copy) ---------- */
  function fieldHtml(key, label, value, o) {
    var id = 'f-' + key;
    var err = 'e-' + key;
    var req = o.req ? ' <span class="req" aria-hidden="true">*</span>' : '';
    var attrs = ' aria-describedby="' + err + '"' + (o.req ? ' required' : '');
    var control = o.area
      ? '<textarea class="input" id="' + id + '" name="' + key + '" rows="' + (o.rows || 3) + '"' + attrs + '>' + esc(value) + '</textarea>'
      : '<input class="input" id="' + id + '" name="' + key + '" type="' + (o.type || 'text') + '" autocomplete="off" value="' + esc(value) + '"' + attrs + '>';
    var test = o.test
      ? '<button type="button" class="btn btn-outline" data-test="' + o.test + '" aria-label="Testar link: ' + esc(label) + ' (abre em nova aba)">Testar link</button>'
      : '';
    return '<div class="field"><label for="' + id + '">' + esc(label) + req + '</label>' +
      (test ? '<div class="input-row">' + control + test + '</div>' : control) +
      '<p class="error-msg" id="' + err + '" hidden></p>' + (o.help ? '<p class="help">' + esc(o.help) + '</p>' : '') + '</div>';
  }
  function fieldsetHtml(legend, inner) {
    return '<fieldset class="fieldset"><legend class="fieldset-title">' + esc(legend) + '</legend>' + inner + '</fieldset>';
  }
  function renderPaginas(main) {
    var v = A().pagesValues();
    var contactRows = [
      ['address', 'Endereço', v.contact.address, { req: true, test: 'address' }],
      ['phone', 'Telefone', v.contact.phone, { req: true, test: 'phone' }],
      ['whatsapp', 'WhatsApp', v.contact.whatsapp, { req: true, test: 'whatsapp', help: 'Somente números, com DDI e DDD. Exemplo: 5561999999999.' }],
      ['email', 'E-mail', v.contact.email, { req: true, type: 'email', test: 'email' }],
      ['instagram', 'Instagram', v.contact.instagram, { test: 'instagram', help: 'Usuário, com @.' }],
      ['youtube', 'YouTube', v.contact.youtube, { test: 'youtube', help: 'Nome do canal, sem o @.' }]
    ];
    var pageRows = [
      ['heroTitle', 'Título principal', v.home.heroTitle, { req: true }],
      ['heroText', 'Texto de apresentação', v.home.heroText, { area: true, rows: 3 }],
      ['missionText', 'Missão', v.home.missionText, { area: true, rows: 3 }]
    ];
    main.innerHTML = '<div class="wrap admin-page">' +
      pageHead('Páginas e contato', 'Textos do site e dados de contato. Use “Testar” para conferir cada link antes de salvar.') +
      '<div id="pages-summary" tabindex="-1" hidden></div>' +
      '<form id="pages-form" class="form-card mt-4" novalidate>' +
        fieldsetHtml('Página inicial', pageRows.map(function (r) { return fieldHtml(r[0], r[1], r[2], r[3]); }).join('')) +
        fieldsetHtml('Quem somos', fieldHtml('quemSomos', 'Texto', v.quemSomos.body, { area: true, rows: 6 })) +
        fieldsetHtml('Serviços', fieldHtml('servicos', 'Texto', v.servicos.intro, { area: true, rows: 3 })) +
        fieldsetHtml('Contato', contactRows.map(function (r) { return fieldHtml(r[0], r[1], r[2], r[3]); }).join('')) +
        '<div class="form-actions mt-4"><button type="submit" class="btn btn-primary">Salvar páginas</button></div>' +
      '</form></div>';
    bindPaginas(main);
  }
  function valueOf(id) { return document.getElementById(id) ? document.getElementById(id).value.trim() : ''; }
  function testUrl(key) {
    var whatsapp = digits(valueOf('f-whatsapp'));
    switch (key) {
      case 'address': return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(valueOf('f-address'));
      case 'phone': return 'tel:+' + whatsapp;
      case 'whatsapp': return 'https://wa.me/' + whatsapp;
      case 'email': return 'mailto:' + valueOf('f-email');
      case 'instagram': return 'https://www.instagram.com/' + valueOf('f-instagram').replace(/^@/, '');
      case 'youtube': return 'https://www.youtube.com/@' + valueOf('f-youtube').replace(/^@/, '');
      default: return '';
    }
  }
  /* Validation rules (pt-BR copy); each rule returns an error message or '' */
  var RULES = [
    ['heroTitle', 'f-heroTitle', 'Informe o título principal.', function (v) { return v ? '' : 'Informe o título principal.'; }],
    ['address', 'f-address', 'Informe o endereço.', function (v) { return v ? '' : 'Informe o endereço.'; }],
    ['phone', 'f-phone', 'Informe o telefone.', function (v) { return v ? '' : 'Informe o telefone.'; }],
    ['whatsapp', 'f-whatsapp', 'Use só números, com DDI e DDD (exemplo: 5561999999999).', function (v) { return /^\d{12,13}$/.test(v) ? '' : 'Use só números, com DDI e DDD (exemplo: 5561999999999).'; }],
    ['email', 'f-email', 'Informe um e-mail válido, como nome@exemplo.com.', function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Informe um e-mail válido, como nome@exemplo.com.'; }],
    ['instagram', 'f-instagram', 'Use o usuário, com letras, números, ponto ou sublinhado.', function (v) { return /^@?[\w.]{1,30}$/.test(v) || v === '' ? '' : 'Use o usuário, com letras, números, ponto ou sublinhado.'; }],
    ['youtube', 'f-youtube', 'Use só o nome do canal, sem espaços.', function (v) { return /^@?[\w-]{1,50}$/.test(v) || v === '' ? '' : 'Use só o nome do canal, sem espaços.'; }]
  ];
  function bindPaginas(main) {
    var form = main.querySelector('#pages-form');
    form.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-test]');
      if (!b) { return; }
      window.open(testUrl(b.getAttribute('data-test')), '_blank', 'noopener');
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var errors = [];
      RULES.forEach(function (r) {
        var input = document.getElementById(r[1]);
        var value = input.value.trim();
        var message = r[3](value);
        var errEl = document.getElementById('e-' + r[0]);
        input.setAttribute('aria-invalid', String(!!message));
        errEl.textContent = message;
        errEl.hidden = !message;
        if (message) { errors.push({ id: r[1], message: message }); }
      });
      U().errorSummary(document.getElementById('pages-summary'), errors, 'Não foi possível salvar. Confira os campos marcados e tente de novo.');
      if (errors.length) { return; }
      var v = function (k) { return valueOf('f-' + k); };
      A().savePages({
        home: { heroTitle: v('heroTitle'), heroText: v('heroText'), missionText: v('missionText') },
        quemSomos: { body: v('quemSomos') },
        servicos: { intro: v('servicos') },
        contact: {
          address: v('address'), phone: v('phone'), whatsapp: digits(v('whatsapp')), email: v('email'),
          instagram: v('instagram'), youtube: v('youtube').replace(/^@/, '')
        }
      });
      U().toast('Páginas salvas.');
    });
  }

  /* ---------- S19 Auditoria (read-only, F11) ---------- */
  function renderAuditoria(main) {
    main.innerHTML = '<div class="wrap admin-page">' +
      pageHead('Auditoria', 'Registro das ações sensíveis. Os eventos não podem ser editados.') +
      '<div class="table-wrap mt-4" id="audit-list"></div></div>';
    L().loadList('audit-list', function () {
      return A().auditEntries();
    }, function (rows) {
      if (!rows.length) { return '<p class="empty">Nenhuma ação registrada ainda.</p>'; }
      return '<table class="dense"><caption class="sr-only">Ações registradas</caption>' +
        '<thead><tr><th scope="col">Quando</th><th scope="col">Quem</th><th scope="col">O que</th></tr></thead><tbody>' +
        rows.map(function (r) {
          return '<tr><td class="num">' + esc(stamp(r.at)) + '</td><td>' + esc(r.actor) + '</td><td>' + esc(r.event) + '</td></tr>';
        }).join('') + '</tbody></table>';
    });
  }

  /* ---------- S20 Ajuda (FAQ, native disclosure) ---------- */
  function renderAjuda(main) {
    main.innerHTML = '<div class="wrap admin-page">' +
      pageHead('Ajuda', 'Perguntas frequentes. Cada resposta abre ao clicar na pergunta.') +
      '<div class="faq mt-4">' + S.helpTopics.map(function (t) {
        return '<details class="faq-item"><summary>' + esc(t.q) + '</summary><p>' + esc(t.a) + '</p></details>';
      }).join('') + '</div></div>';
  }

  /* ---------- S21 Novidades (releases) ---------- */
  function renderNovidades(main) {
    main.innerHTML = '<div class="wrap admin-page">' +
      pageHead('Novidades', 'O que mudou em cada versão do aplicativo.') +
      '<div id="releases-list"></div></div>';
    L().loadList('releases-list', function () {
      return S.releases;
    }, function (releases) {
      return releases.map(function (r) {
        return '<section class="card release mt-4"><h2>Versão ' + esc(r.version) + ' · ' + esc(U().fmtDate(r.date)) + '</h2>' +
          '<ul class="release-list">' + r.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul></section>';
      }).join('');
    });
  }

  window.ProamePages = window.ProamePages || {};
  Object.assign(window.ProamePages, {
    'admin-login': renderLogin,
    'admin-painel': renderPainel,
    'admin-paginas': renderPaginas,
    'admin-auditoria': renderAuditoria,
    'admin-ajuda': renderAjuda,
    'admin-novidades': renderNovidades
  });
})();
