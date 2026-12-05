/* PROAME v3 prototype - admin system 5c3: S16 Editais (upload with SHA-256, over-cap dialog, publish, archive,
   delete), S17 Administradores (temporary Root, last-Root guard, deactivate), S18 Configurações (Root only: SMTP,
   notifications, term versions, edital cap). DESIGN 4.1, F7-F9, F11; copy 7.9-7.10. Registers into window.ProamePages.
   Plain script, no build step. Uses window.ProameUI (app.js), window.ProameAdmin (admin-shell.js) and
   window.ProameListState (pages-admin-projects.js). At load it applies saved editais, administrators and settings,
   so every screen (public and admin) reads the same values. The PDF is stored byte-identical (base64 of the upload). */
(function () {
  'use strict';

  var S = window.PROAME_V3_SEED;
  var KEY_EDITAIS = 'proame-v4-editais';
  var KEY_ADMINS = 'proame-v4-admins';
  var KEY_SETTINGS = 'proame-v4-settings';
  /* R3-4: org-wide contact rule read by forms.js (plain string, not JSON). */
  var KEY_CONTACT_RULE = 'proame-v4-contact-rule';
  var CONTACT_OPTIONS = [
    ['either', 'Telefone ou e-mail (pelo menos um)'],
    ['phone', 'Somente telefone'],
    ['email', 'Somente e-mail'],
    ['none', 'Nenhum (o contato pode ser feito pessoalmente)']
  ];
  var MB = 1048576;
  var CAP_MIN = 1;
  var CAP_MAX = 50;
  var CAP_DEFAULT = 2;
  var SITUACAO_CODE = { 'Rascunho': 'draft', 'Publicado': 'published', 'Arquivado': 'archived' };
  var SITUACAO_NAME = { draft: 'Rascunho', published: 'Publicado', archived: 'Arquivado' };
  var MSG_NO_STORAGE = 'Não foi possível salvar neste navegador.';
  var MSG_LAST_ROOT = 'Deve haver pelo menos um Root ativo. Defina outro Root antes de alterar este.';
  var MSG_CAP = 'Informe um valor entre 1 e 50.';
  var MSG_FILTER = 'Informe um número inteiro, a partir de 0.';
  var FILTER_DEFAULT = 7;

  function U() { return window.ProameUI; }
  function A() { return window.ProameAdmin; }
  function L() { return window.ProameListState; }
  function esc(v) { return U().esc(v); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function isoDate(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function todayIso() { return isoDate(new Date()); }
  function tomorrowIso() { var d = new Date(); d.setDate(d.getDate() + 1); return isoDate(d); }
  function dateBr(iso) { return iso ? U().fmtDate(iso) : ''; }
  /* Decimal comma, as in the copy ("1,2 MB"); 1 MB = 1 048 576 bytes. */
  function capText(mb) { return String(mb).replace('.', ','); }
  /* Under 0,1 MB (102 400 bytes) the size shows in KB ("48 KB"), so a tiny PDF never reads "0,0 MB". */
  function fmtMb(bytes) {
    if (bytes < MB / 10) { return Math.max(1, Math.round(bytes / 1024)).toLocaleString('pt-BR') + ' KB'; }
    return (bytes / MB).toFixed(1).replace('.', ',') + ' MB';
  }
  function capMb() { var c = Number(S.settings.editalCapMb); return c >= CAP_MIN && c <= CAP_MAX ? c : CAP_DEFAULT; }
  /* Same rule as pages-public.js filterThreshold(): missing = 7, blank or 0 = always show. */
  function filterThresholdSetting() {
    var raw = S.settings.filterThreshold;
    if (raw === undefined || raw === null) { return FILTER_DEFAULT; }
    var n = Math.floor(Number(raw));
    return isFinite(n) && n > 0 ? n : 0;
  }
  function val(id) { var el = document.getElementById(id); return el ? String(el.value).trim() : ''; }

  /* ---------- storage: saved values are applied at load, written on every change ---------- */
  function readStore(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  /* Strict read for list loads: throws when storage is blocked or the saved value is not a list, so the list shows its error state. */
  function readListOrThrow(key, current) {
    var raw = localStorage.getItem(key);
    if (raw == null) { return current; }
    var v = JSON.parse(raw);
    if (!Array.isArray(v)) { throw new Error('invalid list'); }
    return v;
  }
  /* Returns false when the browser refuses the write (quota, private mode); callers say so. */
  function writeStore(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }
  function saveEditais(list) {
    if (!writeStore(KEY_EDITAIS, list)) { U().toast(MSG_NO_STORAGE); return false; }
    S.editais = list;
    return true;
  }
  function saveAdmins(list) {
    if (!writeStore(KEY_ADMINS, list)) { U().toast(MSG_NO_STORAGE); return false; }
    S.admins = list;
    return true;
  }
  function saveConfig() {
    return writeStore(KEY_SETTINGS, {
      settings: S.settings, smtp: S.smtp, notifications: S.notifications,
      consentVersion: S.consentVersion, termHistory: S.termHistory, termBody: S.termBody
    });
  }
  function applyStored() {
    var eds = readStore(KEY_EDITAIS, null);
    if (Array.isArray(eds)) { S.editais = eds; }
    var ads = readStore(KEY_ADMINS, null);
    if (Array.isArray(ads)) { S.admins = ads; }
    var cfg = readStore(KEY_SETTINGS, null);
    if (!cfg) { return; }
    if (cfg.settings) { Object.assign(S.settings, cfg.settings); }
    if (cfg.smtp) { Object.assign(S.smtp, cfg.smtp); }
    if (cfg.notifications) { Object.assign(S.notifications, cfg.notifications); }
    if (typeof cfg.consentVersion === 'number') { S.consentVersion = cfg.consentVersion; }
    if (Array.isArray(cfg.termHistory)) { S.termHistory = cfg.termHistory; }
    if (typeof cfg.termBody === 'string') { S.termBody = cfg.termBody; }
  }
  applyStored();

  /* ---------- shared form helpers ---------- */
  function pageHead(title, intro) {
    return '<div class="admin-head"><h1>' + esc(title) + '</h1>' + (intro ? '<p class="caption">' + esc(intro) + '</p>' : '') + '</div>';
  }
  /* Label, optional help, control, then the error line the summary links to (id e-<control id>). */
  function field(id, label, control, o) {
    o = o || {};
    return '<div class="field"><label class="field-label" for="' + id + '">' + esc(label) +
      (o.req ? ' <span class="req" aria-hidden="true">*</span>' : '') + '</label>' +
      (o.help ? '<p class="caption" id="h-' + id + '">' + esc(o.help) + '</p>' : '') +
      control + '<p class="error-msg" id="e-' + id + '" hidden></p></div>';
  }
  function describedBy(id, help) { return (help ? 'h-' + id + ' ' : '') + 'e-' + id; }
  function textInput(id, value, type, o) {
    o = o || {};
    return '<input class="input" id="' + id + '" type="' + (type || 'text') + '" value="' + esc(value) + '"' +
      ' aria-describedby="' + describedBy(id, o.help) + '"' + (o.attrs || '') + '>';
  }
  function setFieldError(id, msg) {
    var ctl = document.getElementById(id);
    var err = document.getElementById('e-' + id);
    if (ctl) { ctl.setAttribute('aria-invalid', msg ? 'true' : 'false'); }
    if (err) { err.textContent = msg || ''; err.hidden = !msg; }
  }
  function clearErrors(ids) { ids.forEach(function (id) { setFieldError(id, ''); }); }

  /* ---------- S16 Editais (DESIGN F7, F11; copy 7.9) ---------- */
  var pending = null;   /* the PDF chosen and checked, held until the form is sent: { name, size, type, sha256, buffer } */
  var chooseSeq = 0;    /* guards against a slow hash of an earlier choice overwriting a newer one */
  var EDITAL_FIELDS = ['ed-numero', 'ed-titulo', 'ed-data', 'ed-arquivo'];

  function isPdfMeta(f) { return /\.pdf$/i.test(f.name) && (f.type === '' || f.type === 'application/pdf'); }
  function sha256Hex(buffer) {
    return crypto.subtle.digest('SHA-256', buffer).then(function (d) {
      return Array.prototype.map.call(new Uint8Array(d), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    });
  }
  function toBase64(buffer) {
    var bytes = new Uint8Array(buffer);
    var bin = '';
    for (var i = 0; i < bytes.length; i += 0x8000) { bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); }
    return btoa(bin);
  }
  /* Reads the bytes once; the magic number is checked here, so a renamed file is refused as "not a PDF". */
  function readPdf(f) {
    return f.arrayBuffer().then(function (buffer) {
      var sig = String.fromCharCode.apply(null, new Uint8Array(buffer, 0, Math.min(5, buffer.byteLength)));
      if (sig !== '%PDF-') { throw new Error('not-pdf'); }
      return sha256Hex(buffer).then(function (hex) {
        return { name: f.name, size: f.size, type: 'application/pdf', sha256: hex, buffer: buffer };
      });
    });
  }
  function showHash(hex) {
    var line = document.getElementById('ed-hash');
    if (!line) { return; }
    line.textContent = hex ? 'Código de verificação (SHA-256): ' + hex.slice(0, 12) + '…' : '';
    line.hidden = !hex;
  }
  /* F7 step 2: wrong type -> inline error; over the cap -> dialog, and the file is not kept. */
  function onFileChosen(input) {
    var seq = ++chooseSeq;
    pending = null;
    showHash(null);
    setFieldError('ed-arquivo', '');
    var f = input.files && input.files[0];
    if (!f) { return; }
    if (!isPdfMeta(f)) {
      input.value = '';
      setFieldError('ed-arquivo', 'O arquivo precisa ser um PDF.');
      return;
    }
    var cap = capMb();
    if (f.size > cap * MB) {
      input.value = '';
      U().confirmDialog({
        title: 'Arquivo acima de ' + capText(cap) + ' MB',
        body: 'O arquivo “' + f.name + '” tem ' + fmtMb(f.size) + ' e o limite é ' + capText(cap) +
          ' MB. Reduza o PDF ou peça a um administrador Root para aumentar o limite em Configurações.',
        ok: 'Escolher outro arquivo', cancel: 'Fechar'
      }).then(function (again) { if (again) { input.click(); } });
      return;
    }
    readPdf(f).then(function (file) {
      if (seq !== chooseSeq) { return; }
      pending = file;
      showHash(file.sha256);
    }, function (err) {
      if (seq !== chooseSeq) { return; }
      input.value = '';
      setFieldError('ed-arquivo', err && err.message === 'not-pdf' ? 'O arquivo precisa ser um PDF.' : 'Não foi possível ler o arquivo. Escolha de novo.');
    });
  }
  function onUploadSubmit(form) {
    var numero = val('ed-numero');
    var titulo = val('ed-titulo');
    var data = val('ed-data');
    var prazo = val('ed-prazo');
    var situacao = val('ed-situacao') || 'Rascunho';
    var msgs = {
      'ed-numero': numero ? '' : 'Informe o número do edital.',
      'ed-titulo': titulo ? '' : 'Informe o título do edital.',
      'ed-data': data ? '' : 'Informe a data de publicação.',
      'ed-arquivo': pending ? '' : 'Escolha um arquivo PDF.'
    };
    var errors = [];
    EDITAL_FIELDS.forEach(function (id) {
      setFieldError(id, msgs[id]);
      if (msgs[id]) { errors.push({ id: id, message: msgs[id] }); }
    });
    U().errorSummary(document.getElementById('ed-summary'), errors, 'Não foi possível salvar. Confira os campos marcados e tente de novo.');
    if (errors.length) { return; }
    var status = SITUACAO_CODE[situacao] || 'draft';
    var record = {
      id: 'ed-' + Date.now().toString(36), number: numero, title: titulo, date: data, deadline: prazo,
      status: status, fileName: pending.name, fileSize: pending.size, sha256: pending.sha256,
      dataUrl: 'data:application/pdf;base64,' + toBase64(pending.buffer)
    };
    if (!saveEditais(S.editais.concat([record]))) {
      U().errorSummary(document.getElementById('ed-summary'), [{ id: 'ed-arquivo', message: 'Não foi possível guardar este arquivo neste navegador. Escolha um PDF menor.' }]);
      return;
    }
    A().audit('Edital enviado: ' + numero);
    pending = null;
    form.reset();
    showHash(null);
    clearErrors(EDITAL_FIELDS);
    U().errorSummary(document.getElementById('ed-summary'), []);
    renderEditaisList();
    U().toast(status === 'published' ? 'Edital enviado e publicado no site.' : 'Edital enviado. Ele ainda não está publicado.');
  }

  function editaisSorted() {
    return S.editais.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  }
  function editalRow(e) {
    var fileCell = e.fileName
      ? esc(e.fileName) + (e.fileSize ? ' · ' + fmtMb(e.fileSize) : '') +
        (e.sha256 ? '<br><span class="sys-meta hash-line">SHA-256 ' + esc(e.sha256.slice(0, 12)) + '…</span>' : '')
      : '<span class="sys-meta">Sem arquivo</span>';
    var label = esc(e.title);
    /* v4: one state control per edital (the Situação select); publish and archive are both set there */
    var statusSelect = '<select class="input" data-status="' + esc(e.id) + '" aria-label="Situação: ' + label + '">' +
      ['draft', 'published', 'archived'].map(function (s) {
        return '<option value="' + s + '"' + (s === e.status ? ' selected' : '') + '>' + SITUACAO_NAME[s] + '</option>';
      }).join('') + '</select>';
    var actions = '<div class="sys-inline">' +
      '<button type="button" class="row-btn btn-danger-text" data-delete="' + esc(e.id) + '">Excluir<span class="sr-only"> ' + label + '</span></button></div>';
    return '<tr data-id="' + esc(e.id) + '">' +
      '<td class="name" data-label="Número">' + esc(e.number) + '</td>' +
      '<td data-label="Título">' + label + '</td>' +
      '<td class="col-opt num" data-label="Publicado em">' + esc(dateBr(e.date)) + '</td>' +
      '<td class="col-opt num" data-label="Prazo">' + (e.deadline ? esc(dateBr(e.deadline)) : '—') + '</td>' +
      '<td data-label="Situação">' + statusSelect + '</td>' +
      '<td data-label="Arquivo">' + fileCell + '</td>' +
      '<td class="act">' + actions + '</td></tr>';
  }
  function editaisTable() {
    if (!S.editais.length || U().emptyWanted()) {
      return U().emptyState('Nenhum edital enviado. Envie o primeiro PDF acima.',
        '<button type="button" class="btn btn-primary" data-focus-upload>Enviar PDF</button>');
    }
    return '<table class="dense reflow"><caption class="sr-only">Editais enviados</caption>' +
      '<thead><tr><th scope="col">Número</th><th scope="col">Título</th><th scope="col" class="col-opt">Publicado em</th>' +
      '<th scope="col" class="col-opt">Prazo</th><th scope="col">Situação</th><th scope="col">Arquivo</th>' +
      '<th scope="col"><span class="sr-only">Ações</span></th></tr></thead><tbody>' +
      editaisSorted().map(editalRow).join('') + '</tbody></table>';
  }
  function updateEditaisCount() {
    var count = document.getElementById('ed-count');
    if (count) { count.textContent = S.editais.length + (S.editais.length === 1 ? ' edital' : ' editais'); }
  }
  function renderEditaisList() {
    var host = document.getElementById('ed-list');
    if (!host) { return; }
    updateEditaisCount();
    host.innerHTML = editaisTable();
  }
  function findEdital(id) { return S.editais.filter(function (x) { return x.id === id; })[0] || null; }
  function setEditalStatus(id, status) {
    var list = S.editais.map(function (x) { return x.id === id ? Object.assign({}, x, { status: status }) : x; });
    return saveEditais(list);
  }
  /* v4: the Situação select is the only state control; it sets draft, published or archived */
  function changeStatus(select) {
    var e = findEdital(select.getAttribute('data-status'));
    var next = select.value;
    if (!e || e.status === next) { return; }
    if (!setEditalStatus(e.id, next)) { select.value = e.status; return; }
    A().audit('Edital ' + e.number + ': situação alterada para ' + SITUACAO_NAME[next]);
    renderEditaisList();
    U().toast(next === 'published' ? 'Edital publicado no site.' : (next === 'archived' ? 'Edital arquivado. Ele saiu do site.' : 'Edital voltou para rascunho.'));
  }
  function deleteEdital(id) {
    var e = findEdital(id);
    if (!e) { return; }
    U().confirmDialog({
      title: 'Excluir o edital “' + e.title + '”?',
      body: 'Ele sai do site e ninguém mais poderá baixar. Esta ação não pode ser desfeita.',
      ok: 'Excluir edital', cancel: 'Manter edital', danger: true
    }).then(function (accepted) {
      if (!accepted) { return; }
      if (!saveEditais(S.editais.filter(function (x) { return x.id !== id; }))) { return; }
      A().audit('Edital excluído: ' + e.number);
      renderEditaisList();
      U().toast('Edital excluído.');
    });
  }

  function renderEditais(main) {
    pending = null;
    var cap = capMb();
    main.innerHTML = '<div class="wrap admin-page">' +
      pageHead('Editais', 'Editais em PDF para a Transparência. Arquivos acima do limite são recusados.') +
      '<section class="card" aria-labelledby="ed-new-title"><h2 id="ed-new-title">Enviar edital</h2>' +
      '<div id="ed-summary" tabindex="-1" hidden></div>' +
      '<form id="ed-form" novalidate>' +
        field('ed-numero', 'Número', textInput('ed-numero', '', 'text', { attrs: ' placeholder="Ex.: 004/2026" required', help: false }), { req: true }) +
        field('ed-titulo', 'Título do edital', textInput('ed-titulo', '', 'text', { attrs: ' required' }), { req: true }) +
        field('ed-data', 'Data de publicação', textInput('ed-data', '', 'date', { attrs: ' required' }), { req: true }) +
        field('ed-prazo', 'Prazo (opcional)', textInput('ed-prazo', '', 'date')) +
        field('ed-situacao', 'Situação', '<select class="input" id="ed-situacao" aria-describedby="e-ed-situacao">' +
          situacaoOptions('Rascunho') + '</select>') +
        field('ed-arquivo', 'Arquivo PDF',
          '<input class="file-input" type="file" id="ed-arquivo" accept="application/pdf,.pdf" required aria-describedby="' + describedBy('ed-arquivo', true) + '">',
          { req: true, help: 'Somente PDF, até ' + capText(cap) + ' MB. O arquivo é publicado exatamente como você enviou, sem compressão.' }) +
        '<p class="caption hash-line" id="ed-hash" hidden></p>' +
        '<div class="form-actions"><button type="submit" class="btn btn-primary">Enviar edital</button></div>' +
      '</form></section>' +
      '<section class="sys-section" aria-labelledby="ed-list-title"><h2 id="ed-list-title">Editais enviados</h2>' +
      '<p class="count-line" id="ed-count" aria-live="polite"></p>' +
      '<div class="table-wrap" id="ed-list"></div></section></div>';

    var root = main.firstElementChild;
    root.addEventListener('change', function (ev) {
      if (ev.target.id === 'ed-arquivo') { onFileChosen(ev.target); return; }
      if (ev.target.hasAttribute('data-status')) { changeStatus(ev.target); }
    });
    root.addEventListener('click', function (ev) {
      var t = ev.target;
      if (t.closest('[data-focus-upload]')) { document.getElementById('ed-arquivo').focus(); return; }
      var del = t.closest('[data-delete]');
      if (del) { deleteEdital(del.getAttribute('data-delete')); }
    });
    root.querySelector('#ed-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      onUploadSubmit(ev.target);
    });
    L().loadList('ed-list', function () { S.editais = readListOrThrow(KEY_EDITAIS, S.editais); return S.editais; }, function () {
      updateEditaisCount();
      return editaisTable();
    });
  }
  function situacaoOptions(selected) {
    return ['Rascunho', 'Publicado', 'Arquivado'].map(function (s) {
      return '<option' + (s === selected ? ' selected' : '') + '>' + esc(s) + '</option>';
    }).join('');
  }

  /* ---------- S17 Administradores (DESIGN F8, F11; copy 7.10) ---------- */
  /* Root is effective while the temporary date has not passed (rootUntil empty = permanent). */
  function isRoot(a) { return a.role === 'Root' && (!a.rootUntil || a.rootUntil >= todayIso()); }
  function activeRoots() { return S.admins.filter(function (a) { return a.active && isRoot(a); }); }
  function findAdmin(id) { return S.admins.filter(function (a) { return a.id === id; })[0] || null; }
  function sessionAdmin() { var s = A().session(); return s ? findAdmin(s.id) : null; }
  function isRootSession() { var a = sessionAdmin(); return a ? isRoot(a) : false; }
  /* True when changing this administrator would leave no active Root. */
  function isLastRoot(a) { return a.active && isRoot(a) && activeRoots().length <= 1; }
  function setAdmin(id, patch) {
    return saveAdmins(S.admins.map(function (a) { return a.id === id ? Object.assign({}, a, patch) : a; }));
  }

  function adminRow(a) {
    var root = isRoot(a);
    var tf = a.twoFactor ? '<span aria-hidden="true">✓</span> Ativa' : '<span aria-hidden="true">✕</span> Inativa';
    var sit = a.active ? '<span class="chip">Ativo</span>' : '<span class="chip">Inativo</span>';
    var label = esc(a.name);
    var actions = '<div class="sys-inline">' +
      (a.active
        ? '<button type="button" class="row-btn" data-deactivate="' + esc(a.id) + '">Desativar<span class="sr-only"> ' + label + '</span></button>'
        : '<button type="button" class="row-btn" data-reactivate="' + esc(a.id) + '">Reativar<span class="sr-only"> ' + label + '</span></button>') +
      (a.rootUntil ? '<button type="button" class="row-btn" data-end-root="' + esc(a.id) + '">Remover Root temporário<span class="sr-only"> de ' + label + '</span></button>' : '') +
      '</div>';
    return '<tr data-id="' + esc(a.id) + '">' +
      '<td class="name" data-label="Nome">' + label + '</td>' +
      '<td data-label="Perfil"><span class="chip">' + (root ? 'Root' : 'Admin') + '</span></td>' +
      '<td data-label="Duas etapas">' + tf + '</td>' +
      '<td data-label="Situação">' + sit + '</td>' +
      '<td class="col-opt num" data-label="Último acesso">' + esc(dateBr(a.lastAccess)) + '</td>' +
      '<td class="col-opt num" data-label="Root até">' + (a.rootUntil && root ? esc(dateBr(a.rootUntil)) : '—') + '</td>' +
      '<td class="act">' + actions + '</td></tr>';
  }
  function adminsTable() {
    return '<table class="dense reflow"><caption class="sr-only">Administradores</caption>' +
      '<thead><tr><th scope="col">Nome</th><th scope="col">Perfil</th><th scope="col">Duas etapas</th>' +
      '<th scope="col">Situação</th><th scope="col" class="col-opt">Último acesso</th><th scope="col" class="col-opt">Root até</th>' +
      '<th scope="col"><span class="sr-only">Ações</span></th></tr></thead><tbody>' +
      S.admins.map(adminRow).join('') + '</tbody></table>';
  }
  function renderAdminWarning() {
    var host = document.getElementById('adm-warning');
    if (!host) { return; }
    var n = activeRoots().length;
    host.innerHTML = n < 2
      ? '<div class="alert-warn" role="status"><span class="alert-icon" aria-hidden="true">!</span><p>Há só um Root ativo. Recomendamos ter pelo menos dois, para não perder o acesso.</p></div>'
      : '';
  }
  function showAdminError(msg) {
    var p = document.getElementById('adm-error');
    if (!p) { return; }
    p.textContent = msg || '';
    p.hidden = !msg;
  }
  function renderAdmins() {
    var host = document.getElementById('adm-list');
    if (host) { host.innerHTML = adminsTable(); }
    renderAdminWarning();
  }
  function deactivateAdmin(id) {
    var a = findAdmin(id);
    if (!a) { return; }
    if (isLastRoot(a)) { showAdminError(MSG_LAST_ROOT); return; }
    U().confirmDialog({
      title: 'Desativar ' + a.name + '?',
      body: 'A pessoa não consegue mais entrar. Você pode reativar depois.',
      ok: 'Desativar', cancel: 'Manter ativo', danger: true
    }).then(function (accepted) {
      if (!accepted || !setAdmin(id, { active: false })) { return; }
      A().audit('Administrador desativado: ' + a.name);
      showAdminError('');
      renderAdmins();
      U().toast('Administrador desativado.');
    });
  }
  function reactivateAdmin(id) {
    var a = findAdmin(id);
    if (!a || !setAdmin(id, { active: true })) { return; }
    A().audit('Administrador reativado: ' + a.name);
    renderAdmins();
    U().toast('Administrador reativado.');
  }
  function endTempRoot(id) {
    var a = findAdmin(id);
    if (!a) { return; }
    if (isLastRoot(a)) { showAdminError(MSG_LAST_ROOT); return; }
    if (!setAdmin(id, { role: 'Admin', rootUntil: '' })) { return; }
    A().audit('Root temporário removido: ' + a.name);
    showAdminError('');
    renderAdmins();
    U().toast('Acesso Root temporário removido.');
  }
  /* F8 step 2: a native dialog in the sheet style (same pattern as S14). Date must be after today. */
  function openTempRoot(opener) {
    var candidates = S.admins.filter(function (a) { return a.active && !isRoot(a); });
    var opts = candidates.length
      ? candidates.map(function (a) { return '<option value="' + esc(a.id) + '">' + esc(a.name) + '</option>'; }).join('')
      : '<option value="">Nenhum administrador disponível</option>';
    var dlg = document.createElement('dialog');
    dlg.className = 'sheet';
    dlg.setAttribute('aria-labelledby', 'tr-title');
    dlg.innerHTML = '<form class="sheet-form" id="tr-form" novalidate><div class="sheet-body">' +
      '<h2 id="tr-title">Acesso Root temporário</h2>' +
      '<p>Root controla tudo, inclusive Configurações. O acesso volta ao normal na data escolhida.</p>' +
      field('tr-admin', 'Administrador', '<select class="input" id="tr-admin" aria-describedby="e-tr-admin">' + opts + '</select>', { req: true }) +
      field('tr-until', 'Até quando', textInput('tr-until', '', 'date', { attrs: ' min="' + tomorrowIso() + '" required' }), { req: true }) +
      '</div><div class="sheet-actions"><button type="button" class="btn btn-outline" data-close="1">Cancelar</button>' +
      '<button type="submit" class="btn btn-primary">Conceder acesso</button></div></form>';
    document.body.appendChild(dlg);
    dlg.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-close]')) { dlg.close(); }
    });
    dlg.querySelector('#tr-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var adminId = val('tr-admin');
      var until = val('tr-until');
      var msgA = adminId ? '' : 'Escolha um administrador.';
      var msgU = until > todayIso() ? '' : 'Escolha uma data futura.';
      setFieldError('tr-admin', msgA);
      setFieldError('tr-until', msgU);
      if (msgA || msgU) { (msgA ? dlg.querySelector('#tr-admin') : dlg.querySelector('#tr-until')).focus(); return; }
      var a = findAdmin(adminId);
      if (!a || !setAdmin(adminId, { role: 'Root', rootUntil: until })) { return; }
      A().audit('Acesso Root temporário concedido a ' + a.name + ' até ' + dateBr(until));
      dlg.close();
      renderAdmins();
      U().toast('Acesso Root temporário concedido.');
    });
    dlg.addEventListener('close', function () {
      dlg.remove();
      if (opener && opener.focus) { opener.focus(); }
    });
    dlg.showModal();
    dlg.querySelector('#tr-admin').focus();
  }

  function renderAdministradores(main) {
    main.innerHTML = '<div class="wrap admin-page">' +
      pageHead('Administradores', 'Quem acessa a área do administrador e qual é o papel de cada pessoa.') +
      '<div id="adm-warning"></div>' +
      '<p class="error-msg" id="adm-error" role="alert" hidden></p>' +
      '<div class="sys-inline mt-4"><button type="button" class="btn btn-outline" id="adm-temp">Dar acesso Root temporário</button></div>' +
      '<div class="table-wrap mt-4" id="adm-list"></div></div>';
    var root = main.firstElementChild;
    root.addEventListener('click', function (ev) {
      var t = ev.target;
      if (t.closest('#adm-temp')) { openTempRoot(t.closest('#adm-temp')); return; }
      var b = t.closest('[data-deactivate],[data-reactivate],[data-end-root]');
      if (!b) { return; }
      if (b.hasAttribute('data-deactivate')) { deactivateAdmin(b.getAttribute('data-deactivate')); }
      else if (b.hasAttribute('data-reactivate')) { reactivateAdmin(b.getAttribute('data-reactivate')); }
      else { endTempRoot(b.getAttribute('data-end-root')); }
    });
    L().loadList('adm-list', function () { S.admins = readListOrThrow(KEY_ADMINS, S.admins); return S.admins; }, function () {
      renderAdminWarning();
      return adminsTable();
    });
  }

  /* ---------- S18 Configurações (DESIGN F9, F11; copy 7.10). Root edits; other administrators read only. ---------- */
  var mainRef = null;

  function readOnlySettings() {
    var n = S.notifications;
    return '<div class="alert-info" role="note"><span class="alert-icon" aria-hidden="true">i</span>' +
      '<p>Somente administradores Root podem alterar as configurações.</p></div>' +
      '<section class="sys-section"><h2>E-mail (SMTP)</h2><dl class="kv">' +
      '<div><dt>Servidor</dt><dd>' + esc(S.smtp.host) + '</dd></div>' +
      '<div><dt>Porta</dt><dd>' + esc(S.smtp.port) + '</dd></div>' +
      '<div><dt>Usuário</dt><dd>' + esc(S.smtp.user) + '</dd></div>' +
      '<div><dt>Remetente</dt><dd>' + esc(S.smtp.from) + '</dd></div></dl></section>' +
      '<section class="sys-section"><h2>Notificações</h2><ul class="ruled">' +
      '<li>Nova inscrição: ' + (n.newSignup ? 'sim' : 'não') + '</li>' +
      '<li>Nova oferta de colaboração: ' + (n.newOffer ? 'sim' : 'não') + '</li>' +
      '<li>Novo edital: ' + (n.newEdital ? 'sim' : 'não') + '</li></ul></section>' +
      '<section class="sys-section"><h2>Editais</h2><p>Tamanho máximo do PDF: ' + esc(capText(capMb())) + ' MB</p></section>' +
      termSection(true);
  }
  function termSection(readOnly) {
    var history = S.termHistory.slice().sort(function (a, b) { return b.version - a.version; }).map(function (v) {
      return '<li>Versão ' + esc(v.version) + ', ' + esc(dateBr(v.date)) + ': ' + esc(v.note) + '</li>';
    }).join('');
    var body = readOnly
      ? '<p class="sys-meta">Texto em vigor, versão ' + esc(S.consentVersion) + ':</p><p>' + esc(S.termBody) + '</p>'
      : '<div class="field"><label class="field-label" for="cfg-term">Texto do termo</label>' +
        '<p class="caption" id="h-cfg-term">Cada edição cria uma nova versão. Inscrições antigas continuam ligadas à versão em que foram aceitas.</p>' +
        '<textarea class="input" id="cfg-term" rows="6" aria-describedby="h-cfg-term e-cfg-term">' + esc(S.termBody) + '</textarea>' +
        '<p class="error-msg" id="e-cfg-term" hidden></p></div>' +
        '<div class="sys-inline"><button type="button" class="btn btn-outline" id="cfg-term-publish">Publicar nova versão</button></div>';
    return '<section class="sys-section" aria-labelledby="term-title"><h2 id="term-title">Termo de uso dos dados pessoais</h2>' +
      '<p class="alert-warn" role="note"><span class="alert-icon" aria-hidden="true">!</span><span>Aviso: texto pendente de revisão jurídica. O advogado do PROAME precisa revisar este texto antes do lançamento.</span></p>' +
      body +'<ul class="ruled mt-4" aria-label="Histórico de versões">' + history + '</ul></section>';
  }
  /* R3-4 setting: a missing or unreadable value means the default "either". */
  function contactRuleSetting() {
    var v = null;
    try { v = window.localStorage.getItem(KEY_CONTACT_RULE); } catch (e) { v = null; }
    return CONTACT_OPTIONS.some(function (o) { return o[0] === v; }) ? v : 'either';
  }
  function saveContactRule(value) {
    try { window.localStorage.setItem(KEY_CONTACT_RULE, value); return true; } catch (e) { return false; }
  }
  function smtpAndSettingsForm() {
    var n = S.notifications;
    var switchRow = function (id, label, on) {
      return '<label class="switch"><input type="checkbox" role="switch" id="' + id + '"' + (on ? ' checked' : '') + '>' +
        '<span class="switch-label">' + esc(label) + '</span></label>';
    };
    return '<form id="cfg-form" novalidate>' +
      '<section class="sys-section" aria-labelledby="smtp-title"><h2 id="smtp-title">E-mail (SMTP)</h2>' +
        field('cfg-smtp-host', 'Servidor', textInput('cfg-smtp-host', S.smtp.host)) +
        field('cfg-smtp-port', 'Porta', textInput('cfg-smtp-port', S.smtp.port, 'number')) +
        field('cfg-smtp-user', 'Usuário', textInput('cfg-smtp-user', S.smtp.user)) +
        field('cfg-smtp-pass', 'Senha', textInput('cfg-smtp-pass', '', 'password', { attrs: ' placeholder="Senha já salva. Deixe em branco para manter." autocomplete="new-password"' })) +
        field('cfg-smtp-from', 'Remetente', textInput('cfg-smtp-from', S.smtp.from)) +
        '<div class="sys-inline"><button type="button" class="btn btn-outline" id="cfg-test">Enviar e-mail de teste</button></div>' +
      '</section>' +
      '<section class="sys-section" aria-labelledby="notif-title"><h2 id="notif-title">Notificações</h2>' +
        '<fieldset class="switch-group"><legend class="sys-meta">Avisar por e-mail quando houver:</legend>' +
        switchRow('cfg-n-signup', 'nova inscrição', n.newSignup) +
        switchRow('cfg-n-offer', 'nova oferta de colaboração', n.newOffer) +
        switchRow('cfg-n-edital', 'novo edital', n.newEdital) +
        '</fieldset></section>' +
      '<section class="sys-section" aria-labelledby="cap-title"><h2 id="cap-title">Editais</h2>' +
        '<div class="sys-cap">' + field('cfg-cap', 'Tamanho máximo do PDF (MB)',
          textInput('cfg-cap', capText(capMb()), 'text', { help: true, attrs: ' inputmode="decimal" required' }), { help: 'Valor entre 1 e 50.', req: true }) +
        '</div></section>' +
      '<section class="sys-section" aria-labelledby="filter-title"><h2 id="filter-title">Projetos públicos</h2>' +
        '<div class="sys-cap">' + field('cfg-filter', 'Mostrar filtros a partir de N projetos',
          textInput('cfg-filter', String(filterThresholdSetting()), 'number', { help: true, attrs: ' min="0" step="1" inputmode="numeric"' }), { help: 'Use 0 para mostrar os filtros sempre.' }) +
        '</div></section>' +
      '<section class="sys-section" aria-labelledby="forms-title"><h2 id="forms-title">Formulários</h2>' +
        '<fieldset class="switch-group"><legend class="field-label">Contato exigido nos formulários</legend>' +
        CONTACT_OPTIONS.map(function (o) {
          return '<div class="radio-row"><input type="radio" name="cfg-contact" id="cfg-contact-' + o[0] + '" value="' + o[0] + '"' +
            (contactRuleSetting() === o[0] ? ' checked' : '') + '><label for="cfg-contact-' + o[0] + '">' + esc(o[1]) + '</label></div>';
        }).join('') +
        '</fieldset></section>' +
      '<div id="cfg-summary" tabindex="-1" hidden></div>' +
      '<div class="form-actions"><button type="submit" class="btn btn-primary">Salvar configurações</button></div>' +
      '</form>';
  }
  function renderConfiguracoes(main) {
    mainRef = main;
    var root = isRootSession();
    main.innerHTML = '<div class="wrap admin-page">' +
      pageHead('Configurações', root ? 'Alterações valem para o site público e para a área do administrador.' : '') +
      (root ? smtpAndSettingsForm() + termSection(false) + restoreSection() : readOnlySettings()) +
      '</div>';
    if (!root) { return; }
    var restoreBtn = main.querySelector('#restore');
    if (restoreBtn) { restoreBtn.addEventListener('click', function () { confirmRestore(main); }); }
    var form = main.querySelector('#cfg-form');
    form.addEventListener('submit', function (ev) { ev.preventDefault(); saveSettings(); });
    main.querySelector('#cfg-test').addEventListener('click', function () {
      U().toast('E-mail de teste simulado. Nada foi enviado neste protótipo.');
    });
    main.querySelector('#cfg-term-publish').addEventListener('click', publishTerm);
  }
  /* F9 step 2 (cap 1 to 50, validated here and the dialog in S16 reads the saved value). Password is not kept, only a flag. */
  function saveSettings() {
    var raw = val('cfg-cap');
    var cap = Number(raw.replace(',', '.'));
    var capOk = raw !== '' && isFinite(cap) && cap >= CAP_MIN && cap <= CAP_MAX;
    var rawFilter = val('cfg-filter');
    var threshold = rawFilter === '' ? 0 : Number(rawFilter);
    var filterOk = rawFilter === '' || (isFinite(threshold) && threshold >= 0 && Math.floor(threshold) === threshold);
    setFieldError('cfg-cap', capOk ? '' : MSG_CAP);
    setFieldError('cfg-filter', filterOk ? '' : MSG_FILTER);
    var errors = [];
    if (!capOk) { errors.push({ id: 'cfg-cap', message: MSG_CAP }); }
    if (!filterOk) { errors.push({ id: 'cfg-filter', message: MSG_FILTER }); }
    U().errorSummary(document.getElementById('cfg-summary'), errors, 'Não foi possível salvar. Confira os campos marcados e tente de novo.');
    if (errors.length) { document.getElementById(errors[0].id).focus(); return; }
    var pass = val('cfg-smtp-pass');
    S.smtp = {
      host: val('cfg-smtp-host'), port: val('cfg-smtp-port'), user: val('cfg-smtp-user'),
      from: val('cfg-smtp-from'), passwordSet: S.smtp.passwordSet || pass !== ''
    };
    S.notifications = {
      newSignup: document.getElementById('cfg-n-signup').checked,
      newOffer: document.getElementById('cfg-n-offer').checked,
      newEdital: document.getElementById('cfg-n-edital').checked
    };
    S.settings.editalCapMb = cap;
    S.settings.filterThreshold = threshold;
    if (!saveConfig()) { U().toast(MSG_NO_STORAGE); return; }
    var contactChoice = document.querySelector('input[name="cfg-contact"]:checked');
    if (contactChoice && !saveContactRule(contactChoice.value)) { U().toast(MSG_NO_STORAGE); return; }
    A().audit('Configurações salvas (limite de PDF de ' + capText(cap) + ' MB)');
    U().toast('Configurações salvas.');
  }
  /* F9 step 3: appends to termHistory and bumps consentVersion; signups keep the version they accepted. */
  function publishTerm() {
    var area = document.getElementById('cfg-term');
    var body = area ? area.value.trim() : '';
    setFieldError('cfg-term', body ? '' : 'Escreva o texto do termo antes de publicar.');
    if (!body) { area.focus(); return; }
    var next = nextTermVersion();
    U().confirmDialog({
      title: 'Publicar a versão ' + next + ' do termo?',
      body: 'As próximas inscrições passam a aceitar este texto. As inscrições antigas continuam ligadas à versão em que foram aceitas.',
      ok: 'Publicar versão', cancel: 'Voltar à edição'
    }).then(function (accepted) {
      if (!accepted) { return; }
      var version = nextTermVersion();
      S.termHistory = S.termHistory.concat([{ version: version, date: todayIso(), note: 'Texto do termo atualizado.' }]);
      S.consentVersion = version;
      S.termBody = body;
      if (!saveConfig()) { U().toast(MSG_NO_STORAGE); return; }
      A().audit('Termo de uso dos dados publicado: versão ' + version);
      U().toast('Nova versão do termo publicada.');
      renderConfiguracoes(mainRef);
    });
  }
  function nextTermVersion() {
    return Math.max.apply(null, [S.consentVersion].concat(S.termHistory.map(function (v) { return v.version; }))) + 1;
  }

  /* v4: "Restaurar dados de exemplo" is reviewer-only chrome (?revisao=1), moved here from the Painel dashboard */
  function restoreSection() {
    if (!(window.proameReviewMode && window.proameReviewMode())) { return ''; }
    return '<section class="card mt-5" aria-labelledby="restore-title"><h2 id="restore-title">Dados de exemplo</h2>' +
      '<p class="mt-2">Restaura o conteúdo de exemplo neste navegador.</p>' +
      '<div class="mt-4"><button type="button" class="btn btn-outline" id="restore">Restaurar dados de exemplo</button></div></section>';
  }
  function confirmRestore(main) {
    U().confirmDialog({
      title: 'Restaurar dados de exemplo?',
      body: 'Isso apaga o que você mudou neste navegador e volta aos dados de exemplo.',
      ok: 'Restaurar dados', cancel: 'Manter meus dados', danger: true
    }).then(function (accepted) {
      if (!accepted) { return; }
      A().restoreSample();
      U().toast('Dados de exemplo restaurados.');
      renderConfiguracoes(main);
      // focus returns to the restore button after the dialog; re-render replaced it, so focus the new one
      main.querySelector('#restore').focus();
    });
  }

  /* ---------- registration (router table names) ---------- */
  window.ProamePages = window.ProamePages || {};
  Object.assign(window.ProamePages, {
    'admin-editais': renderEditais,
    'admin-administradores': renderAdministradores,
    'admin-configuracoes': renderConfiguracoes
  });
})();
