/* PROAME v3 prototype - admin projects 5c2: S12 Projetos, S13 Projeto (criar/editar) with the field builder,
   photos, "Novo tipo" dialog and live preview (DESIGN 4.1, F5, F11; copy 7.7). Registers into window.ProamePages.
   Plain script, no build step. Uses window.ProameUI (app.js), window.ProameForms (forms.js), window.ProameAdmin (admin-shell.js).
   Project edits persist in localStorage (proame-v4-projects, proame-v4-project-types) and are overlaid on the seed at load,
   so the public screens read them. */
(function () {
  'use strict';

  var S = window.PROAME_V3_SEED;
  var KEY_PROJECTS = 'proame-v4-projects';
  var KEY_TYPES = 'proame-v4-project-types';
  var MAX_PHOTO_BYTES = 1048576; /* 1 MB (DESIGN 7.7 photo help) */
  var MAX_PHOTOS = 6; /* photo-count cap (DESIGN F5; value is a prototype assumption) */
  var SKELETON_MS = 150;
  function R() { return window.ProameFieldRules; }
  /* R4 §3: the type picker reads field-rules.js TYPES, one optgroup per group, each option "label — format". */
  function fieldTypeOptionsHtml(current) {
    var groups = [];
    R().TYPES.forEach(function (t) { if (groups.indexOf(t.group) < 0) { groups.push(t.group); } });
    return groups.map(function (g) {
      return '<optgroup label="' + esc(g) + '">' + R().TYPES.filter(function (t) { return t.group === g; }).map(function (t) {
        return '<option value="' + t.key + '"' + (t.key === current ? ' selected' : '') + '>' +
          esc(t.format ? t.label + ' — ' + t.format : t.label) + '</option>';
      }).join('') + '</optgroup>';
    }).join('');
  }
  /* Interval types own the `rule` setting (field-rules TYPE_SETTINGS, R4 §3.3). */
  function isIntervalType(type) { return (R().TYPE_SETTINGS[type] || []).indexOf('rule') >= 0; }

  /* ---------- R4 §4 / T4b: "Regras de preenchimento" and live conflict checks ---------- */
  var BASE_OF = { 'date-range': 'date', 'time-range': 'time', 'datetime-range': 'datetime' };
  var LIMIT_INPUT = { date: 'date', time: 'time', datetime: 'datetime-local' };
  var LIMIT_VALUE_LABEL = {
    date: { min: 'Data mínima', max: 'Data máxima' },
    time: { min: 'Horário mínimo', max: 'Horário máximo' },
    datetime: { min: 'Data e hora mínima', max: 'Data e hora máxima' }
  };
  /* Element id prefix per setting; min/max ids depend on the limit mode and come from ctrlIdOf. */
  var CTRL_PREFIX = {
    label: 'fb-label-', numberKind: 'fb-nkind-', decimals: 'fb-dec-', minLength: 'fb-minlen-',
    maxLength: 'fb-maxlen-', rule: 'fb-rule-', startRequired: 'fb-sreq-', endRequired: 'fb-ereq-',
    display: 'fb-display-', options: 'fb-opts-'
  };
  function baseKind(type) { return BASE_OF[type] || type; }
  function isNumericType(type) { var b = baseKind(type); return b === 'number' || b === 'money'; }
  /* 'none' = absent key (Sem limite), 'today' = Hoje, 'fixed' = a stored value (may be '' = Data fixa with no value). */
  function limitMode(f, side) {
    var v = f[side];
    if (v === undefined || v === null) { return 'none'; }
    if (v === 'today' && baseKind(f.type) !== 'time') { return 'today'; }
    return 'fixed';
  }
  function ctrlIdOf(f, setting) {
    if (setting === 'min' || setting === 'max') {
      if (isNumericType(f.type)) { return 'fb-' + setting + '-' + f.key; }
      var mode = limitMode(f, setting);
      return mode === 'fixed' ? 'fb-lval-' + setting + '-' + f.key : 'fb-lmode-' + setting + '-' + f.key;
    }
    return CTRL_PREFIX[setting] ? CTRL_PREFIX[setting] + f.key : null;
  }
  function slotHtml(k, setting) {
    return '<div class="fb-slot" id="fb-slot-' + k + '-' + setting + '" data-setting="' + setting + '" aria-live="polite" hidden></div>';
  }
  function optionsHtml(pairs, cur) {
    return pairs.map(function (p) { return '<option value="' + esc(p[0]) + '"' + (String(p[0]) === String(cur) ? ' selected' : '') + '>' + esc(p[1]) + '</option>'; }).join('');
  }
  function numberFieldHtml(f, k, side, label) {
    var v = f[side];
    var has = typeof v === 'number' && isFinite(v);
    return '<div class="field"><label for="fb-' + side + '-' + k + '">' + label + '</label>' +
      '<input class="input" id="fb-' + side + '-' + k + '" type="number" step="any" data-fb="' + (side === 'min' ? 'numMin' : 'numMax') + '" data-key="' + k + '" value="' + (has ? v : '') + '">' +
      slotHtml(k, side) + '</div>';
  }
  function lengthFieldHtml(f, k, side, label, value) {
    return '<div class="field"><label for="fb-' + side + 'len-' + k + '">' + label + '</label>' +
      '<input class="input" id="fb-' + side + 'len-' + k + '" type="number" step="1" data-fb="' + side + 'Length" data-key="' + k + '" value="' + (typeof value === 'number' ? value : '') + '">' +
      slotHtml(k, side + 'Length') + '</div>';
  }
  /* One limit (min or max) for date, datetime and time kinds: mode select, then the value when fixed. */
  function limitHtml(f, k, side) {
    var base = baseKind(f.type);
    var mode = limitMode(f, side);
    var modes = base === 'time' ? [['none', 'Sem limite'], ['fixed', 'Horário fixo']] : [['none', 'Sem limite'], ['today', 'Hoje'], ['fixed', 'Data fixa']];
    var sideName = side === 'min' ? 'Mínimo' : 'Máximo';
    var value = mode === 'fixed' && typeof f[side] === 'string' && f[side] !== 'today' ? f[side] : '';
    return '<div class="fb-limit">' +
      '<div class="field"><label for="fb-lmode-' + side + '-' + k + '">' + sideName + '</label>' +
      '<select class="input" id="fb-lmode-' + side + '-' + k + '" data-fb="limitMode" data-side="' + side + '" data-key="' + k + '">' +
      optionsHtml(modes, mode) + '</select></div>' +
      (mode === 'fixed'
        ? '<div class="field"><label for="fb-lval-' + side + '-' + k + '">' + LIMIT_VALUE_LABEL[base][side] + '</label>' +
          '<input class="input" id="fb-lval-' + side + '-' + k + '" type="' + LIMIT_INPUT[base] + '" data-fb="limitValue" data-side="' + side + '" data-key="' + k + '" value="' + esc(value) + '"></div>'
        : '') +
      slotHtml(k, side) + '</div>';
  }
  /* Regras de preenchimento (design §3): only the settings the type owns (TYPE_SETTINGS). */
  function rulesHtml(f) {
    var k = f.key;
    var base = baseKind(f.type);
    var owned = R().TYPE_SETTINGS[f.type] || [];
    var body = '';
    if (base === 'number') {
      var dec = typeof f.decimals === 'number' ? f.decimals : 2;
      var decs = [1, 2, 3, 4];
      if (decs.indexOf(dec) < 0) { decs.push(dec); }
      body = '<div class="fb-grid"><div class="field"><label for="fb-nkind-' + k + '">Tipo</label>' +
        '<select class="input" id="fb-nkind-' + k + '" data-fb="numberKind" data-key="' + k + '">' +
        optionsHtml([['integer', 'Inteiro'], ['decimal', 'Decimal']], f.numberKind === 'decimal' ? 'decimal' : 'integer') + '</select>' + slotHtml(k, 'numberKind') + '</div>' +
        (f.numberKind === 'decimal'
          ? '<div class="field"><label for="fb-dec-' + k + '">Casas decimais</label>' +
            '<select class="input" id="fb-dec-' + k + '" data-fb="decimals" data-key="' + k + '">' +
            optionsHtml(decs.map(function (d) { return [d, String(d)]; }), dec) + '</select>' + slotHtml(k, 'decimals') + '</div>'
          : '') + '</div>' +
        '<div class="fb-grid">' + numberFieldHtml(f, k, 'min', 'Mínimo') + numberFieldHtml(f, k, 'max', 'Máximo') + '</div>';
    } else if (base === 'money') {
      body = '<div class="fb-grid">' + numberFieldHtml(f, k, 'min', 'Mínimo (R$)') + numberFieldHtml(f, k, 'max', 'Máximo (R$)') + '</div>';
    } else if (base === 'text' || base === 'textarea') {
      var n = R().normalizeField(f);
      body = '<div class="fb-grid">' + lengthFieldHtml(f, k, 'min', 'Mínimo de caracteres', f.minLength) +
        lengthFieldHtml(f, k, 'max', 'Máximo de caracteres', n.maxLength) + '</div>';
    } else if (base === 'select') {
      body = '<div class="field"><label for="fb-display-' + k + '">Exibição</label>' +
        '<select class="input" id="fb-display-' + k + '" data-fb="display" data-key="' + k + '" aria-describedby="fb-display-help-' + k + '">' +
        optionsHtml([['auto', 'Automática (recomendado)'], ['radios', 'Botões de opção'], ['select', 'Lista suspensa']], f.display || 'auto') + '</select>' +
        '<p class="help" id="fb-display-help-' + k + '">Automática mostra botões até 6 opções e lista acima disso.</p>' +
        slotHtml(k, 'display') + '</div>';
    } else if (owned.indexOf('min') >= 0) {
      body = '<div class="fb-grid">' + limitHtml(f, k, 'min') + limitHtml(f, k, 'max') + '</div>';
    } else {
      return '';
    }
    /* W8-08: the region name carries the field label, so each rules section has a unique accessible name. */
    return '<section class="fb-rules" aria-label="Limites e regras: ' + esc(f.label) + '"><h3 class="fb-rules-title" id="fb-rules-h-' + k + '">Limites e regras</h3>' + body + '</section>';
  }
  /* Writes one owned setting from a rules control. Blank number/length = key removed (no limit / default). */
  function applyRuleValue(t) {
    var f = fieldByKey(ed.draft, t.getAttribute('data-key'));
    if (!f) { return false; }
    var v = t.value;
    var blank = String(v).trim() === '';
    switch (t.getAttribute('data-fb')) {
      case 'numMin': if (blank) { delete f.min; } else { f.min = Number(v); } return true;
      case 'numMax': if (blank) { delete f.max; } else { f.max = Number(v); } return true;
      case 'minLength': if (blank) { delete f.minLength; } else { f.minLength = Number(v); } return true;
      case 'maxLength': if (blank) { delete f.maxLength; } else { f.maxLength = Number(v); } return true;
      case 'decimals': f.decimals = Number(v); return true;
      case 'display': f.display = v; return true;
      case 'limitValue': f[t.getAttribute('data-side')] = v; return true;
      default: return false;
    }
  }
  /* Live checks (design §4): the card's messages and aria attributes follow checkConfig. Block = aria-invalid. */
  function syncChecks(f) {
    var card = document.querySelector('.fb-item[data-key="' + f.key + '"]');
    if (!card) { return; }
    var results = R().checkConfig(f);
    card.querySelectorAll('.fb-slot').forEach(function (slot) {
      var setting = slot.getAttribute('data-setting');
      var hits = results.filter(function (r) { return r.setting === setting; });
      slot.innerHTML = hits.map(function (r) {
        return '<p class="' + (r.level === 'block' ? 'error-msg' : 'help') + '">' + esc(r.msg) + '</p>';
      }).join('');
      slot.hidden = hits.length === 0;
      var ctrl = document.getElementById(ctrlIdOf(f, setting));
      if (!ctrl) { return; }
      if (hits.some(function (r) { return r.level === 'block'; })) { ctrl.setAttribute('aria-invalid', 'true'); }
      else { ctrl.removeAttribute('aria-invalid'); }
      var tokens = (ctrl.getAttribute('aria-describedby') || '').split(/\s+/).filter(function (x) { return x && x !== slot.id; });
      if (hits.length) { tokens.push(slot.id); }
      if (tokens.length) { ctrl.setAttribute('aria-describedby', tokens.join(' ')); }
      else { ctrl.removeAttribute('aria-describedby'); }
    });
  }
  function syncAllChecks(d) { customFields(d).forEach(syncChecks); }
  var ICON_LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" class="icon-lock"><path d="M6 10V8a6 6 0 1 1 12 0v2h1v12H5V10zm2 0h8V8a4 4 0 1 0-8 0z"/></svg>';

  function U() { return window.ProameUI; }
  function F() { return window.ProameForms; }
  function A() { return window.ProameAdmin; }
  function esc(v) { return U().esc(v); }

  /* ---------- storage (overlay on the seed) ---------- */
  function readStore(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function writeStore(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable: prototype keeps running */ }
  }
  (function applyStoredProjects() {
    readStore(KEY_TYPES, []).forEach(function (t) {
      if (!S.projectTypes.some(function (x) { return x.id === t.id; })) { S.projectTypes.push(t); }
    });
    readStore(KEY_PROJECTS, []).forEach(function (p) {
      var i = indexOfProject(p.id);
      if (i >= 0) { S.projects[i] = p; } else { S.projects.push(p); }
    });
  })();
  function indexOfProject(id) {
    for (var i = 0; i < S.projects.length; i++) { if (S.projects[i].id === id) { return i; } }
    return -1;
  }
  function persistProject(p) {
    var copy = JSON.parse(JSON.stringify(p));
    var list = readStore(KEY_PROJECTS, []).filter(function (x) { return x.id !== copy.id; });
    list.push(copy);
    writeStore(KEY_PROJECTS, list);
    var i = indexOfProject(copy.id);
    if (i >= 0) { S.projects[i] = copy; } else { S.projects.push(copy); }
  }
  function persistType(t) {
    var list = readStore(KEY_TYPES, []);
    list.push(t);
    writeStore(KEY_TYPES, list);
    S.projectTypes.push(t);
  }

  /* ---------- shared list state: skeleton, then data, empty or error (DESIGN F10; code-principles UI rules) ---------- */
  var retries = {};
  function errorHtml(id) {
    return '<div class="empty" role="alert"><p><span class="error-word">Erro:</span> Não foi possível carregar a lista. Tente de novo.</p>' +
      '<p class="mt-4"><button type="button" class="btn btn-outline" data-retry="' + id + '">Tentar de novo</button></p></div>';
  }
  /* read() returns the data (may throw); render(data) returns the list markup, including its empty state. */
  function loadList(id, read, render) {
    retries[id] = { read: read, render: render };
    var el = document.getElementById(id);
    if (!el) { return; }
    el.setAttribute('aria-busy', 'true');
    el.innerHTML = '<div class="skeleton" aria-hidden="true"><span></span><span></span><span></span></div>';
    setTimeout(function () {
      var target = document.getElementById(id);
      if (!target) { return; }
      var html;
      try { html = render(read()); } catch (e) { html = errorHtml(id); }
      target.innerHTML = html;
      target.removeAttribute('aria-busy');
    }, SKELETON_MS);
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('[data-retry]') : null;
    if (!b) { return; }
    var id = b.getAttribute('data-retry');
    if (retries[id]) { loadList(id, retries[id].read, retries[id].render); }
  });

  /* ---------- small helpers ---------- */
  function pageHead(title) {
    return '<div class="admin-head"><h1>' + esc(title) + '</h1></div>';
  }
  function fieldTypeName(type) {
    var t = R().TYPES.filter(function (x) { return x.key === type; })[0];
    return t ? t.label : type;
  }
  function cleanOptions(text) {
    return String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(function (s) { return s !== ''; });
  }
  function periodText(p) {
    return U().fmtDate(p.startsAt) + ' a ' + U().fmtDate(p.endsAt);
  }
  function megabytes(bytes) {
    return (bytes / 1048576).toFixed(1).replace('.', ',');
  }
  function snapshot(p) {
    return { title: p.title, status: p.status, fields: p.fields.map(function (f) { return { key: f.key, label: f.label, locked: !!f.locked }; }) };
  }

  /* ---------- S12 Projetos (list) ---------- */
  function renderProjetosList(main) {
    main.innerHTML = '<div class="wrap admin-page">' + pageHead('Projetos') +
      '<div class="admin-meta"><a class="btn btn-primary" href="index.html#/admin/projetos/novo">Novo projeto</a></div>' +
      '<div class="table-wrap" id="projects-list"></div></div>';
    loadList('projects-list', function () {
      return { projects: U().emptyWanted() ? [] : S.projects.slice(), signups: A().signupsAll() };
    }, function (data) {
      if (!data.projects.length) {
        return U().emptyState('Nenhum projeto criado. Crie o primeiro para abrir inscrições.',
          '<a class="btn btn-primary" href="index.html#/admin/projetos/novo">Novo projeto</a>');
      }
      return '<table class="dense reflow"><caption class="sr-only">Projetos cadastrados</caption>' +
        '<thead><tr><th scope="col">Título</th><th scope="col">Tipo</th><th scope="col">Período</th>' +
        '<th scope="col">Publicado</th><th scope="col">Inscrições</th><th scope="col"><span class="sr-only">Ações</span></th></tr></thead><tbody>' +
        data.projects.map(function (p) {
          var n = data.signups.filter(function (s) { return s.projectId === p.id; }).length;
          var pub = p.status === 'published';
          return '<tr><th scope="row" data-label="Título">' + esc(p.title) + '</th>' +
            '<td data-label="Tipo">' + esc(U().typeName(p)) + '</td>' +
            '<td data-label="Período" class="num">' + esc(periodText(p)) + '</td>' +
            '<td data-label="Publicado"><span class="chip">' + (pub ? '<span aria-hidden="true">✓</span> Publicado' : '<span aria-hidden="true">○</span> Rascunho') + '</span></td>' +
            '<td data-label="Inscrições" class="num">' + n + '</td>' +
            '<td class="act"><a class="row-btn" href="index.html#/admin/projetos/' + esc(p.id) + '">Editar<span class="sr-only"> ' + esc(p.title) + '</span></a></td></tr>';
        }).join('') + '</tbody></table>';
    });
  }

  /* ---------- S13 Projeto (editor) ---------- */
  var ed = null; /* { isNew, draft, before } for the open editor */

  function newDraft() {
    return {
      id: 'p-' + Date.now(), typeId: '', title: '', description: '', location: '', startsAt: '', endsAt: '',
      capacity: 20, signupOpen: false, status: 'draft', photos: [], fields: JSON.parse(JSON.stringify(S.baseFields))
    };
  }
  function customFields(d) { return d.fields.filter(function (f) { return !f.locked; }); }
  function fieldByKey(d, key) {
    for (var i = 0; i < d.fields.length; i++) { if (d.fields[i].key === key) { return d.fields[i]; } }
    return null;
  }
  function uniqueKey() { return 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36); }

  function typeOptionsHtml(selected) {
    return '<option value="">Escolha um tipo</option>' + S.projectTypes.map(function (t) {
      return '<option value="' + esc(t.id) + '"' + (t.id === selected ? ' selected' : '') + '>' + esc(t.name) + '</option>';
    }).join('');
  }
  /* Step 1 Informações: title, description, project type (v4 split of the former dataSection). */
  function infoSection(d) {
    return '<section class="card form-section" aria-labelledby="sec-dados"><h2 id="sec-dados" tabindex="-1">Informações do projeto</h2>' +
      '<div class="field"><label for="pj-title">Título <span class="req" aria-hidden="true">*</span></label>' +
      '<input class="input" id="pj-title" type="text" data-bind="title" value="' + esc(d.title) + '" aria-required="true"></div>' +
      '<div class="field"><label for="pj-desc">Descrição</label>' +
      '<textarea class="input" id="pj-desc" rows="5" data-bind="description" aria-describedby="pj-desc-help">' + esc(d.description) + '</textarea>' +
      '<p class="help" id="pj-desc-help">Separe os parágrafos com uma linha em branco.</p></div>' +
      '<div class="field"><label for="pj-type">Tipo de projeto <span class="req" aria-hidden="true">*</span></label>' +
      '<div class="input-row"><select class="input" id="pj-type" data-bind="typeId" aria-required="true">' + typeOptionsHtml(d.typeId) + '</select>' +
      '<button type="button" class="btn btn-outline" id="new-type" aria-haspopup="dialog">Novo tipo</button></div></div>' +
      '</section>';
  }
  /* Step 2 Datas e vagas: the period (v4 split of the former dataSection). */
  function datesSection(d) {
    return '<section class="card form-section" aria-labelledby="sec-datas"><h2 id="sec-datas" tabindex="-1">Datas do projeto</h2>' +
      '<div class="datetime-pair">' +
      '<div class="field"><label for="pj-start">Início</label><input class="input" id="pj-start" type="datetime-local" data-bind="startsAt" value="' + esc(d.startsAt) + '"></div>' +
      '<div class="field"><label for="pj-end">Fim</label><input class="input" id="pj-end" type="datetime-local" data-bind="endsAt" value="' + esc(d.endsAt) + '"></div>' +
      '</div></section>';
  }
  function photoRowHtml(p) {
    return '<li class="photo-row"><div class="field"><label for="ph-alt-' + esc(p.id) + '">Descrição da foto (texto alternativo)</label>' +
      '<input class="input" id="ph-alt-' + esc(p.id) + '" type="text" data-photo-alt="' + esc(p.id) + '" value="' + esc(p.caption) + '">' +
      (p.name ? '<p class="caption">Arquivo: ' + esc(p.name) + '</p>' : '') + '</div>' +
      '<button type="button" class="btn btn-text" data-photo-remove="' + esc(p.id) + '">Remover foto<span class="sr-only"> ' + esc(p.caption) + '</span></button></li>';
  }
  function photosSection(d) {
    return '<section class="card form-section" aria-labelledby="sec-fotos"><h2 id="sec-fotos">Fotos</h2>' +
      '<p class="caption">Cada foto pode ter até 1 MB e cada projeto, até ' + MAX_PHOTOS + ' fotos. Descreva a foto para quem usa leitor de tela.</p>' +
      '<ul class="photo-list" id="photo-list">' + d.photos.map(photoRowHtml).join('') + '</ul>' +
      '<div class="field"><label for="pj-photo">Adicionar foto (até 1 MB)</label>' +
      '<input class="input" id="pj-photo" type="file" accept="image/*" aria-describedby="e-photo"></div>' +
      '<p class="error-msg" id="e-photo" role="alert" hidden></p></section>';
  }
  function statusSection(d) {
    return '<section class="card form-section" aria-labelledby="sec-insc"><h2 id="sec-insc">Inscrições</h2>' +
      '<div class="check"><input type="checkbox" id="pj-open" data-bind="signupOpen"' + (d.signupOpen ? ' checked' : '') + '>' +
      '<label for="pj-open">Receber inscrições</label></div>' +
      '<div class="check"><input type="checkbox" id="pj-pub" data-bind="published"' + (d.status === 'published' ? ' checked' : '') + '>' +
      '<label for="pj-pub">Publicar no site</label></div></section>';
  }
  /* R4 §3.3 interval card, in order: "Início obrigatório", the rule select with its help, "Fim obrigatório". */
  function intervalCardHtml(f, k) {
    var rules = [['none', 'Sem regra'], ['lt', 'Início antes do fim (<)'], ['lte', 'Início antes ou igual ao fim (≤)'], ['eq', 'Início igual ao fim (=)']];
    var cur = f.rule || 'lt';
    var note = f.type === 'time-range'
      ? '<p class="help">Com limites de horário, um intervalo que passa da meia-noite (ex.: 22:00–06:00) não é aceito. Para isso, deixe os limites em branco e use Sem regra.</p>'
      : '';
    return '<div class="fb-interval">' +
      '<div class="check"><input type="checkbox" id="fb-sreq-' + k + '" data-fb="startRequired" data-key="' + k + '"' + (f.startRequired ? ' checked' : '') + '>' +
      '<label for="fb-sreq-' + k + '">Início obrigatório<span class="sr-only"> do campo ' + esc(f.label) + '</span></label></div>' + slotHtml(k, 'startRequired') +
      '<div class="field"><label for="fb-rule-' + k + '">Regra entre início e fim</label>' +
      '<select class="input" id="fb-rule-' + k + '" data-fb="rule" data-key="' + k + '" aria-describedby="fb-rule-help-' + k + '">' +
      rules.map(function (r) { return '<option value="' + r[0] + '"' + (r[0] === cur ? ' selected' : '') + '>' + esc(r[1]) + '</option>'; }).join('') +
      '</select>' +
      '<p class="help" id="fb-rule-help-' + k + '">' + esc('Fim depois do início é a mesma regra (<).') + '</p>' + slotHtml(k, 'rule') + '</div>' +
      '<div class="check"><input type="checkbox" id="fb-ereq-' + k + '" data-fb="endRequired" data-key="' + k + '"' + (f.endRequired ? ' checked' : '') + '>' +
      '<label for="fb-ereq-' + k + '">Fim obrigatório<span class="sr-only"> do campo ' + esc(f.label) + '</span></label></div>' + slotHtml(k, 'endRequired') +
      note + '</div>';
  }
  function builderItemHtml(f, n, total) {
    var k = f.key;
    var reqHtml = isIntervalType(f.type)
      ? intervalCardHtml(f, k)
      : '<div class="check"><input type="checkbox" id="fb-req-' + k + '" data-fb="required" data-key="' + k + '"' + (f.required ? ' checked' : '') + '>' +
        '<label for="fb-req-' + k + '">Campo obrigatório<span class="sr-only"> do campo ' + esc(f.label) + '</span></label></div>';
    /* R3-5.1: a select may offer Outro, which reveals a "Qual?" field in the form (forms.js).
       v4: "Respostas" is an inline expander, open while the field has no options yet. */
    var optsBody = f.type === 'select'
      ? '<div class="field"><label for="fb-opts-' + k + '">Opções (uma por linha)</label>' +
        '<textarea class="input" id="fb-opts-' + k + '" rows="4" data-fb="options" data-key="' + k + '">' + esc((f.options || []).join('\n')) + '</textarea>' + slotHtml(k, 'options') + '</div>' +
        '<div class="check"><input type="checkbox" id="fb-other-' + k + '" data-fb="allowOther" data-key="' + k + '"' + (f.allowOther ? ' checked' : '') + '>' +
        '<label for="fb-other-' + k + '">Incluir opção Outro (com campo Qual?)<span class="sr-only"> do campo ' + esc(f.label) + '</span></label></div>'
      : '';
    var opts = optsBody
      ? '<details class="fb-sub"' + ((f.options || []).length ? '' : ' open') + '><summary>Respostas</summary>' + optsBody + '</details>'
      : '';
    /* v4: fill rules sit under "Avançado" (plain labels); the expander is omitted when the type has no rules. */
    var rules = rulesHtml(f);
    var advanced = rules ? '<details class="fb-sub"><summary>Avançado</summary>' + rules + '</details>' : '';
    var open = ed && ed.open && ed.open[k] ? ' open' : '';
    var summaryReq = f.required ? '<span class="chip">Obrigatório</span>' : '';
    return '<li class="fb-item" data-key="' + k + '"><details class="fb-row" data-key="' + k + '"' + open + '>' +
      '<summary><span class="fb-row-label">' + esc(f.label || 'Sem nome') + '</span> <span class="fb-type">' + esc(fieldTypeName(f.type)) + '</span> ' + summaryReq +
      '<span class="sr-only"> (Campo ' + n + ' de ' + total + ')</span></summary>' +
      '<fieldset class="fb-body"><legend class="fb-legend">Campo ' + n + '</legend>' +
      '<div class="fb-grid">' +
      '<div class="field"><label for="fb-label-' + k + '">Rótulo do campo <span class="req" aria-hidden="true">*</span></label>' +
      '<input class="input" id="fb-label-' + k + '" type="text" data-fb="label" data-key="' + k + '" value="' + esc(f.label) + '">' + slotHtml(k, 'label') + '</div>' +
      '<div class="field"><label for="fb-type-' + k + '">Tipo de campo</label>' +
      '<select class="input" id="fb-type-' + k + '" data-fb="type" data-key="' + k + '">' +
      fieldTypeOptionsHtml(f.type) +
      '</select></div></div>' +
      reqHtml +
      '<div class="field"><label for="fb-help-' + k + '">Texto de ajuda (opcional)<span class="sr-only"> do campo ' + esc(f.label) + '</span></label>' +
      '<input class="input" id="fb-help-' + k + '" type="text" data-fb="help" data-key="' + k + '" value="' + esc(f.help) + '"></div>' +
      opts +
      advanced +
      '<div class="fb-actions">' +
      '<button type="button" class="btn btn-outline" id="fb-up-' + k + '" data-act="up" data-key="' + k + '"' + (n === 1 ? ' disabled' : '') + '>Subir<span class="sr-only"> campo ' + esc(f.label) + '</span></button> ' +
      '<button type="button" class="btn btn-outline" id="fb-down-' + k + '" data-act="down" data-key="' + k + '"' + (n === total ? ' disabled' : '') + '>Descer<span class="sr-only"> campo ' + esc(f.label) + '</span></button> ' +
      '<button type="button" class="btn btn-text btn-danger-text" data-act="remove" data-key="' + k + '">Remover<span class="sr-only"> campo ' + esc(f.label) + '</span></button>' +
      '</div></fieldset></details></li>';
  }
  function builderHtml(d) {
    var custom = customFields(d);
    var sources = copySources(d);
    return '<section class="card form-section" aria-labelledby="sec-builder"><h2 id="sec-builder">Campos do formulário de inscrição</h2>' +
      '<p class="caption">Nome, Endereço, Telefone e CadÚnico sempre aparecem e não podem ser removidos.</p>' +
      '<ul class="fb-list" id="fb-list" aria-label="Campos do formulário">' +
      d.fields.filter(function (f) { return f.locked; }).map(function (f) {
        return '<li class="fb-item fb-locked"><span class="fb-fixed-name">' + esc(f.label) + '</span> <span class="fb-type">' + esc(fieldTypeName(f.type)) + '</span> ' +
          '<span class="chip">' + ICON_LOCK + ' Fixo</span></li>';
      }).join('') +
      custom.map(function (f, i) { return builderItemHtml(f, i + 1, custom.length); }).join('') +
      '</ul>' +
      '<p class="mt-4"><button type="button" class="btn btn-outline" id="add-field">Adicionar campo</button> ' +
      '<button type="button" class="btn btn-outline" id="copy-fields" aria-haspopup="dialog" aria-describedby="copy-help"' + (sources.length ? '' : ' disabled') +
      '>Copiar campos de outro projeto</button></p>' +
      '<p class="help" id="copy-help">' + (sources.length ? 'Traz os campos personalizados de outro projeto. Os campos fixos não mudam.' : 'Não há outro projeto para copiar. Crie outro projeto primeiro.') + '</p></section>';
  }
  /* ---------- v4 guided steps: 1 Informações · 2 Datas e vagas · 3 Fotos · 4 Formulário · 5 Revisar e publicar ---------- */
  var STEPS = ['Informações', 'Datas e vagas', 'Fotos', 'Formulário de inscrição', 'Revisar e publicar'];
  var LAST_STEP = STEPS.length;
  /* Maps a validate() error id to the step that shows it. */
  function stepOfError(id) {
    if (id === 'pj-title' || id === 'pj-type') { return 1; }
    if (id === 'pj-end') { return 2; }
    if (id.indexOf('ph-alt-') === 0) { return 3; }
    return 4;
  }
  function markErrorSteps(errs) {
    ed.errSteps = [];
    errs.forEach(function (e) {
      var s = stepOfError(e.id);
      if (ed.errSteps.indexOf(s) < 0) { ed.errSteps.push(s); }
    });
    ed.errSteps.sort();
  }
  /* Fields with a blocking error open their card, so the error is visible and focusable. */
  function openErroredFields(errs) {
    customFields(ed.draft).forEach(function (f) {
      if (errs.some(function (e) { return e.id.indexOf(f.key) >= 0; })) { ed.open[f.key] = true; }
    });
  }
  function editorHtml() {
    return '<div class="wrap admin-page">' +
      '<nav class="breadcrumb" aria-label="Você está aqui"><ol><li><a href="index.html#/admin/projetos">Projetos</a></li>' +
      '<li aria-current="page">' + (ed.isNew ? 'Novo projeto' : 'Editar projeto') + '</li></ol></nav>' +
      pageHead(ed.isNew ? 'Novo projeto' : 'Editar projeto') +
      '<div id="form-summary" class="summary-error" tabindex="-1" hidden></div>' +
      '<form id="project-form" class="step-form" novalidate></form>' +
      '</div>';
  }
  function stepNavHtml() {
    return '<p class="step-count" id="step-count">Passo ' + ed.step + ' de ' + LAST_STEP + '</p>' +
      '<nav aria-label="Etapas do projeto"><ol class="step-list">' + STEPS.map(function (name, i) {
        var n = i + 1;
        var current = n === ed.step ? ' aria-current="step"' : '';
        var err = ed.errSteps.indexOf(n) >= 0 ? '<span class="step-err"><span aria-hidden="true">!</span><span class="sr-only"> com erros</span></span>' : '';
        return '<li><button type="button" class="step-btn" data-goto="' + n + '"' + current + '>' +
          '<span class="step-num" aria-hidden="true">' + n + '</span><span>' + esc(name) + '</span>' + err + '</button></li>';
      }).join('') + '</ol></nav>';
  }
  /* Step 5 summary: each line links back to its step; publishing itself stays in step 2 (Publicar no site). */
  function reviewHtml(d) {
    var period = d.startsAt || d.endsAt ? periodText(d) : 'Sem datas definidas';
    return '<section class="card form-section" aria-labelledby="sec-review"><h2 id="sec-review">Resumo do projeto</h2>' +
      '<dl class="review-list">' +
      '<dt>Título</dt><dd>' + esc(d.title || 'Sem título') + '</dd>' +
      '<dt>Tipo</dt><dd>' + esc(U().typeName(d)) + ' <button type="button" class="btn btn-text" data-goto="1">Alterar<span class="sr-only"> o tipo</span></button></dd>' +
      '<dt>Período</dt><dd>' + esc(period) + ' <button type="button" class="btn btn-text" data-goto="2">Alterar<span class="sr-only"> o período</span></button></dd>' +
      '<dt>Fotos</dt><dd>' + d.photos.length + ' de ' + MAX_PHOTOS + ' <button type="button" class="btn btn-text" data-goto="3">Alterar<span class="sr-only"> as fotos</span></button></dd>' +
      '<dt>Campos próprios</dt><dd>' + customFields(d).length + ' <button type="button" class="btn btn-text" data-goto="4">Alterar<span class="sr-only"> os campos</span></button></dd>' +
      '<dt>Inscrições</dt><dd>' + (d.signupOpen ? 'Abertas' : 'Fechadas') + '</dd>' +
      '<dt>Publicação</dt><dd><span class="chip">' + (d.status === 'published' ? 'Publicado no site' : 'Rascunho') + '</span></dd>' +
      '</dl>' +
      '<p class="help">Para publicar, marque “Publicar no site” na etapa 2 e clique em Salvar projeto.</p></section>';
  }
  function stepBodyHtml(d) {
    if (ed.step === 1) { return infoSection(d); }
    if (ed.step === 2) { return datesSection(d) + statusSection(d); }
    if (ed.step === 3) { return photosSection(d); }
    if (ed.step === 4) { return builderHtml(d); }
    return reviewHtml(d);
  }
  /* Step 4 gets the sticky live preview (desktop) and a "Ver prévia" sheet (mobile); step 5 gets the full preview. */
  function stepContentHtml(d) {
    var body = stepBodyHtml(d);
    if (ed.step === 4) {
      return '<button type="button" class="btn btn-outline step-preview-toggle" data-nav="preview">Ver prévia</button>' +
        '<div class="project-layout"><div class="admin-form-col step-body" tabindex="-1">' + body + '</div>' +
        '<aside class="sticky step-aside" aria-labelledby="prev-title"><section class="card form-section">' +
        '<h2 id="prev-title">Prévia do formulário</h2>' +
        '<p class="caption">É assim que o formulário aparece no site.</p>' +
        '<div class="preview-form" id="preview-body" inert></div>' +
        '</section></aside></div>';
    }
    if (ed.step === LAST_STEP) {
      return '<div class="project-layout is-single"><div class="admin-form-col step-body" tabindex="-1">' + body +
        '<details class="card form-section prev-details"><summary>Ver prévia completa do formulário</summary>' +
        '<p class="caption">É assim que o formulário aparece no site.</p>' +
        '<div class="preview-form" id="preview-body" inert></div></details></div></div>';
    }
    return '<div class="project-layout is-single"><div class="admin-form-col step-body" tabindex="-1">' + body + '</div></div>';
  }
  /* Sticky bottom bar: Anterior and Salvar rascunho are always present; Próximo becomes Salvar projeto on step 5. */
  function stepBarHtml() {
    var last = ed.step === LAST_STEP;
    return '<div class="step-bar">' +
      '<div class="step-bar-group"><button type="button" class="btn btn-outline" data-nav="prev"' + (ed.step === 1 ? ' disabled' : '') + '>Anterior</button></div>' +
      '<div class="step-bar-group"><button type="button" class="btn btn-outline" data-nav="draft">Salvar rascunho</button>' +
      (last
        ? '<button type="submit" class="btn btn-primary">Salvar projeto</button>'
        : '<button type="button" class="btn btn-primary" data-nav="next">Próximo</button>') +
      '</div></div>';
  }
  /* Rebuilds the step (nav, content, bar) inside the persistent form, so the delegated handlers stay bound. */
  function renderStep(moveFocus) {
    var form = document.getElementById('project-form');
    if (!form || !ed) { return; }
    form.innerHTML = stepNavHtml() + stepContentHtml(ed.draft) + stepBarHtml();
    renderPreview();
    if (moveFocus) {
      var target = form.querySelector('.step-body');
      if (target) { target.focus(); }
    }
  }
  /* Runs on every draft change and on each render: the card's checks and the previews stay in step. */
  function renderPreview() {
    if (!ed) { return; }
    syncAllChecks(ed.draft);
    var html = ed.draft.fields.map(function (f) { return F().fieldHtml(f); }).join('') + F().consentBlock() +
      '<button type="button" class="btn btn-primary btn-block" tabindex="-1">Enviar inscrição</button>';
    ['preview-body', 'preview-sheet-body'].forEach(function (id) {
      var host = document.getElementById(id);
      if (host) { host.innerHTML = html; }
    });
  }
  function goToStep(n) {
    if (!ed || n < 1 || n > LAST_STEP) { return; }
    ed.step = n;
    U().errorSummary(document.getElementById('form-summary'), []);
    renderStep(true);
  }
  /* Próximo: validates only the current step; errors show here, the rest is checked on save. */
  function goNext() {
    var errs = validate(ed.draft);
    markErrorSteps(errs);
    var here = errs.filter(function (e) { return stepOfError(e.id) === ed.step; });
    if (here.length) {
      openErroredFields(here);
      renderStep(false);
      U().errorSummary(document.getElementById('form-summary'), here, 'Confira os campos marcados nesta etapa.');
      return;
    }
    goToStep(ed.step + 1);
  }
  /* Mobile "Ver prévia": the same preview in a sheet. */
  function openPreviewSheet(opener) {
    var dlg = document.createElement('dialog');
    dlg.className = 'sheet';
    dlg.setAttribute('aria-labelledby', 'ps-title');
    dlg.innerHTML = '<div class="sheet-body"><h2 id="ps-title">Prévia do formulário</h2>' +
      '<p class="caption">É assim que o formulário aparece no site.</p>' +
      '<div class="preview-form" id="preview-sheet-body" inert></div></div>' +
      '<div class="sheet-actions"><button type="button" class="btn btn-outline" data-ps="close">Fechar prévia</button></div>';
    document.body.appendChild(dlg);
    dlg.addEventListener('close', function () {
      dlg.remove();
      if (opener && opener.focus) { opener.focus(); }
    });
    dlg.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-ps="close"]')) { dlg.close(); }
    });
    renderPreview();
    dlg.showModal();
  }
  /* Re-renders the builder section only; focusIds are tried in order (a disabled Subir/Descer falls back to the other). */
  function renderBuilder(focusIds) {
    var list = document.getElementById('fb-list');
    if (!list) { return; }
    list.closest('section').outerHTML = builderHtml(ed.draft);
    (Array.isArray(focusIds) ? focusIds : [focusIds]).some(function (id) {
      var el = id ? document.getElementById(id) : null;
      if (el && !el.disabled) { el.focus(); return true; }
      return false;
    });
  }
  function renderPhotos() {
    var list = document.getElementById('photo-list');
    if (list) { list.innerHTML = ed.draft.photos.map(photoRowHtml).join(''); }
  }
  function findPhoto(id) {
    for (var i = 0; i < ed.draft.photos.length; i++) { if (ed.draft.photos[i].id === id) { return ed.draft.photos[i]; } }
    return null;
  }

  /* Validation (DESIGN F5 step 7): same error-summary pattern as the public forms. */
  function validate(d) {
    var errs = [];
    if (!d.title.trim()) { errs.push({ id: 'pj-title', message: 'Preencha este campo.' }); }
    if (!d.typeId) { errs.push({ id: 'pj-type', message: 'Tipo de projeto: Escolha uma opção.' }); }
    if (d.startsAt && d.endsAt && d.endsAt <= d.startsAt) { errs.push({ id: 'pj-end', message: 'Fim: O fim deve ser depois do início.' }); }
    d.photos.forEach(function (p, i) {
      if (!String(p.caption || '').trim()) {
        errs.push({ id: 'ph-alt-' + p.id, message: 'Foto ' + (i + 1) + ': Descreva a foto para quem usa leitor de tela.' });
      }
    });
    /* Every blocking config rule (design §4, field-rules checkConfig) is a blocker; warnings do not stop the save. */
    customFields(d).forEach(function (f, i) {
      R().checkConfig(f).forEach(function (r) {
        if (r.level === 'block') { errs.push({ id: ctrlIdOf(f, r.setting), message: 'Campo ' + (i + 1) + ': ' + r.msg }); }
      });
    });
    return errs;
  }

  function auditSave(before, after, isNew) {
    var audit = A().audit;
    var t = after.title;
    audit((isNew ? 'Projeto criado: ' : 'Projeto salvo: ') + t);
    if (!isNew && before.status !== after.status) {
      audit((after.status === 'published' ? 'Projeto publicado: ' : 'Projeto despublicado: ') + t);
    }
    var beforeKeys = before.fields.map(function (f) { return f.key; });
    var afterKeys = after.fields.map(function (f) { return f.key; });
    after.fields.forEach(function (f) {
      if (beforeKeys.indexOf(f.key) < 0) { audit('Campo adicionado: ' + f.label + ' (' + t + ')'); }
    });
    before.fields.forEach(function (f) {
      if (afterKeys.indexOf(f.key) < 0) { audit('Campo removido: ' + f.label + ' (' + t + ')'); }
    });
    var kept = beforeKeys.filter(function (k) { return afterKeys.indexOf(k) >= 0; });
    var keptAfter = afterKeys.filter(function (k) { return beforeKeys.indexOf(k) >= 0; });
    if (!isNew && kept.join('|') !== keptAfter.join('|')) { audit('Campos reordenados: ' + t); }
  }

  /* Save checks every step: the first step with an error is shown, with the summary listing all errors. */
  function save(ev) {
    if (ev) { ev.preventDefault(); }
    var d = ed.draft;
    var summary = document.getElementById('form-summary');
    d.title = d.title.trim();
    d.description = d.description.trim();
    customFields(d).forEach(function (f) {
      f.label = f.label.trim();
      if (f.type === 'select') { f.options = cleanOptions((f.options || []).join('\n')); }
    });
    var errs = validate(d);
    markErrorSteps(errs);
    if (errs.length) {
      openErroredFields(errs);
      ed.step = ed.errSteps[0];
      renderStep(false);
      U().errorSummary(summary, errs, 'Não foi possível salvar. Confira os campos marcados e tente de novo.');
      return;
    }
    U().errorSummary(summary, []);
    var after = snapshot(d);
    var before = ed.before;
    var isNew = ed.isNew;
    persistProject(d);
    ed.removed = [];
    auditSave(before, after, isNew);
    U().toast(isNew ? 'Projeto criado.' : 'Projeto salvo.');
    if (isNew) {
      location.hash = '#/admin/projetos/' + d.id;
    } else {
      ed.before = after;
      ed.errSteps = [];
      renderStep(false);
    }
  }

  /* Novo tipo: one text field in a dialog; duplicate and empty names show inline errors (DESIGN F5 step 3). */
  function openNewType(opener) {
    var dlg = document.createElement('dialog');
    dlg.className = 'sheet';
    dlg.setAttribute('aria-labelledby', 'nt-title');
    dlg.innerHTML = '<form class="sheet-body" id="nt-form" novalidate>' +
      '<h2 id="nt-title">Novo tipo de projeto</h2>' +
      '<div class="field"><label for="nt-name">Nome do tipo <span class="req" aria-hidden="true">*</span></label>' +
      '<input class="input" id="nt-name" type="text" aria-describedby="nt-help nt-err">' +
      '<p class="help" id="nt-help">Exemplos: Curso, Esporte, Dança.</p>' +
      '<p class="error-msg" id="nt-err" role="alert" hidden></p></div>' +
      '<div class="sheet-actions"><button type="button" class="btn btn-outline" data-nt="cancel">Cancelar</button>' +
      '<button type="submit" class="btn btn-primary">Criar tipo</button></div></form>';
    document.body.appendChild(dlg);
    dlg.addEventListener('close', function () {
      dlg.remove();
      if (opener && opener.focus) { opener.focus(); }
    });
    dlg.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-nt="cancel"]')) { dlg.close(); }
    });
    dlg.querySelector('#nt-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var input = dlg.querySelector('#nt-name');
      var err = dlg.querySelector('#nt-err');
      var name = input.value.trim();
      var msg = '';
      if (!name) { msg = 'Informe o nome do tipo.'; }
      else if (S.projectTypes.some(function (t) { return t.name.toLowerCase() === name.toLowerCase(); })) { msg = 'Já existe um tipo com esse nome.'; }
      if (msg) {
        err.innerHTML = '<span>Erro:</span> ' + esc(msg);
        err.hidden = false;
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      var t = { id: 't-' + Date.now().toString(36), name: name };
      persistType(t);
      ed.draft.typeId = t.id;
      document.getElementById('pj-type').innerHTML = typeOptionsHtml(t.id);
      dlg.close();
    });
    dlg.showModal();
    dlg.querySelector('#nt-name').focus();
  }

  /* Builder moves and removals (DESIGN F5 step 4): keyboard-first, focus follows the moved field. */
  function moveField(key, dir) {
    var custom = customFields(ed.draft);
    var i = -1;
    custom.forEach(function (f, idx) { if (f.key === key) { i = idx; } });
    var j = i + dir;
    if (i < 0 || j < 0 || j >= custom.length) { return; }
    var tmp = custom[i]; custom[i] = custom[j]; custom[j] = tmp;
    ed.draft.fields = ed.draft.fields.filter(function (f) { return f.locked; }).concat(custom);
    var same = dir < 0 ? ['fb-up-' + key, 'fb-down-' + key] : ['fb-down-' + key, 'fb-up-' + key];
    renderBuilder(same);
    renderPreview();
  }
  function removeField(key) {
    var f = fieldByKey(ed.draft, key);
    if (!f) { return; }
    U().confirmDialog({
      danger: true,
      title: 'Remover o campo “' + (f.label || 'sem nome') + '”?',
      body: 'Quem já se inscreveu mantém as respostas dadas a este campo. As próximas inscrições não terão esse campo.',
      cancel: 'Manter campo',
      ok: 'Remover campo'
    }).then(function (ok) {
      if (!ok) { return; }
      ed.draft.fields = ed.draft.fields.filter(function (x) { return x.key !== key; });
      renderBuilder(['add-field']);
      renderPreview();
    });
  }
  function addField() {
    var fresh = { key: uniqueKey(), label: '', type: 'text', required: false, help: '', options: [], locked: false };
    ed.draft.fields.push(fresh);
    ed.open[fresh.key] = true;
    var added = customFields(ed.draft);
    renderBuilder(['fb-label-' + added[added.length - 1].key]);
    renderPreview();
  }

  /* Copy fields from another project (R2-M1..M4). Sources: every other project, same type first (R2-M2). */
  function copySources(d) {
    var others = S.projects.filter(function (p) { return p.id !== d.id; });
    var same = others.filter(function (p) { return p.typeId && p.typeId === d.typeId; });
    return same.concat(others.filter(function (p) { return same.indexOf(p) < 0; }));
  }
  function selectedSource(dlg, sources) {
    var checked = dlg.querySelector('input[name="cp-src"]:checked');
    var id = checked ? checked.value : sources[0].id;
    return sources.filter(function (p) { return p.id === id; })[0] || sources[0];
  }
  /* Copies carry label, type, required, help, options and requiredMessage; every copy gets a fresh unique key (R2-M3). */
  function copiesOf(src) {
    var taken = ed.draft.fields.map(function (f) { return f.key; });
    return customFields(src).map(function (f) {
      var c = JSON.parse(JSON.stringify(f));
      var key;
      do { key = uniqueKey(); } while (taken.indexOf(key) >= 0);
      taken.push(key);
      c.key = key;
      c.locked = false;
      return c;
    });
  }
  function copyPreview(dlg, src) {
    var fields = customFields(src);
    dlg.querySelector('#cp-preview').innerHTML = fields.map(function (f) {
      return '<li>' + esc(f.label || 'sem nome') + ' <span class="fb-type">' + esc(fieldTypeName(f.type)) + '</span>' +
        (f.required ? ' <span class="caption">Obrigatório</span>' : '') + '</li>';
    }).join('');
    dlg.querySelector('#cp-none').hidden = fields.length > 0;
    dlg.querySelectorAll('[data-cp="append"], [data-cp="replace"]').forEach(function (b) { b.disabled = fields.length === 0; });
  }
  function finishCopy(dlg, src, copies, replace) {
    var kept = replace ? ed.draft.fields.filter(function (f) { return f.locked; }) : ed.draft.fields;
    ed.draft.fields = kept.concat(copies);
    dlg.close();
    renderBuilder(['copy-fields']);
    renderPreview();
    U().toast(copies.length + (copies.length === 1 ? ' campo copiado' : ' campos copiados') + ' de “' + src.title + '”.');
  }
  function openCopyFields(opener) {
    var sources = copySources(ed.draft);
    if (!sources.length) { return; }
    var dlg = document.createElement('dialog');
    dlg.className = 'sheet';
    dlg.setAttribute('aria-labelledby', 'cp-title');
    dlg.innerHTML = '<div class="sheet-body" id="cp-form">' +
      '<h2 id="cp-title">Copiar campos de outro projeto</h2>' +
      '<p class="caption">Rótulo, tipo, obrigatório, ajuda e opções são copiados. Nome, Endereço, Telefone, CadÚnico e o consentimento não mudam.</p>' +
      '<fieldset class="field fieldset"><legend class="field-label">Projeto de origem</legend>' +
      sources.map(function (p, i) {
        var same = p.typeId && p.typeId === ed.draft.typeId ? ' <span class="chip">mesmo tipo</span>' : '';
        return '<div class="check"><input type="radio" id="cp-src-' + i + '" name="cp-src" value="' + esc(p.id) + '"' + (i === 0 ? ' checked' : '') + '>' +
          '<label for="cp-src-' + i + '">' + esc(p.title) + same + '</label></div>';
      }).join('') + '</fieldset>' +
      '<h3 id="cp-prev-title">Campos que serão copiados</h3>' +
      '<ul id="cp-preview" aria-labelledby="cp-prev-title"></ul>' +
      '<p class="caption" id="cp-none" hidden>Este projeto não tem campos próprios para copiar.</p>' +
      '<div class="sheet-actions"><button type="button" class="btn btn-outline" data-cp="cancel">Cancelar</button>' +
      '<button type="button" class="btn btn-outline" data-cp="replace">Substituir campos atuais</button>' +
      '<button type="button" class="btn btn-primary" data-cp="append">Adicionar ao final</button></div></div>';
    document.body.appendChild(dlg);
    copyPreview(dlg, sources[0]);
    dlg.addEventListener('close', function () {
      dlg.remove();
      if (opener && opener.focus) { opener.focus(); }
    });
    dlg.addEventListener('change', function (ev) {
      if (ev.target.name === 'cp-src') { copyPreview(dlg, selectedSource(dlg, sources)); }
    });
    dlg.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-cp]');
      if (!b || b.disabled) { return; }
      var act = b.getAttribute('data-cp');
      if (act === 'cancel') { dlg.close(); return; }
      var src = selectedSource(dlg, sources);
      var copies = copiesOf(src);
      if (act === 'append') { finishCopy(dlg, src, copies, false); return; }
      U().confirmDialog({
        danger: true,
        title: 'Substituir os campos atuais?',
        body: 'Os campos personalizados deste formulário serão removidos e trocados por ' + copies.length + (copies.length === 1 ? ' campo' : ' campos') +
          ' de “' + src.title + '”. Nome, Endereço, Telefone e CadÚnico não mudam.',
        cancel: 'Manter campos',
        ok: 'Substituir campos'
      }).then(function (ok) { if (ok) { finishCopy(dlg, src, copies, true); } });
    });
    dlg.showModal();
  }

  /* Photos (DESIGN F5 step 2): <= 1 MB, over-limit message, alt text, "Remover foto". */
  function onPhotoPicked(input) {
    var file = input.files && input.files[0];
    var err = document.getElementById('e-photo');
    if (!file) { return; }
    if (ed.draft.photos.length >= MAX_PHOTOS) {
      err.innerHTML = '<span>Erro:</span> Este projeto já tem ' + MAX_PHOTOS + ' fotos, que é o máximo. Remova uma foto para adicionar outra.';
      err.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.value = '';
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      err.innerHTML = '<span>Erro:</span> A foto “' + esc(file.name) + '” tem ' + megabytes(file.size) +
        ' MB e o limite é 1 MB. Escolha uma foto menor.';
      err.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.value = '';
      return;
    }
    err.textContent = '';
    err.hidden = true;
    input.removeAttribute('aria-invalid');
    ed.draft.photos.push({ id: 'ph-' + Date.now().toString(36), caption: '', name: file.name });
    input.value = '';
    renderPhotos();
    var added = ed.draft.photos[ed.draft.photos.length - 1];
    var alt = document.getElementById('ph-alt-' + added.id);
    if (alt) { alt.focus(); }
  }
  /* W3-04 (DESIGN 5.10): "Remover foto" announces "Foto removida." with a persistent "Desfazer" action in the toast.
     Removals are stacked in ed.removed; each Desfazer restores the last one, until "Salvar" resets the stack. */
  function removePhoto(id) {
    var idx = ed.draft.photos.findIndex(function (p) { return p.id === id; });
    if (idx < 0) { return; }
    var draft = ed.draft;
    var removed = ed.draft.photos.splice(idx, 1)[0];
    ed.removed.push({ photo: removed, idx: idx });
    renderPhotos();
    /* W8-01: the toast takes focus on its "Desfazer" action; focus is not moved back to #pj-photo here. */
    U().toast('Foto removida.', 0, { label: 'Desfazer', onClick: function () { undoPhotoRemoval(draft); } });
  }
  /* Restores the last removal of the draft captured at removal time; a stale draft only hides the toast. */
  function undoPhotoRemoval(draft) {
    if (!ed || ed.draft !== draft || ed.removed.length === 0) { U().hideToast(false); return; }
    var last = ed.removed.pop();
    draft.photos.splice(Math.min(last.idx, draft.photos.length), 0, last.photo);
    renderPhotos();
    if (ed.removed.length > 0) {
      U().toast('Foto restaurada.', 0, { label: 'Desfazer', onClick: function () { undoPhotoRemoval(draft); } });
    } else {
      U().toast('Foto restaurada.');
    }
  }

  /* One delegated handler per form: inputs update the draft and the preview; structural actions re-render the builder. */
  function bindEditor(form) {
    /* Enter in a step's field acts as Próximo; only the last step saves. */
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (ed.step < LAST_STEP) { goNext(); } else { save(ev); }
    });
    /* Field cards are <details>; their open state survives the re-renders the builder does. */
    form.addEventListener('toggle', function (ev) {
      var t = ev.target;
      if (t.classList && t.classList.contains('fb-row')) { ed.open[t.getAttribute('data-key')] = t.open; }
    }, true);
    form.addEventListener('input', function (ev) {
      var t = ev.target;
      if (t.getAttribute('data-fb') && applyRuleValue(t)) { renderPreview(); return; }
      if (t.hasAttribute('data-bind')) {
        var bind = t.getAttribute('data-bind');
        if (bind === 'published') { ed.draft.status = t.checked ? 'published' : 'draft'; }
        else if (bind === 'signupOpen') { ed.draft.signupOpen = t.checked; }
        else { ed.draft[bind] = t.value; }
      } else if (t.hasAttribute('data-photo-alt')) {
        var p = findPhoto(t.getAttribute('data-photo-alt'));
        if (p) { p.caption = t.value; }
      } else if (t.getAttribute('data-fb') === 'label') {
        var f1 = fieldByKey(ed.draft, t.getAttribute('data-key'));
        if (f1) { f1.label = t.value; }
      } else if (t.getAttribute('data-fb') === 'help') {
        var f2 = fieldByKey(ed.draft, t.getAttribute('data-key'));
        if (f2) { f2.help = t.value; }
      } else if (t.getAttribute('data-fb') === 'options') {
        var f3 = fieldByKey(ed.draft, t.getAttribute('data-key'));
        if (f3) { f3.options = cleanOptions(t.value); }
      } else {
        return;
      }
      renderPreview();
    });
    form.addEventListener('change', function (ev) {
      var t = ev.target;
      if (t.id === 'pj-photo') { onPhotoPicked(t); return; }
      if (t.getAttribute('data-fb') === 'limitMode') {
        var fm = fieldByKey(ed.draft, t.getAttribute('data-key'));
        var side = t.getAttribute('data-side');
        if (fm) {
          if (t.value === 'none') { delete fm[side]; }
          else if (t.value === 'today') { fm[side] = 'today'; }
          else { fm[side] = typeof fm[side] === 'string' && fm[side] !== 'today' ? fm[side] : ''; }
        }
        renderBuilder(['fb-lmode-' + side + '-' + t.getAttribute('data-key')]);
        renderPreview();
        return;
      }
      if (t.getAttribute('data-fb') === 'numberKind') {
        var fn = fieldByKey(ed.draft, t.getAttribute('data-key'));
        if (fn) { fn.numberKind = t.value; }
        renderBuilder(['fb-nkind-' + t.getAttribute('data-key')]);
        renderPreview();
        return;
      }
      if (t.getAttribute('data-fb') && applyRuleValue(t)) { renderPreview(); return; }
      if (t.getAttribute('data-fb') === 'type') {
        var f = fieldByKey(ed.draft, t.getAttribute('data-key'));
        if (f) { ed.draft.fields[ed.draft.fields.indexOf(f)] = R().switchType(f, t.value); }
        renderBuilder(['fb-type-' + t.getAttribute('data-key')]);
        renderPreview();
      } else if (t.getAttribute('data-fb') === 'startRequired' || t.getAttribute('data-fb') === 'endRequired') {
        var fi = fieldByKey(ed.draft, t.getAttribute('data-key'));
        if (fi) { fi[t.getAttribute('data-fb')] = t.checked; fi.required = R().isRequired(fi); }
        renderPreview();
      } else if (t.getAttribute('data-fb') === 'rule') {
        var fr = fieldByKey(ed.draft, t.getAttribute('data-key'));
        if (fr) { fr.rule = t.value; }
        renderPreview();
      } else if (t.getAttribute('data-fb') === 'required') {
        var f4 = fieldByKey(ed.draft, t.getAttribute('data-key'));
        if (f4) { f4.required = t.checked; }
        renderPreview();
      } else if (t.getAttribute('data-fb') === 'allowOther') {
        var f5 = fieldByKey(ed.draft, t.getAttribute('data-key'));
        if (f5) { f5.allowOther = t.checked; }
        renderPreview();
      } else if (t.getAttribute('data-bind') && t.type !== 'text') {
        var bind = t.getAttribute('data-bind');
        if (bind === 'published') { ed.draft.status = t.checked ? 'published' : 'draft'; }
        else if (bind === 'signupOpen') { ed.draft.signupOpen = t.checked; }
        else { ed.draft[bind] = t.value; }
        renderPreview();
      }
    });
    form.addEventListener('click', function (ev) {
      var t = ev.target;
      var nav = t.closest('[data-nav]');
      if (nav) {
        var step = nav.getAttribute('data-nav');
        if (step === 'next') { goNext(); }
        else if (step === 'prev') { goToStep(ed.step - 1); }
        else if (step === 'draft') { save(null); }
        else if (step === 'preview') { openPreviewSheet(nav); }
        return;
      }
      var go = t.closest('[data-goto]');
      if (go) { goToStep(Number(go.getAttribute('data-goto'))); return; }
      var act = t.closest('[data-act]');
      if (act) {
        var key = act.getAttribute('data-key');
        var a = act.getAttribute('data-act');
        if (a === 'up') { moveField(key, -1); }
        else if (a === 'down') { moveField(key, 1); }
        else if (a === 'remove') { removeField(key); }
        return;
      }
      var rm = t.closest('[data-photo-remove]');
      if (rm) { removePhoto(rm.getAttribute('data-photo-remove')); return; }
      if (t.closest('#add-field')) { addField(); return; }
      if (t.closest('#copy-fields')) { openCopyFields(t.closest('#copy-fields')); return; }
      if (t.closest('#new-type')) { openNewType(t.closest('#new-type')); }
    });
  }

  function renderEditor(main, params) {
    var id = params && params.id;
    if (id) {
      var p = S.projects[indexOfProject(id)];
      if (!p) {
        main.innerHTML = '<div class="wrap section"><h1>Projeto não encontrado</h1>' +
          '<p class="mt-3"><a href="index.html#/admin/projetos">Voltar à lista de projetos</a></p></div>';
        ed = null;
        return;
      }
      ed = { isNew: false, draft: JSON.parse(JSON.stringify(p)), before: snapshot(p), removed: [], step: 1, errSteps: [], open: {} };
    } else {
      var d = newDraft();
      ed = { isNew: true, draft: d, before: snapshot(d), removed: [], step: 1, errSteps: [], open: {} };
    }
    main.innerHTML = editorHtml();
    bindEditor(document.getElementById('project-form'));
    renderStep(false);
  }

  /* ---------- routes ---------- */
  window.ProamePages = window.ProamePages || {};
  Object.assign(window.ProamePages, {
    'admin-projetos': renderProjetosList,
    'admin-projeto-novo': renderEditor,
    'admin-projeto': renderEditor
  });
  window.ProameListState = { loadList: loadList, errorHtml: errorHtml };
})();
