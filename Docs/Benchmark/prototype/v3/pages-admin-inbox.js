/* PROAME v3 prototype - admin inbox 5c2: S14 Inscrições (filters, masked CadÚnico, reveal logged to audit,
   detail dialog with status save, CSV) and S15 Ofertas (DESIGN 4.1, F6, F11; copy 7.8). Registers into window.ProamePages.
   Plain script, no build step. Uses window.ProameUI (app.js), window.ProameAdmin (admin-shell.js) and
   window.ProameListState (pages-admin-projects.js) for the shared loading, empty and error states. */
(function () {
  'use strict';

  var S = window.PROAME_V3_SEED;
  /* Same key admin-shell.js reads for saved signup statuses (ProameAdmin.signupsAll applies it). */
  var KEY_STATUS = 'proame-v3-status';
  /* Offer statuses (D11) are saved under their own key; S15 reads them in offersWithStatus(). */
  var KEY_OFFER_STATUS = 'proame-v3-offer-status';
  var STATUSES = ['Nova', 'Confirmada', 'Lista de espera', 'Recusada'];
  var STATUS_CLASS = { 'Nova': 'status-nova', 'Confirmada': 'status-confirmada', 'Lista de espera': 'status-espera', 'Recusada': 'status-recusada' };
  var STATUS_ICON = { 'Nova': '●', 'Confirmada': '✓', 'Lista de espera': '◷', 'Recusada': '✕' };
  var BASE_KEYS = ['nome', 'endereco', 'telefone', 'cad_unico'];
  var CSV_NAME = 'inscricoes-proame-exemplo.csv';

  function U() { return window.ProameUI; }
  function A() { return window.ProameAdmin; }
  function L() { return window.ProameListState; }
  function esc(v) { return U().esc(v); }

  /* Local state for the S14 filters; kept while the admin stays in the area. */
  var inbox = { status: 'Todas', project: '', q: '' };

  function pageHead(title, intro) {
    return '<div class="admin-head"><h1>' + esc(title) + '</h1>' + (intro ? '<p class="caption">' + esc(intro) + '</p>' : '') + '</div>';
  }
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  /* Recebida em: dd/mm/aaaa hh:mm in local time (fixed format for the list and the CSV). */
  function stampOf(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) { return ''; }
    return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function answerOf(s, key) {
    var a = s.answers.filter(function (x) { return x.key === key; })[0];
    return a ? String(a.value) : '';
  }
  /* DESIGN F6: the list and the dialog show only the last three digits; the CSV carries the full value. */
  function maskCad(v) {
    var d = String(v || '').replace(/\D/g, '');
    return d.length >= 3 ? '***.***.' + d.slice(-3) : '***.***.***';
  }
  function statusChip(st) {
    /* Seed offers may carry a status outside STATUSES (e.g. "Em contato"): plain chip, no icon class, no "undefined". */
    return '<span class="status-chip ' + (STATUS_CLASS[st] || '') + '"><span aria-hidden="true">' + (STATUS_ICON[st] || '●') + '</span>' + esc(st) + '</span>';
  }
  function projectTitle(id) {
    var p = S.projects.filter(function (x) { return x.id === id; })[0];
    return p ? p.title : '';
  }
  function signupsSorted() {
    return A().signupsAll().sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
  }
  function filteredSignups() {
    var q = inbox.q.trim().toLowerCase();
    return signupsSorted().filter(function (s) {
      if (inbox.status !== 'Todas' && s.status !== inbox.status) { return false; }
      if (inbox.project && s.projectId !== inbox.project) { return false; }
      if (q && answerOf(s, 'nome').toLowerCase().indexOf(q) < 0) { return false; }
      return true;
    });
  }

  /* ---------- S14 Inscrições ---------- */
  function renderInscricoes(main) {
    var projOpts = S.projects.map(function (p) {
      return '<option value="' + esc(p.id) + '"' + (p.id === inbox.project ? ' selected' : '') + '>' + esc(p.title) + '</option>';
    }).join('');
    var chips = ['Todas'].concat(STATUSES).map(function (st) {
      return '<button type="button" class="filter" data-status="' + esc(st) + '" aria-pressed="' + (st === inbox.status) + '">' + esc(st) + '</button>';
    }).join('');
    main.innerHTML = '<div class="wrap admin-page">' +
      pageHead('Inscrições', 'Inscrições recebidas pelos formulários dos projetos.') +
      '<div class="toolbar" role="search">' +
        '<div class="select"><label for="ins-project">Projeto</label><select class="input" id="ins-project"><option value="">Todos os projetos</option>' + projOpts + '</select></div>' +
        '<div class="search"><label for="ins-q">Buscar por nome</label><input class="input" id="ins-q" type="search" autocomplete="off" value="' + esc(inbox.q) + '"></div>' +
        '<div class="csv-box"><button type="button" class="btn btn-outline" id="ins-csv">Baixar CSV</button>' +
        '<p class="caption">O arquivo traz os dados completos, inclusive o CadÚnico. Guarde com cuidado.</p></div>' +
      '</div>' +
      '<div class="filters" role="group" aria-label="Filtrar por status">' + chips + '</div>' +
      '<p class="count-line" id="ins-count" aria-live="polite"></p>' +
      '<p class="caption">O CadÚnico aparece parcialmente na lista. O arquivo CSV traz o número completo.</p>' +
      '<div class="table-wrap mt-4" id="ins-list"></div>' +
      '</div>';

    var root = main.firstElementChild;
    root.addEventListener('input', function (ev) {
      if (ev.target.id === 'ins-q') { inbox.q = ev.target.value; renderList(); }
    });
    root.addEventListener('change', function (ev) {
      if (ev.target.id === 'ins-project') { inbox.project = ev.target.value; renderList(); }
    });
    root.addEventListener('click', function (ev) {
      var t = ev.target;
      var f = t.closest('[data-status]');
      if (f) {
        inbox.status = f.getAttribute('data-status');
        root.querySelectorAll('[data-status]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === f)); });
        renderList();
        return;
      }
      if (t.closest('#ins-csv')) { exportCsv(); return; }
      if (t.closest('[data-clear]')) { clearFilters(); return; }
      var open = t.closest('[data-open]');
      if (open) { openDetail(open.getAttribute('data-open'), open); }
    });

    L().loadList('ins-list', function () {
      return { all: A().signupsAll().length };
    }, function () {
      renderList();
      return document.getElementById('ins-list').innerHTML;
    });
  }

  function clearFilters() {
    inbox.status = 'Todas';
    inbox.project = '';
    inbox.q = '';
    var root = document.getElementById('ins-list').closest('.admin-page');
    document.getElementById('ins-project').value = '';
    document.getElementById('ins-q').value = '';
    root.querySelectorAll('[data-status]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-status') === 'Todas')); });
    renderList();
    document.getElementById('ins-q').focus();
  }

  /* Count line and table (or empty state). Filter changes re-render directly; the skeleton is for the first load only. */
  function renderList() {
    var host = document.getElementById('ins-list');
    var count = document.getElementById('ins-count');
    if (!host || !count) { return; }
    var all = U().emptyWanted() ? 0 : A().signupsAll().length;
    var rows = filteredSignups();
    count.textContent = rows.length + (rows.length === 1 ? ' inscrição' : ' inscrições');
    if (!all) {
      host.innerHTML = U().emptyState('Nenhuma inscrição ainda. Quando alguém se inscrever, a inscrição aparece aqui.',
        '<a href="index.html#/admin/projetos">Ver projetos</a>');
      return;
    }
    if (!rows.length) {
      host.innerHTML = U().emptyState('Nenhuma inscrição encontrada. Tente limpar os filtros.',
        '<button type="button" class="btn btn-outline" data-clear="1">Limpar filtros</button>');
      return;
    }
    host.innerHTML = '<table class="dense reflow"><caption class="sr-only">Inscrições recebidas</caption>' +
      '<thead><tr><th scope="col">Nome</th><th scope="col">Projeto</th><th scope="col" class="col-opt">Telefone</th>' +
      '<th scope="col" class="col-opt">CadÚnico</th><th scope="col">Status</th><th scope="col" class="col-opt">Recebida em</th>' +
      '<th scope="col"><span class="sr-only">Ações</span></th></tr></thead><tbody>' +
      rows.map(function (s) {
        var nome = answerOf(s, 'nome');
        return '<tr data-id="' + esc(s.id) + '">' +
          '<td class="name" data-label="Nome">' + esc(nome) + '</td>' +
          '<td class="sub" data-label="Projeto">' + esc(projectTitle(s.projectId)) + '</td>' +
          '<td class="col-opt num" data-label="Telefone">' + esc(answerOf(s, 'telefone')) + '</td>' +
          '<td class="col-opt num" data-label="CadÚnico">' + esc(maskCad(answerOf(s, 'cad_unico'))) + '</td>' +
          '<td data-label="Status">' + statusChip(s.status) + '</td>' +
          '<td class="col-opt num" data-label="Recebida em">' + esc(stampOf(s.createdAt)) + '</td>' +
          '<td class="act"><button type="button" class="row-btn" data-open="' + esc(s.id) + '">Ver<span class="sr-only"> inscrição de ' + esc(nome) + '</span></button></td>' +
          '</tr>';
      }).join('') + '</tbody></table>';
  }

  /* Saved status overrides for one record kind (signup or offer), keyed by record id. */
  function readOverrides(key) {
    try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) { return {}; }
  }
  function statusOptions(current) {
    return STATUSES.map(function (st) {
      return '<option' + (st === current ? ' selected' : '') + '>' + esc(st) + '</option>';
    }).join('');
  }

  /* Shared detail dialog for S14 signups and S15 offers: heading, caption, body, status select, Fechar and Salvar status.
     cfg.onClick(ev, dlg) returns true when it handled the click (kind-specific actions such as the CadÚnico reveal). */
  function openStatusDialog(cfg) {
    var dlg = document.createElement('dialog');
    dlg.className = 'sheet';
    dlg.setAttribute('aria-labelledby', cfg.titleId);
    dlg.innerHTML = '<form method="dialog" class="sheet-form">' +
      '<div class="sheet-body">' +
        '<h2 id="' + cfg.titleId + '" tabindex="-1">' + esc(cfg.title) + '</h2>' +
        '<p class="caption">' + esc(cfg.caption) + '</p>' +
        cfg.bodyHtml +
        '<div class="field"><label for="' + cfg.statusId + '">Status</label>' +
        '<select class="input" id="' + cfg.statusId + '">' + statusOptions(cfg.status) + '</select></div>' +
      '</div>' +
      '<div class="sheet-actions"><button type="button" class="btn btn-outline" data-close="1">Fechar</button>' +
      '<button type="button" class="btn btn-primary" data-save="1">Salvar status</button></div>' +
      '</form>';
    document.body.appendChild(dlg);
    dlg.addEventListener('click', function (ev) {
      if (cfg.onClick && cfg.onClick(ev, dlg)) { return; }
      if (ev.target.closest('[data-close]')) { dlg.close(); return; }
      if (ev.target.closest('[data-save]')) { cfg.onSave(dlg.querySelector('#' + cfg.statusId).value, dlg); }
    });
    dlg.addEventListener('close', function () {
      dlg.remove();
      /* Masking is per dialog: the element is removed, so the next open starts masked again. */
      var back = document.querySelector(cfg.backSelector) || cfg.opener;
      if (back && back.focus) { back.focus(); }
    });
    dlg.showModal();
    /* W3-05 (DESIGN 5.10): focus lands on the heading; Tab then reaches the status field. */
    dlg.querySelector('#' + cfg.titleId).focus();
  }

  /* Detail dialog (F6 step 2): answers, consent version, status save; CadÚnico masked until revealed in this dialog. */
  function openDetail(id, opener) {
    var s = A().signupsAll().filter(function (x) { return x.id === id; })[0];
    if (!s) { return; }
    var kv = s.answers.map(function (a) {
      var v = a.key === 'cad_unico'
        ? '<span id="cad-value">' + esc(maskCad(a.value)) + '</span> <button type="button" class="btn btn-text" data-reveal="1" aria-describedby="cad-value">Mostrar CadÚnico completo</button>'
        : esc(a.value);
      return '<div><dt>' + esc(a.label) + '</dt><dd>' + v + '</dd></div>';
    }).join('');
    openStatusDialog({
      titleId: 'ins-d-title',
      statusId: 'ins-d-status',
      status: s.status,
      title: 'Inscrição de ' + answerOf(s, 'nome'),
      caption: projectTitle(s.projectId) + ' · Recebida em ' + stampOf(s.createdAt),
      bodyHtml: '<p>Termo aceito: versão ' + esc(s.consentVersion) + '</p><dl class="kv">' + kv + '</dl>',
      backSelector: '[data-open="' + id + '"]',
      opener: opener,
      onClick: function (ev, dlg) {
        var reveal = ev.target.closest('[data-reveal]');
        if (!reveal) { return false; }
        /* LGPD: each reveal is logged; the entry names the signup id and project, never the beneficiary. */
        dlg.querySelector('#cad-value').textContent = String(answerOf(s, 'cad_unico'));
        reveal.remove();
        A().audit('CadÚnico revelado: inscrição ' + s.id + ' (' + projectTitle(s.projectId) + ')');
        return true;
      },
      onSave: function (status, dlg) { saveStatus(SIGNUP_KIND, s, status, dlg, renderList); }
    });
  }

  /* Saves one status (signup or offer): override under the kind's key, audit entry, refresh the list, toast. */
  function saveStatus(kind, rec, status, dlg, refresh) {
    if (status !== rec.status) {
      var overrides = readOverrides(kind.key);
      overrides[rec.id] = status;
      try { localStorage.setItem(kind.key, JSON.stringify(overrides)); } catch (e) { /* storage unavailable: prototype keeps running */ }
      A().audit(kind.audit + rec.id + ' para ' + status);
    }
    dlg.close();
    refresh();
    U().toast('Status atualizado.');
  }
  var SIGNUP_KIND = { key: KEY_STATUS, audit: 'Status da inscrição alterado: ' };
  var OFFER_KIND = { key: KEY_OFFER_STATUS, audit: 'Status da oferta alterado: ' };

  /* CSV (F6 step 3): ';' separator, UTF-8 with BOM, full CadÚnico, version column, one column per answer key, current filters. */
  function csvCell(v) {
    return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  }
  function exportCsv() {
    var rows = filteredSignups();
    var extraKeys = [];
    var extraLabels = {};
    rows.forEach(function (s) {
      s.answers.forEach(function (a) {
        if (BASE_KEYS.indexOf(a.key) >= 0) { return; }
        if (extraKeys.indexOf(a.key) < 0) { extraKeys.push(a.key); extraLabels[a.key] = a.label; }
      });
    });
    var head = ['Projeto', 'Nome', 'Endereço', 'Telefone', 'CadÚnico', 'Status', 'Recebida em', 'Versão do termo']
      .concat(extraKeys.map(function (k) { return extraLabels[k]; }));
    var lines = [head].concat(rows.map(function (s) {
      return [projectTitle(s.projectId), answerOf(s, 'nome'), answerOf(s, 'endereco'), answerOf(s, 'telefone'),
        answerOf(s, 'cad_unico'), s.status, stampOf(s.createdAt), s.consentVersion]
        .concat(extraKeys.map(function (k) { return answerOf(s, k); }));
    })).map(function (r) { return r.map(csvCell).join(';'); });
    var blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = CSV_NAME;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    U().toast('Arquivo baixado: ' + CSV_NAME + '. Ele tem dados pessoais completos. Guarde com cuidado e não compartilhe. Aviso: as regras de uso deste arquivo estão pendentes de revisão jurídica.');
  }

  /* ---------- S15 Ofertas ---------- */
  /* Offers with the status saved in this browser applied (same rule as ProameAdmin.signupsAll). */
  function offersWithStatus() {
    var overrides = readOverrides(KEY_OFFER_STATUS);
    return A().offersAll().map(function (o) {
      var copy = Object.assign({}, o);
      copy.status = overrides[o.id] || o.status;
      return copy;
    });
  }
  function offersSorted() {
    return offersWithStatus().sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
  }
  function outroText(choice, other) {
    return choice === 'Outro' && other ? 'Outro: ' + other : choice;
  }
  /* Empty state or table (one row per offer, status chip and a Ver button that opens the detail dialog). */
  function offersTableHtml(rows) {
    if (!rows.length) {
      return U().emptyState('Nenhuma oferta recebida ainda. Quando alguém preencher “Como posso colaborar”, ela aparece aqui.',
        '<a href="index.html#/colaborar">Ver como colaborar</a>');
    }
    return '<table class="dense reflow"><caption class="sr-only">Ofertas de colaboração recebidas</caption>' +
      '<thead><tr><th scope="col">Nome</th><th scope="col">Perfil</th><th scope="col">Colaboração</th>' +
      '<th scope="col" class="col-opt">Telefone</th><th scope="col" class="col-opt">E-mail</th>' +
      '<th scope="col">Status</th><th scope="col" class="col-opt">Recebida em</th>' +
      '<th scope="col"><span class="sr-only">Ações</span></th></tr></thead><tbody>' +
      rows.map(function (o) {
        return '<tr><td class="name" data-label="Nome">' + esc(o.name) + '</td>' +
          '<td data-label="Perfil">' + esc(outroText(o.profile, o.profileOther)) + '</td>' +
          '<td data-label="Colaboração">' + esc(outroText(o.contribution, o.contributionOther)) +
            (o.contribution === 'Outro' && o.observation ? '<br><span class="caption">' + esc(o.observation) + '</span>' : '') + '</td>' +
          '<td class="col-opt num" data-label="Telefone">' + esc(o.phone) + '</td>' +
          '<td class="col-opt" data-label="E-mail">' + esc(o.email || '—') + '</td>' +
          '<td data-label="Status">' + statusChip(o.status) + '</td>' +
          '<td class="col-opt num" data-label="Recebida em">' + esc(stampOf(o.createdAt)) + '</td>' +
          '<td class="act"><button type="button" class="row-btn" data-open-offer="' + esc(o.id) + '">Ver<span class="sr-only"> oferta de ' + esc(o.name) + '</span></button></td></tr>';
      }).join('') + '</tbody></table>';
  }
  function renderOffersList() {
    var host = document.getElementById('offers-list');
    if (host) { host.innerHTML = offersTableHtml(U().emptyWanted() ? [] : offersSorted()); }
  }

  /* Detail dialog for one offer (D11, like S14): answers, consent version, status save. */
  function openOfferDetail(id, opener) {
    var o = offersWithStatus().filter(function (x) { return x.id === id; })[0];
    if (!o) { return; }
    var rows = [
      ['Perfil', outroText(o.profile, o.profileOther)],
      ['Colaboração', outroText(o.contribution, o.contributionOther)],
      ['Telefone', o.phone],
      ['E-mail', o.email || '—'],
      ['Observação', o.observation || '—']
    ];
    var kv = rows.map(function (r) {
      return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>';
    }).join('');
    openStatusDialog({
      titleId: 'of-d-title',
      statusId: 'of-d-status',
      status: o.status,
      title: 'Oferta de ' + o.name,
      caption: 'Recebida em ' + stampOf(o.createdAt),
      bodyHtml: '<p>Termo aceito: versão ' + esc(o.consentVersion) + '</p><dl class="kv">' + kv + '</dl>',
      backSelector: '[data-open-offer="' + id + '"]',
      opener: opener,
      onSave: function (status, dlg) { saveStatus(OFFER_KIND, o, status, dlg, renderOffersList); }
    });
  }

  function renderOfertas(main) {
    main.innerHTML = '<div class="wrap admin-page">' + pageHead('Ofertas') +
      '<div class="table-wrap mt-4" id="offers-list"></div></div>';
    main.firstElementChild.addEventListener('click', function (ev) {
      var open = ev.target.closest('[data-open-offer]');
      if (open) { openOfferDetail(open.getAttribute('data-open-offer'), open); }
    });
    L().loadList('offers-list', function () {
      return U().emptyWanted() ? [] : offersSorted();
    }, function (rows) {
      return offersTableHtml(rows);
    });
  }

  window.ProamePages = window.ProamePages || {};
  Object.assign(window.ProamePages, {
    'admin-inscricoes': renderInscricoes,
    'admin-ofertas': renderOfertas
  });
})();
