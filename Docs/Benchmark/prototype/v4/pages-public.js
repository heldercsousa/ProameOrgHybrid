/* PROAME v3 prototype - public screens S01-S07 (Persuade mode, DESIGN 4.1 and 6.2).
   Registers into window.ProamePages under the router names; app.js renderRoute() picks them up.
   Plain script, no build step. Uses window.ProameUI (app.js) and window.ProameForms (forms.js). */
(function () {
  'use strict';

/* how many items the home page previews */
var HOME_SERVICES = 4;
var HOME_PROJECTS = 3;

  var S = window.PROAME_V3_SEED;
  function U() { return window.ProameUI; }
  function F() { return window.ProameForms; }
  function esc(v) { return U().esc(v); }

  /* S06 collaboration fields (v2 COLLAB_FIELDS, copy from DESIGN 7.3; R2-H choice cards and Outro).
     R3-1 order: Nome, Perfil, Colaboração, Telefone | E-mail, Quer contar mais?, consent, Enviar.
     R3-4: phone and e-mail are not required here; the org-wide contact rule (forms.js) decides. */
  /* Card text = helpOffers text with the same title; "Outro" uses collab.otherText. */
  function contributionCards() {
    return S.collab.contributions.map(function (name) {
      var offer = S.helpOffers.filter(function (o) { return o.title === name; })[0];
      return { value: name, text: offer ? offer.text : S.collab.otherText };
    });
  }
  var COLLAB_FIELDS = [
    { key: 'nome', label: 'Seu nome', type: 'text', required: true, help: '', options: [] },
    { key: 'perfil', label: 'Como você se descreve?', type: 'select', required: true, help: '', options: S.collab.profiles },
    { key: 'colaboracao', label: 'Como você quer colaborar?', type: 'choice-cards', required: true, help: '', options: contributionCards() },
    { key: 'telefone', label: 'Telefone', type: 'phone', required: false, help: '', options: [] },
    { key: 'email', label: 'E-mail', type: 'email', required: false, help: '', options: [] },
    /* R3-1: "Quer contar mais?" is always optional and never relabelled. */
    { key: 'observacao', label: 'Quer contar mais?', type: 'textarea', required: false, help: '', options: [], maxLength: 500 }
  ];

  /* S04 filter state: type and situation (R2-F1, R2-F2). Kept while the visitor stays in the prototype. */
  var filters = { type: 'all', situation: 'all' };
  var FILTER_GROUPS = [
    { group: 'type', label: 'Tipo', allLabel: 'Todos os tipos' },
    { group: 'situation', label: 'Situação', allLabel: 'Todas as situações' }
  ];
  var SITUATION_ORDER = ['open', 'running', 'closed'];
  var SITUATION_LABEL = { open: 'Inscrições abertas', running: 'Em andamento', closed: 'Encerrados' };

  var MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=';

  /* ---------- helpers ---------- */
  function paragraphs(text) {
    return String(text || '').split(/\n\s*\n/).map(function (p) { return '<p>' + esc(p.trim()) + '</p>'; }).join('');
  }
  function activeServices() {
    return S.services.filter(function (s) { return s.active; }).sort(function (a, b) { return a.sort - b.sort; });
  }
  /* Unique record ids even for two submissions in the same millisecond. */
  var idSeq = 0;
  function nextId() { return Date.now() + '-' + (++idSeq); }
  function plural(n) { return n === 1 ? '1 projeto encontrado' : n + ' projetos encontrados'; }
  function answerValue(answers, key) {
    var a = answers.filter(function (x) { return x.key === key; })[0];
    return a ? a.value : '';
  }
  function mapsLink(address) { return MAPS_URL + encodeURIComponent(address); }
  /* R2-I1..I3: "Simular listas vazias" (flag proame-v4-empty) hides the listings so their empty states can be reviewed. */
  function listedProjects() { return U().emptyWanted() ? [] : U().published(); }
  function listedServices() { return U().emptyWanted() ? [] : activeServices(); }
  function instagramLink() {
    return '<a href="https://www.instagram.com/' + esc(S.contact.instagram.replace(/^@/, '')) + '">Siga o ' + esc(S.org.name) + ' no Instagram</a>';
  }
  function colaborarLink() { return '<a href="index.html#/colaborar">Veja como colaborar</a>'; }

  /* Project card (home and S04). `badge` marks the newest project on the home page. `level` is the title heading
     (W8-07: S04 has no h2 above its cards, so it passes 2; the home cards sit under the h2 "O que temos"). */
  function projectCard(p, badge, level) {
    var h = level === 2 ? 'h2' : 'h3';
    // Signup flag AND dates must agree: a finished project never reads as open (same rule as the filter).
    var open = p.signupOpen && projectSituation(p, new Date()) !== 'closed';
    /* Round 2: v2 date tile (day + short month) leads each card; the text dates below stay for screen readers. */
    var iso = String(p.startsAt);
    var mon = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'][parseInt(iso.slice(5, 7), 10) - 1] || '';
    var tile = '<div class="date-tile" aria-hidden="true"><span class="d">' + esc(iso.slice(8, 10)) + '</span><span class="m">' + esc(mon) + '</span></div>';
    return '<article class="card project-card">' +
      '<div class="meta">' + tile + '<span class="chip">' + esc(U().typeName(p)) + '</span>' + (badge ? '<span class="badge-lime">Novo</span>' : '') + '</div>' +
      '<' + h + ' class="card-title">' + esc(p.title) + '</' + h + '>' +
      '<p class="caption">' + esc(U().fmtDate(p.startsAt)) + ' a ' + esc(U().fmtDate(p.endsAt)) + '</p>' +
      '<p class="caption">' + esc(p.location) + '</p>' +
      '<p class="caption">' + (open ? 'Inscrições abertas' : 'Inscrições encerradas') + '</p>' +
      '<p>' + esc(String(p.description).split('\n')[0]) + '</p>' +
      '<div class="foot"><a class="btn-text" href="index.html#/projeto/' + esc(p.id) + '">' +
        (open ? 'Ver projeto e inscrição' : 'Ver projeto') + '<span class="sr-only"> ' + esc(p.title) + '</span></a></div>' +
      '</article>';
  }

  function serviceCard(s) {
    return '<article class="card service-card"><h3 class="card-title">' + esc(s.title) + '</h3><p>' + esc(s.description) + '</p></article>';
  }

  /* ---------- S01 Início ---------- */
  function renderHome(main) {
    var h = S.pages.home;
    var pubs = sortProjects(listedProjects()); /* v4: same order as /projetos (open, running, closed) */
    var services = listedServices();
    main.innerHTML =
      '<section class="hero-band" aria-labelledby="hero-title">' +
      '<div class="wrap hero">' +
        '<div>' +
          '<h1 id="hero-title">' + esc(h.heroTitle) + '</h1>' +
          '<p class="lead">' + esc(h.heroText) + '</p>' +
          '<div class="hero-cta">' +
            '<a class="btn btn-primary" href="index.html#/projetos">Ver projetos</a>' +
            '<a class="btn btn-accent" href="index.html#/colaborar">Quero colaborar</a>' +
          '</div>' +
        '</div>' +
        '<section class="card" aria-labelledby="mission-title">' +
          '<h2 id="mission-title">Nossa missão</h2>' +
          '<p class="mt-3">' + esc(h.missionText) + '</p>' +
        '</section>' +
      '</div>' +
      '</section>' +
      '<section class="wrap section" aria-labelledby="services-title">' +
        '<div class="section-head"><h2 id="services-title">O que realizamos</h2>' +
        '<a href="index.html#/servicos">Ver todos os serviços</a></div>' +
        (services.length
          ? '<div class="grid-cards four">' + services.slice(0, HOME_SERVICES).map(serviceCard).join('') + '</div>'
          : U().emptyState('Ainda não há serviços publicados.', colaborarLink())) +
      '</section>' +
      '<section class="wrap section" aria-labelledby="projects-title">' +
        '<div class="section-head"><h2 id="projects-title">O que temos</h2>' +
        (pubs.length ? '<a href="index.html#/projetos">Todos os projetos</a>' : '') + '</div>' +
        (pubs.length
          ? '<div class="grid-cards three">' + pubs.slice(0, HOME_PROJECTS).map(function (p, i) { return projectCard(p, i === 0); }).join('') + '</div>'
          : U().emptyState('Ainda não há projetos publicados. Acompanhe o ' + S.org.name + ' para saber quando abrem as próximas turmas.', instagramLink())) +
      '</section>' +
      '<section class="band" aria-labelledby="collab-title"><div class="wrap">' +
        '<h2 id="collab-title">Como posso colaborar?</h2>' +
        '<p class="mt-3">Empresas, professores, monitores e seguranças podem apoiar nossos projetos com recursos, cestas básicas, serviços ou formação.</p>' +
        '<p class="mt-4"><a class="btn btn-outline" href="index.html#/colaborar">Ver formas de colaborar</a></p>' +
      '</div></section>';
  }

  /* ---------- S02 Quem somos ---------- */
  function renderQuemSomos(main) {
    var c = S.contact;
    main.innerHTML = '<header class="page-band"><div class="wrap"><h1>Quem somos</h1></div></header>' +
      '<section class="wrap section">' +
      '<div class="col-read">' + paragraphs(S.pages.quemSomos.body) + '</div>' +
      '<dl class="facts mt-5"><div><dt>Endereço</dt><dd>' + esc(c.address) + '</dd></div></dl>' +
      '<p class="mt-4"><a href="' + esc(mapsLink(c.address)) + '" target="_blank" rel="noopener">Como chegar' +
        '<span class="sr-only"> (abre em nova aba)</span></a></p>' +
      '<p class="mt-3 col-read">Fale com a gente pelos contatos no rodapé. <a href="#contato" data-contato>Ir para os contatos</a></p>' +
      '</section>';
  }

  /* ---------- S03 O que realizamos ---------- */
  /* A service links to S04 filtered by the project type with the same name (exact, case and accent insensitive).
     With no matching type, the link opens S04 unfiltered. */
  function normKey(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }
  function typeForService(s) {
    var key = normKey(s.title);
    return S.projectTypes.filter(function (t) { return normKey(t.name) === key; })[0] || null;
  }
  function serviceItem(s) {
    var t = typeForService(s);
    return '<li class="card service-item"><h2 class="card-title"><a href="index.html#/projetos"' +
      (t ? ' data-type-filter="' + esc(t.id) + '"' : '') + '>' + esc(s.title) + '</a></h2>' +
      '<p>' + esc(s.description) + '</p></li>';
  }
  function renderServicos(main) {
    var intro = S.pages.servicos ? S.pages.servicos.intro : '';
    main.innerHTML = '<header class="page-band"><div class="wrap"><h1>O que realizamos</h1></div></header>' +
      '<section class="wrap section">' +
      (intro ? '<div class="col-read">' + paragraphs(intro) + '</div>' : '') +
      (listedServices().length
        ? '<ul class="service-list mt-5">' + listedServices().map(serviceItem).join('') + '</ul>'
        : '<div class="mt-5">' + U().emptyState('Ainda não há serviços publicados.', colaborarLink()) + '</div>') +
      '</section>';
  }
  /* Sets the S04 type filter before the hash change renders it. */
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-type-filter]');
    if (a) { filters.type = a.getAttribute('data-type-filter'); }
  });

  /* ---------- S04 O que temos (filters, live count, empty state) ---------- */
  /* R2-F2: situation from the project dates, on the local calendar day (ISO day strings compare as text). */
  function isoDay(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function projectSituation(p, today) {
    var day = isoDay(today);
    var start = String(p.startsAt).slice(0, 10);
    var end = String(p.endsAt || p.startsAt).slice(0, 10);
    if (day < start) { return 'open'; }
    if (day <= end) { return 'running'; }
    return 'closed';
  }
  /* R2-F6: open signups, then running, then closed; by start date ascending within each. Returns a new array. */
  function sortProjects(list) {
    var today = new Date();
    return list.slice().sort(function (a, b) {
      var rank = SITUATION_ORDER.indexOf(projectSituation(a, today)) - SITUATION_ORDER.indexOf(projectSituation(b, today));
      if (rank !== 0) { return rank; }
      return a.startsAt < b.startsAt ? -1 : (a.startsAt > b.startsAt ? 1 : 0);
    });
  }
  /* R2-F5: threshold from Configurações; missing = 7 (seed default). 0, blank or not a number = always show the filters (Review Focus 3). */
  function filterThreshold() {
    var raw = S.settings.filterThreshold;
    if (raw === undefined || raw === null) { return 7; }
    var n = Math.floor(Number(raw));
    return isFinite(n) && n > 0 ? n : 0;
  }
  /* Values present among the published projects (R2-F2): only these become chips. */
  function presentValues(published, group) {
    if (group === 'type') {
      return S.projectTypes.filter(function (t) {
        return published.some(function (p) { return p.typeId === t.id; });
      }).map(function (t) { return [t.id, t.name]; });
    }
    var today = new Date();
    var seen = published.map(function (p) { return projectSituation(p, today); });
    return SITUATION_ORDER.filter(function (s) { return seen.indexOf(s) !== -1; })
      .map(function (s) { return [s, SITUATION_LABEL[s]]; });
  }
  /* R2-F3 and R2-F4: no bar below the threshold; a group needs at least 2 distinct values. */
  function visibleGroups(published) {
    var thr = filterThreshold();
    if (thr > 0 && published.length < thr) { return []; }
    return FILTER_GROUPS.filter(function (g) { return presentValues(published, g.group).length >= 2; });
  }

  function filteredProjects() {
    var today = new Date();
    return sortProjects(listedProjects().filter(function (p) {
      if (filters.type !== 'all' && p.typeId !== filters.type) { return false; }
      if (filters.situation !== 'all' && projectSituation(p, today) !== filters.situation) { return false; }
      return true;
    }));
  }

  function chipGroupHtml(g, published) {
    var options = [['all', g.allLabel]].concat(presentValues(published, g.group));
    return '<div class="filter-group" role="group" aria-labelledby="flt-' + g.group + '">' +
      '<p class="filter-label" id="flt-' + g.group + '">' + esc(g.label) + '</p><div class="chips">' +
      options.map(function (o) {
        return '<button type="button" class="chip-btn" data-filter="' + g.group + '" data-value="' + esc(o[0]) +
          '" aria-pressed="' + (filters[g.group] === o[0]) + '">' + esc(o[1]) + '</button>';
      }).join('') + '</div></div>';
  }

  /* Updates the count and the list in place, so the focused chip keeps focus and the count is announced. */
  function refreshProjects() {
    var list = filteredProjects();
    document.getElementById('project-count').textContent = plural(list.length);
    var host = document.getElementById('project-list');
    host.innerHTML = list.length
      ? '<div class="grid-cards three">' + list.map(function (p) { return projectCard(p, false, 2); }).join('') + '</div>'
      : listedProjects().length
        ? U().emptyState('Nada encontrado com esses filtros. Limpe os filtros para ver todos os projetos.',
          '<button type="button" class="btn btn-outline" data-clear-filters>Limpar filtros</button>')
        : U().emptyState('Ainda não há projetos publicados.', instagramLink());
    document.querySelectorAll('[data-filter]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(filters[b.getAttribute('data-filter')] === b.getAttribute('data-value')));
    });
    var clear = host.querySelector('[data-clear-filters]');
    if (clear) { clear.addEventListener('click', clearFilters); }
  }

  function clearFilters() {
    filters = { type: 'all', situation: 'all' };
    refreshProjects();
    var first = document.querySelector('[data-filter]');
    if (first) { first.focus(); }
  }

  function renderProjetos(main) {
    var published = listedProjects();
    var groups = visibleGroups(published);
    /* A hidden group or a value no longer present resets to "all", so the list never filters on something the visitor cannot see. */
    FILTER_GROUPS.forEach(function (g) {
      var shown = groups.some(function (x) { return x.group === g.group; });
      var valid = presentValues(published, g.group).some(function (o) { return o[0] === filters[g.group]; });
      if (!shown || !valid) { filters[g.group] = 'all'; }
    });
    main.innerHTML = '<header class="page-band"><div class="wrap"><h1 id="page-title">O que temos</h1>' +
      '<p class="lead mt-3">Cursos, esportes e outras atividades do ' + esc(S.org.name) + '. Veja as datas e faça a sua inscrição.</p></div></header>' +
      '<section class="wrap section">' +
      (groups.length ? '<div class="filter-block">' + groups.map(function (g) { return chipGroupHtml(g, published); }).join('') + '</div>' : '') +
      '<p class="count" id="project-count" role="status" aria-live="polite"></p>' +
      '<div id="project-list"></div>' +
      '</section>';
    main.querySelectorAll('[data-filter]').forEach(function (b) {
      b.addEventListener('click', function () {
        filters[b.getAttribute('data-filter')] = b.getAttribute('data-value');
        refreshProjects();
        b.focus();
      });
    });
    refreshProjects();
  }

  /* ---------- S05 Projeto + inscrição ---------- */
  /* Plan v4 § E: three steps inside one form. Hidden steps keep their answers in the DOM. Step 1 = identity
     (nome, telefone/e-mail), step 2 = address, CadÚnico and the project's custom fields, step 3 = summary, consent, submit. */
  var SIGNUP_STEPS = ['Quem é você', 'Sobre você', 'Confirmar'];
  var IDENTITY_KEYS = ['nome', 'telefone', 'email'];
  var STEP_HEADING = 'Confira os campos marcados antes de continuar.';

  function splitSignupFields(p) {
    return {
      first: p.fields.filter(function (f) { return IDENTITY_KEYS.indexOf(f.key) >= 0; }),
      rest: p.fields.filter(function (f) { return IDENTITY_KEYS.indexOf(f.key) < 0; })
    };
  }

  function signupBlock(p) {
    var parts = splitSignupFields(p);
    var stepTitle = function (n) { return '<h3 class="step-title" id="step-title-' + n + '" tabindex="-1">' + SIGNUP_STEPS[n - 1] + '</h3>'; };
    return '<section class="form-card" id="form-area" aria-labelledby="signup-title">' +
      '<div class="section-head"><h2 id="signup-title">Inscrição</h2>' + F().helpButton('/projeto') + '</div>' +
      '<p class="step-count" id="signup-progress" aria-live="polite">Passo 1 de 3 · ' + SIGNUP_STEPS[0] + '</p>' +
      '<p class="caption mb-4">Campos com * são obrigatórios.</p>' +
      '<div id="form-summary" class="summary-error" tabindex="-1" hidden></div>' +
      '<form id="signup" novalidate>' +
        '<section class="signup-step" data-step="1" aria-labelledby="step-title-1">' + stepTitle(1) +
          parts.first.map(function (f) { return F().fieldHtml(f); }).join('') +
          '<div class="step-actions"><button type="button" class="btn btn-primary" data-next>Continuar</button></div></section>' +
        '<section class="signup-step" data-step="2" aria-labelledby="step-title-2" hidden>' + stepTitle(2) +
          parts.rest.map(function (f) { return F().fieldHtml(f); }).join('') +
          '<div class="step-actions"><button type="button" class="btn btn-outline" data-back>Voltar</button>' +
          '<button type="button" class="btn btn-primary" data-next>Continuar</button></div></section>' +
        '<section class="signup-step" data-step="3" aria-labelledby="step-title-3" hidden>' + stepTitle(3) +
          '<div id="signup-review"></div>' +
          F().consentBlock() +
          F().turnstileBlock() +
          '<p class="alert-info"><span class="alert-icon" aria-hidden="true">i</span>' +
          '<span>Depois de enviar, a equipe do ' + esc(S.org.name) + ' entra em contato pelo telefone ou pelo e-mail que você informar.</span></p>' +
          '<div class="step-actions"><button type="button" class="btn btn-outline" data-back>Voltar</button>' +
          '<button type="submit" class="btn btn-primary">Enviar inscrição</button></div></section>' +
      '</form>' +
      '</section>';
  }

  /* Step 3 summary: one block per step with an "Editar" link back to it. */
  function reviewHtml(parts, form) {
    var block = function (n, title, fields) {
      var rows = F().answersFor(fields, form).map(function (a) {
        return '<div class="review-row"><dt>' + esc(a.label) + '</dt><dd>' + (a.value === '' || a.value == null ? '—' : esc(a.value)) + '</dd></div>';
      }).join('');
      return '<div class="review-block"><h4 class="review-head">' + esc(title) + ' <button type="button" class="btn-text" data-goto="' + n + '">Editar</button></h4>' +
        '<dl class="review-list">' + rows + '</dl></div>';
    };
    return block(1, SIGNUP_STEPS[0], parts.first) + block(2, SIGNUP_STEPS[1], parts.rest);
  }

  /* Step navigation: Continuar validates the current step's fields, Voltar and Editar never validate. */
  function bindSignupSteps(p) {
    var form = document.getElementById('signup');
    var summary = document.getElementById('form-summary');
    var progress = document.getElementById('signup-progress');
    var parts = splitSignupFields(p);
    var current = 1;
    function show(n, moveFocus) {
      current = n;
      form.querySelectorAll('[data-step]').forEach(function (s) { s.hidden = Number(s.getAttribute('data-step')) !== n; });
      progress.textContent = 'Passo ' + n + ' de 3 · ' + SIGNUP_STEPS[n - 1];
      if (n === 3) { document.getElementById('signup-review').innerHTML = reviewHtml(parts, form); }
      U().errorSummary(summary, []);
      if (moveFocus) { document.getElementById('step-title-' + n).focus(); }
    }
    function fieldsOf(n) { return n === 1 ? parts.first : parts.rest; }
    function goNext() {
      var errors = F().validateFields(fieldsOf(current), form);
      if (errors.length) { U().errorSummary(summary, errors, STEP_HEADING); return; }
      show(current + 1, true);
    }
    form.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-next],[data-back],[data-goto]');
      if (!t) { return; }
      if (t.hasAttribute('data-next')) { goNext(); }
      else if (t.hasAttribute('data-back')) { show(current - 1, true); }
      else { show(Number(t.getAttribute('data-goto')), true); }
    });
    /* Enter in a field of an earlier step moves on instead of submitting the hidden final step. */
    form.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' || current === 3 || ev.target.tagName === 'TEXTAREA' || ev.target.type === 'button') { return; }
      ev.preventDefault();
      goNext();
    });
    /* Capture-phase guard: a submit with an invalid earlier step opens that step (its fields are hidden otherwise). */
    form.addEventListener('submit', function (ev) {
      [1, 2].some(function (n) {
        var errors = F().validateFields(fieldsOf(n), form);
        if (!errors.length) { return false; }
        ev.preventDefault();
        ev.stopImmediatePropagation();
        show(n, true);
        U().errorSummary(summary, errors, STEP_HEADING);
        return true;
      });
    }, true);
    show(1, false);
  }

  function closedBlock() {
    return '<section class="form-card" aria-labelledby="signup-title"><h2 id="signup-title">Inscrição</h2>' +
      '<div class="info-msg" role="note"><span aria-hidden="true">i</span>' +
      '<p><strong>Inscrições encerradas.</strong> Este projeto não recebe mais inscrições. Veja outros projetos com inscrições abertas. <a href="index.html#/projetos">Ver projetos</a></p></div></section>';
  }

  function finishSignup(p, answers) {
    var list = U().readJSON(U().KEYS.signups, []);
    list.push({
      id: 'l-' + nextId(), projectId: p.id, status: 'Nova', createdAt: new Date().toISOString(),
      consent: true, consentText: S.consentText, consentVersion: S.consentVersion, answers: answers
    });
    U().writeJSON(U().KEYS.signups, list);
    var area = document.getElementById('form-area');
    area.setAttribute('aria-labelledby', 'done-title'); /* the form heading is gone after the swap */
    area.innerHTML = '<div class="form-done card" id="done" tabindex="-1"><h2 id="done-title">Inscrição enviada</h2>' +
      '<p>Recebemos a sua inscrição em ' + esc(p.title) + '. A equipe do ' + esc(S.org.name) + ' entra em contato pelo telefone ou pelo e-mail que você informou.</p>' +
      '<p class="done-links mt-4"><a href="index.html#/projetos">Ver outros projetos</a>' +
      '<a href="index.html#/">Voltar ao início</a></p></div>';
    document.getElementById('done').focus();
  }

  function renderProjeto(main, params) {
    var p = U().projectById(params.id);
    if (!p || p.status !== 'published') {
      main.innerHTML = '<div class="wrap section"><h1>Projeto não encontrado</h1><p class="mt-3">O endereço não existe ou o projeto saiu do ar. Veja os projetos que estão abertos.</p><p class="mt-3"><a href="index.html#/projetos">Ver projetos</a></p></div>';
      return;
    }
    var facts = '<dl class="facts">' +
      '<div><dt>Período</dt><dd>' + esc(U().fmtDate(p.startsAt)) + ' a ' + esc(U().fmtDate(p.endsAt)) + '</dd></div>' +
      '<div><dt>Local</dt><dd>' + esc(p.location) + '</dd></div>' +
      '<div><dt>Vagas</dt><dd>' + esc(p.capacity) + '</dd></div></dl>';
    var photos = p.photos.length ? '<div class="photos">' + p.photos.map(function (ph) {
      return '<figure class="photo"><div class="ph-block" role="img" aria-label="' + esc(ph.caption) + '">' + esc(ph.caption) + '</div>' +
        '<figcaption>' + esc(ph.caption) + '</figcaption></figure>';
    }).join('') + '</div>' : '';
    /* Plan v4 § E: on phones the signup starts ~2540 px down, so a sticky bar at the top opens it. */
    var bar = p.signupOpen ? '<div class="signup-bar"><p><strong>Inscrições abertas</strong></p>' +
      '<a class="btn btn-primary" href="#form-area" data-scroll-form>Inscrever-se</a></div>' : '';
    main.innerHTML = '<header class="page-band"><div class="wrap"><h1>' + esc(p.title) + '</h1></div></header>' +
      '<div class="wrap">' +
      '<div class="pt-4"><a class="btn-text" href="index.html#/projetos">Voltar aos projetos</a></div>' +
      bar +
      '<div class="project-layout">' +
        '<article>' +
          '<span class="chip">' + esc(U().typeName(p)) + '</span>' +
          facts +
          '<div class="prose">' + paragraphs(p.description) + '</div>' +
          photos +
        '</article>' +
        '<div class="sticky">' + (p.signupOpen ? signupBlock(p) : closedBlock()) + '</div>' +
      '</div></div>';
    if (p.signupOpen) {
      bindSignupSteps(p);
      F().bindSubmit(document.getElementById('signup'), p.fields, function (answers) { finishSignup(p, answers); }, 'Não conseguimos enviar sua inscrição. Confira os campos marcados e tente de novo.');
      var barLink = main.querySelector('[data-scroll-form]');
      if (barLink) {
        barLink.addEventListener('click', function (ev) {
          ev.preventDefault(); /* keep the hash route; the link only scrolls to the form */
          document.getElementById('form-area').scrollIntoView({ block: 'start' });
          document.getElementById('step-title-1').focus({ preventScroll: true });
        });
      }
    }
  }

  /* ---------- S06 Como posso colaborar ---------- */
  function offerAnswers(answers) {
    return {
      name: answerValue(answers, 'nome'), profile: answerValue(answers, 'perfil'),
      profileOther: answerValue(answers, 'perfil_outro'),
      contribution: answerValue(answers, 'colaboracao'), contributionOther: answerValue(answers, 'colaboracao_outro'),
      phone: answerValue(answers, 'telefone'),
      email: answerValue(answers, 'email'), observation: answerValue(answers, 'observacao')
    };
  }

  function finishOffer(answers) {
    var o = offerAnswers(answers);
    var list = U().readJSON(U().KEYS.offers, []);
    list.push({
      id: 'o-' + nextId(), name: o.name, profile: o.profile, profileOther: o.profileOther,
      contribution: o.contribution, contributionOther: o.contributionOther,
      phone: o.phone, email: o.email, observation: o.observation, status: 'Nova',
      createdAt: new Date().toISOString(), consent: true, consentText: S.consentText, consentVersion: S.consentVersion
    });
    U().writeJSON(U().KEYS.offers, list);
    var area = document.getElementById('form-area');
    area.setAttribute('aria-labelledby', 'done-title'); /* the form heading is gone after the swap */
    area.innerHTML = '<div class="form-done card" id="done" tabindex="-1"><h2 id="done-title">Obrigado por querer colaborar</h2>' +
      '<p>Recebemos a sua colaboração. ' + ((o.phone || o.email) ? 'A equipe do ' + S.org.name + ' responde em breve pelo contato que você informou.' : 'Como você não deixou telefone nem e-mail, fale com a gente pelos contatos no rodapé.') + '</p>' +
      '<p class="done-links mt-4"><a href="index.html#/">Voltar ao início</a></p></div>';
    document.getElementById('done').focus();
  }

  function renderColaborar(main) {
    var fh = {};
    COLLAB_FIELDS.forEach(function (f) { fh[f.key] = F().fieldHtml(f); });
    main.innerHTML = '<header class="page-band"><div class="wrap"><h1>Como posso colaborar?</h1></div></header>' +
      '<section class="wrap section">' +
      '<div class="section-head">' + F().helpButton('/colaborar') + '</div>' +
      '<p class="col-read">Empresas, professores, monitores e seguranças podem apoiar nossos projetos. Preencha o formulário e nossa equipe responde pelo telefone ou e-mail que você informar.</p>' +
      '<section class="form-card mt-6" id="form-area" aria-labelledby="offer-title">' +
        '<h2 id="offer-title" class="sub-heading">Como você quer colaborar</h2>' +
        '<p class="caption mb-4">Campos com * são obrigatórios.</p>' +
        '<div id="form-summary" class="summary-error" tabindex="-1" hidden></div>' +
        '<form id="offer" novalidate>' +
          '<div class="field-pair">' + fh.nome + fh.perfil + '</div>' +
          fh.colaboracao +
          '<div class="field-pair">' + fh.telefone + fh.email + '</div>' +
          fh.observacao +
          F().consentBlock() +
          F().turnstileBlock() +
          '<p class="alert-info"><span class="alert-icon" aria-hidden="true">i</span>' +
          '<span>Depois de enviar, a equipe do ' + S.org.name + ' responde pelo telefone ou e-mail que você informar.</span></p>' +
          '<button type="submit" class="btn btn-primary btn-block">Enviar minha colaboração</button>' +
        '</form>' +
      '</section>' +
      '</section>';
    /* The "Qual?" field of Outro is handled by forms.js (change listener and validateAll). */
    var form = document.getElementById('offer');
    F().bindSubmit(form, COLLAB_FIELDS, finishOffer, 'Não conseguimos enviar sua colaboração. Confira os campos marcados e tente de novo.');
  }

  /* ---------- S07 Transparência ---------- */
  /* An uploaded edital carries its PDF (base64 in dataUrl, S16). A seed edital has no file and is labelled as the TXT placeholder. */
  function hasFile(e) { return !!e.dataUrl; }
  /* Real size: MB with one decimal from 100 KB up (DESIGN "PDF, 1,2 MB"); smaller files in KB, so a tiny PDF never reads 0,0 MB. */
  function sizeLabel(bytes) {
    return bytes >= 102400 ? (bytes / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
  }
  function fileInfo(e) {
    return hasFile(e) ? 'PDF, ' + sizeLabel(e.fileSize) : 'Arquivo de exemplo (TXT, sem PDF)';
  }
  /* W3-06 (DESIGN 5.10): "Baixar edital" is an <a href download> link. Uploaded PDFs link their stored data URL
     (byte-identical); seed editais link a labelled TXT placeholder. */
  function editalFile(e) {
    if (hasFile(e)) {
      return { href: e.dataUrl, name: e.fileName || 'edital.pdf', msg: 'Download iniciado.' };
    }
    var text = S.org.name + ' - Edital ' + e.number + '\n' + e.title + '\n\n' +
      'Arquivo de demonstração (protótipo). O PDF oficial será disponibilizado na versão final.\n';
    return {
      href: 'data:text/plain;charset=utf-8,' + encodeURIComponent(text),
      name: 'edital-' + e.number.replace(/\W+/g, '-') + '-exemplo.txt',
      msg: 'Download iniciado. No protótipo o arquivo é de exemplo.'
    };
  }
  function editalRow(e) {
    var info = fileInfo(e);
    var f = editalFile(e);
    return '<li class="edital-row"><div>' +
      '<p class="caption">Edital nº ' + esc(e.number) + '</p>' +
      '<h2 class="edital-title">' + esc(e.title) + '</h2>' +
      '<p class="caption">Publicado em ' + esc(U().fmtDate(e.date)) + (e.deadline ? ' · Prazo: ' + esc(U().fmtDate(e.deadline)) : '') + '</p>' +
      '<p class="caption">' + esc(info) + '</p></div>' +
      '<a class="btn btn-outline" href="' + esc(f.href) + '" download="' + esc(f.name) + '" data-edital="' + esc(e.id) + '">Baixar edital' +
      '<span class="sr-only"> ' + esc(e.title) + ', ' + esc(info) + '</span></a></li>';
  }

  function renderTransparencia(main) {
    var list = (U().emptyWanted() ? [] : S.editais.filter(function (e) { return e.status === 'published'; }))
      .sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    main.innerHTML = '<header class="page-band"><div class="wrap"><h1>Transparência</h1></div></header>' +
      '<section class="wrap section">' +
      '<p class="col-read">Aqui ficam os editais do ' + S.org.name + '. Edital é um documento público com as regras de um projeto ou de uma seleção.</p>' +
      (list.length
        ? '<ul class="ruled mt-5">' + list.map(editalRow).join('') + '</ul>'
        : '<div class="mt-5">' + U().emptyState('Nenhum edital publicado no momento. Volte em breve.', '<a href="index.html#/projetos">Veja os projetos</a>') + '</div>') +
      '</section>';
  }

  /* The link downloads natively; the click only announces "Download iniciado" (toast stays). */
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[data-edital]');
    if (!a) { return; }
    var e = S.editais.filter(function (x) { return x.id === a.getAttribute('data-edital'); })[0];
    if (e) { U().toast(editalFile(e).msg); }
  });

  window.ProamePages = window.ProamePages || {};
  Object.assign(window.ProamePages, {
    'home': renderHome,
    'quem-somos': renderQuemSomos,
    'servicos': renderServicos,
    'projetos': renderProjetos,
    'projeto': renderProjeto,
    'colaborar': renderColaborar,
    'transparencia': renderTransparencia
  });
})();
