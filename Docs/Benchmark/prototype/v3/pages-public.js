/* PROAME v3 prototype - public screens S01-S07 (Persuade mode, DESIGN 4.1 and 6.2).
   Registers into window.ProamePages under the router names; app.js renderRoute() picks them up.
   Plain script, no build step. Uses window.ProameUI (app.js) and window.ProameForms (forms.js). */
(function () {
  'use strict';

  var S = window.PROAME_V3_SEED;
  function U() { return window.ProameUI; }
  function F() { return window.ProameForms; }
  function esc(v) { return U().esc(v); }

  /* S06 collaboration fields (v2 COLLAB_FIELDS, copy from DESIGN 7.3; R2-H choice cards and Outro). */
  var OTHER = 'Outro';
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
    { key: 'telefone', label: 'Telefone', type: 'phone', required: true, help: 'Com DDD, por exemplo (61) 99999-9999.', options: [] },
    { key: 'email', label: 'E-mail', type: 'email', required: false, help: '', options: [] },
    { key: 'observacao', label: 'Quer contar mais?', type: 'textarea', required: false, requiredMessage: 'Conte como você quer colaborar.', help: '', options: [] }
  ];
  /* R2-H3: with Outro the text is required and labelled "Descreva como você quer colaborar"; otherwise optional "Quer contar mais?". */
  function applyOtherRules(outro) {
    var obs = COLLAB_FIELDS.filter(function (f) { return f.key === 'observacao'; })[0];
    obs.required = outro;
    obs.label = outro ? 'Descreva como você quer colaborar' : 'Quer contar mais?';
    return obs;
  }
  /* Switching away from Outro keeps the typed text, clears the error (Review Focus 4). */
  function syncOther(form) {
    var outro = form.elements.colaboracao.value === OTHER;
    var obs = applyOtherRules(outro);
    var ta = form.elements.observacao;
    form.querySelector('label[for="f-observacao"]').innerHTML = esc(obs.label) +
      (obs.required ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="caption">(opcional)</span>');
    ta.setAttribute('aria-required', String(outro));
    if (outro) { ta.setAttribute('maxlength', '500'); } else { ta.removeAttribute('maxlength'); }
    if (!outro) {
      var err = document.getElementById('e-observacao');
      err.textContent = ''; err.hidden = true; ta.removeAttribute('aria-invalid');
    }
  }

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
  function byStartDesc(a, b) { return a.startsAt < b.startsAt ? 1 : -1; }
  function plural(n) { return n === 1 ? '1 projeto encontrado' : n + ' projetos encontrados'; }
  function answerValue(answers, key) {
    var a = answers.filter(function (x) { return x.key === key; })[0];
    return a ? a.value : '';
  }
  function mapsLink(address) { return MAPS_URL + encodeURIComponent(address); }
  /* R2-I1..I3: "Simular listas vazias" (flag proame-v3-empty) hides the listings so their empty states can be reviewed. */
  function listedProjects() { return U().emptyWanted() ? [] : U().published(); }
  function listedServices() { return U().emptyWanted() ? [] : activeServices(); }
  function instagramLink() {
    return '<a href="https://www.instagram.com/' + esc(S.contact.instagram.replace(/^@/, '')) + '">Siga o ' + esc(S.org.name) + ' no Instagram</a>';
  }
  function colaborarLink() { return '<a href="index.html#/colaborar">Veja como colaborar</a>'; }

  /* Project card (home and S04). `badge` marks the newest project on the home page. */
  function projectCard(p, badge) {
    return '<article class="card project-card">' +
      '<div class="meta"><span class="chip">' + esc(U().typeName(p)) + '</span>' + (badge ? '<span class="badge-lime">Novo</span>' : '') + '</div>' +
      '<h3 class="card-title">' + esc(p.title) + '</h3>' +
      '<p class="caption">' + esc(U().fmtDate(p.startsAt)) + ' a ' + esc(U().fmtDate(p.endsAt)) + '</p>' +
      '<p class="caption">' + esc(p.location) + '</p>' +
      '<p>' + esc(String(p.description).split('\n')[0]) + '</p>' +
      '<div class="foot"><a class="btn-text" href="index.html#/projeto/' + esc(p.id) + '">' +
        (p.signupOpen ? 'Ver projeto e inscrição' : 'Ver projeto') + '<span class="sr-only"> ' + esc(p.title) + '</span></a></div>' +
      '</article>';
  }

  function serviceCard(s) {
    return '<article class="card service-card"><h3 class="card-title">' + esc(s.title) + '</h3><p>' + esc(s.description) + '</p></article>';
  }

  /* ---------- S01 Início ---------- */
  function renderHome(main) {
    var h = S.pages.home;
    var pubs = listedProjects().slice().sort(byStartDesc);
    var services = listedServices();
    main.innerHTML =
      '<section class="wrap hero" aria-labelledby="hero-title">' +
        '<div>' +
          '<h1 id="hero-title">' + esc(h.heroTitle) + '</h1>' +
          '<p class="lead">' + esc(h.heroText) + '</p>' +
          '<div class="hero-cta">' +
            '<a class="btn btn-primary" href="index.html#/projetos">Ver projetos</a>' +
            '<a class="btn btn-outline" href="index.html#/colaborar">Quero colaborar</a>' +
          '</div>' +
        '</div>' +
        '<section class="card" aria-labelledby="mission-title">' +
          '<h2 id="mission-title">Nossa missão</h2>' +
          '<p class="mt-3">' + esc(h.missionText) + '</p>' +
          '<p class="caption mt-4">' + esc(S.contact.address) + '</p>' +
        '</section>' +
      '</section>' +
      '<section class="wrap section" aria-labelledby="services-title">' +
        '<div class="section-head"><h2 id="services-title">O que realizamos</h2>' +
        '<a href="index.html#/servicos">Ver todos os serviços</a></div>' +
        (services.length
          ? '<div class="grid-cards four">' + services.slice(0, 4).map(serviceCard).join('') + '</div>'
          : U().emptyState('Ainda não há serviços publicados.', colaborarLink())) +
      '</section>' +
      '<section class="wrap section" aria-labelledby="projects-title">' +
        '<div class="section-head"><h2 id="projects-title">O que temos</h2>' +
        (pubs.length ? '<a href="index.html#/projetos">Todos os projetos</a>' : '') + '</div>' +
        (pubs.length
          ? '<div class="grid-cards three">' + pubs.slice(0, 3).map(function (p, i) { return projectCard(p, i === 0); }).join('') + '</div>'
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
    main.innerHTML = '<section class="wrap section">' +
      '<h1>Quem somos</h1>' +
      '<div class="mt-4 col-read">' + paragraphs(S.pages.quemSomos.body) + '</div>' +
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
    main.innerHTML = '<section class="wrap section">' +
      '<h1>O que realizamos</h1>' +
      (intro ? '<div class="mt-3 col-read">' + paragraphs(intro) + '</div>' : '') +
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
      ? '<div class="grid-cards three">' + list.map(function (p) { return projectCard(p, false); }).join('') + '</div>'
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
    main.innerHTML = '<section class="wrap section">' +
      '<h1 id="page-title">O que temos</h1>' +
      '<p class="mt-3">Projetos agendados com inscrições para beneficiários.</p>' +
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
  function signupBlock(p) {
    return '<section class="form-card" id="form-area" aria-labelledby="signup-title">' +
      '<div class="section-head"><h2 id="signup-title">Inscrição</h2>' + F().helpButton('/projeto') + '</div>' +
      '<p class="caption mb-4">Campos com * são obrigatórios.</p>' +
      '<div id="form-summary" class="summary-error" tabindex="-1" role="alert" hidden></div>' +
      '<form id="signup" novalidate>' +
        p.fields.map(function (f) { return F().fieldHtml(f); }).join('') +
        F().consentBlock() +
        F().turnstileBlock() +
        '<p class="alert-info"><span class="alert-icon" aria-hidden="true">i</span>' +
        '<span>Depois de enviar, a equipe do ' + S.org.name + ' entra em contato pelo telefone informado.</span></p>' +
        '<button type="submit" class="btn btn-primary btn-block">Enviar inscrição</button>' +
      '</form>' +
      '</section>';
  }

  function closedBlock() {
    return '<section class="form-card" aria-labelledby="signup-title"><h2 id="signup-title">Inscrição</h2>' +
      '<div class="info-msg" role="note"><span aria-hidden="true">i</span>' +
      '<p><strong>Inscrições fechadas.</strong> Acompanhe os próximos projetos na página inicial.</p></div></section>';
  }

  function finishSignup(p, answers) {
    var list = U().readJSON(U().KEYS.signups, []);
    list.push({
      id: 'l-' + Date.now(), projectId: p.id, status: 'Nova', createdAt: new Date().toISOString(),
      consent: true, consentText: S.consentText, consentVersion: S.consentVersion, answers: answers
    });
    U().writeJSON(U().KEYS.signups, list);
    var area = document.getElementById('form-area');
    area.innerHTML = '<div class="form-done card" id="done" tabindex="-1"><h2 id="done-title">Inscrição enviada</h2>' +
      '<p>Recebemos a sua inscrição em ' + esc(p.title) + '. A equipe do ' + S.org.name + ' entra em contato pelo telefone informado.</p>' +
      '<p class="done-links mt-4"><a href="index.html#/projetos">Ver outros projetos</a>' +
      '<a href="index.html#/">Voltar ao início</a></p></div>';
    document.getElementById('done').focus();
  }

  function renderProjeto(main, params) {
    var p = U().projectById(params.id);
    if (!p || p.status !== 'published') {
      main.innerHTML = '<div class="wrap section"><h1>Projeto não encontrado</h1><p class="mt-3"><a href="index.html#/projetos">Ver projetos</a></p></div>';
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
    main.innerHTML = '<div class="wrap">' +
      '<div class="pt-4"><a class="btn-text" href="index.html#/projetos">Voltar aos projetos</a></div>' +
      '<div class="project-layout">' +
        '<article>' +
          '<span class="chip">' + esc(U().typeName(p)) + '</span>' +
          '<h1 class="mt-3">' + esc(p.title) + '</h1>' +
          facts +
          '<div class="prose">' + paragraphs(p.description) + '</div>' +
          photos +
        '</article>' +
        '<div class="sticky">' + (p.signupOpen ? signupBlock(p) : closedBlock()) + '</div>' +
      '</div></div>';
    if (p.signupOpen) {
      F().bindSubmit(document.getElementById('signup'), p.fields, function (answers) { finishSignup(p, answers); });
    }
  }

  /* ---------- S06 Como posso colaborar ---------- */
  function offerAnswers(answers) {
    return {
      name: answerValue(answers, 'nome'), profile: answerValue(answers, 'perfil'),
      contribution: answerValue(answers, 'colaboracao'), phone: answerValue(answers, 'telefone'),
      email: answerValue(answers, 'email'), observation: answerValue(answers, 'observacao')
    };
  }

  function finishOffer(answers) {
    var o = offerAnswers(answers);
    var list = U().readJSON(U().KEYS.offers, []);
    list.push({
      id: 'o-' + Date.now(), name: o.name, profile: o.profile, contribution: o.contribution,
      phone: o.phone, email: o.email, observation: o.observation, status: 'Nova',
      createdAt: new Date().toISOString(), consent: true, consentText: S.consentText, consentVersion: S.consentVersion
    });
    U().writeJSON(U().KEYS.offers, list);
    var area = document.getElementById('form-area');
    area.innerHTML = '<div class="form-done card" id="done" tabindex="-1"><h2 id="done-title">Obrigado por querer colaborar</h2>' +
      '<p>Recebemos a sua oferta. A equipe do ' + S.org.name + ' entra em contato em breve.</p>' +
      '<p class="done-links mt-4"><a href="index.html#/">Voltar ao início</a></p></div>';
    document.getElementById('done').focus();
  }

  function renderColaborar(main) {
    applyOtherRules(false);
    var fh = {};
    COLLAB_FIELDS.forEach(function (f) { fh[f.key] = F().fieldHtml(f); });
    main.innerHTML = '<section class="wrap section">' +
      '<div class="section-head"><h1>Como posso colaborar</h1>' + F().helpButton('/colaborar') + '</div>' +
      '<p class="col-read">Empresas, professores, monitores e seguranças podem apoiar nossos projetos. Preencha o formulário e nossa equipe entrará em contato.</p>' +
      '<section class="form-card mt-6" id="form-area" aria-labelledby="offer-title">' +
        '<h2 id="offer-title">Sua oferta</h2>' +
        '<p class="caption mb-4">Campos com * são obrigatórios.</p>' +
        '<div id="form-summary" class="summary-error" tabindex="-1" role="alert" hidden></div>' +
        '<form id="offer" novalidate>' +
          '<div class="field-pair">' + fh.nome + fh.perfil + '</div>' +
          fh.colaboracao +
          '<div class="field-pair">' + fh.telefone + fh.email + '</div>' +
          fh.observacao +
          F().consentBlock() +
          F().turnstileBlock() +
          '<p class="alert-info"><span class="alert-icon" aria-hidden="true">i</span>' +
          '<span>Depois de enviar, a equipe do ' + S.org.name + ' entra em contato em breve.</span></p>' +
          '<button type="submit" class="btn btn-primary btn-block">Enviar oferta</button>' +
        '</form>' +
      '</section>' +
      '</section>';
    var form = document.getElementById('offer');
    form.addEventListener('change', function (ev) {
      if (ev.target.name === 'colaboracao') { syncOther(form); }
    });
    F().bindSubmit(form, COLLAB_FIELDS, finishOffer);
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
  function editalRow(e) {
    var info = fileInfo(e);
    return '<li class="edital-row"><div>' +
      '<p class="caption">Edital nº ' + esc(e.number) + '</p>' +
      '<h2 class="edital-title">' + esc(e.title) + '</h2>' +
      '<p class="caption">Publicado em ' + esc(U().fmtDate(e.date)) + (e.deadline ? ' · Prazo: ' + esc(U().fmtDate(e.deadline)) : '') + '</p>' +
      '<p class="caption">' + esc(info) + '</p></div>' +
      '<button type="button" class="btn btn-outline" data-edital="' + esc(e.id) + '">Baixar edital' +
      '<span class="sr-only"> ' + esc(e.title) + ', ' + esc(info) + '</span></button></li>';
  }

  function renderTransparencia(main) {
    var list = (U().emptyWanted() ? [] : S.editais.filter(function (e) { return e.status === 'published'; }))
      .sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    main.innerHTML = '<section class="wrap section">' +
      '<h1>Transparência</h1>' +
      '<p class="mt-3 col-read">Aqui ficam os editais do ' + S.org.name + '. Edital é um documento público com as regras de um projeto ou de uma seleção.</p>' +
      (list.length
        ? '<ul class="ruled mt-5">' + list.map(editalRow).join('') + '</ul>'
        : '<div class="mt-5">' + U().emptyState('Nenhum edital publicado no momento. Volte em breve.', '<a href="index.html#/projetos">Veja os projetos</a>') + '</div>') +
      '</section>';
  }

  function bytesOf(dataUrl) {
    var bin = atob(dataUrl.slice(dataUrl.indexOf(',') + 1));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) { bytes[i] = bin.charCodeAt(i); }
    return bytes;
  }
  function saveBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }
  /* Uploaded PDFs download byte-identical with their real name (S16). Seed editais download a labelled TXT placeholder. */
  function downloadEdital(id) {
    var e = S.editais.filter(function (x) { return x.id === id; })[0];
    if (!e) { return; }
    if (hasFile(e)) {
      saveBlob(new Blob([bytesOf(e.dataUrl)], { type: 'application/pdf' }), e.fileName || 'edital.pdf');
      U().toast('Download iniciado.');
      return;
    }
    var text = S.org.name + ' - Edital ' + e.number + '\n' + e.title + '\n\n' +
      'Arquivo de demonstração (protótipo). O PDF oficial será disponibilizado na versão final.\n';
    saveBlob(new Blob([text], { type: 'text/plain;charset=utf-8' }), 'edital-' + e.number.replace(/\W+/g, '-') + '-exemplo.txt');
    U().toast('Download iniciado. No protótipo o arquivo é de exemplo.');
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-edital]');
    if (b) { downloadEdital(b.getAttribute('data-edital')); }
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
