/* PROAME v3 prototype - shared form building (DESIGN F1, F2; X18 term dialog, X19 Turnstile placeholder,
   X21 page help, X24 field types). Classic script, no build step. Exposes window.ProameForms.
   Helpers (esc, toast, errorSummary, confirmDialog, fmtDate) come from window.ProameUI, set by app.js at mount. */
(function () {
  'use strict';

  function U() { return window.ProameUI; }
  function esc(v) { return U().esc(v); }

  /* pt-BR messages from DESIGN 7.3 (Messages row). */
  var MSG = {
    required: 'Preencha este campo.',
    choose: 'Escolha uma opção.',
    phone: 'Telefone incompleto. Use (DDD) e o número.',
    cep: 'CEP incompleto.',
    nis: 'NIS incompleto: são 11 dígitos.',
    email: 'Informe um e-mail válido, como nome@exemplo.com.',
    number: 'Informe um número.',
    range: 'Informe o início e o fim.',
    rangeOrder: 'O fim deve ser depois do início.',
    consent: 'Marque para concordar com o uso dos seus dados.'
  };

  /* Input masks (R2-L1..L4): the mask is fixed by the field type. Digits only; a longer paste keeps its last N digits
     (so "+55 61 99999-9999" becomes "(61) 99999-9999"). Values are personal data: never logged. */
  var MASK_DIGITS = { phone: 11, cep: 8, nis: 11 };
  var INPUTMODE = { phone: 'tel', cep: 'numeric', nis: 'numeric', number: 'numeric', email: 'email' };

  function maskDigits(kind, raw) {
    var d = String(raw).replace(/\D/g, '');
    var max = MASK_DIGITS[kind];
    return d.length > max ? d.slice(-max) : d;
  }

  /* Progressive formatting while typing: phone (DD) XXXX-XXXX or (DD) XXXXX-XXXX; CEP 00000-000; NIS 000.00000.00-0. */
  function formatMask(kind, d) {
    if (kind === 'cep') { return d.slice(0, 5) + (d.length > 5 ? '-' + d.slice(5) : ''); }
    if (kind === 'nis') {
      return d.slice(0, 3) + (d.length > 3 ? '.' + d.slice(3, 8) : '') +
        (d.length > 8 ? '.' + d.slice(8, 10) : '') + (d.length > 10 ? '-' + d.slice(10) : '');
    }
    if (d.length === 0) { return ''; }
    if (d.length <= 2) { return '(' + d + (d.length === 2 ? ')' : ''); }
    var rest = d.slice(2);
    var cut = rest.length > 8 ? 5 : 4;
    return '(' + d.slice(0, 2) + ') ' + rest.slice(0, cut) + (rest.length > cut ? '-' + rest.slice(cut) : '');
  }

  /* applyMask(input, kind: 'phone'|'cep'|'nis'): rewrites the input value in place. */
  function applyMask(input, kind) {
    input.value = formatMask(kind, maskDigits(kind, input.value));
  }

  document.addEventListener('input', function (ev) {
    var kind = ev.target && ev.target.getAttribute ? ev.target.getAttribute('data-mask') : null;
    if (kind) { applyMask(ev.target, kind); }
  });

  /* Control id for a field; error-summary anchors point here. datetime-range links to its start input. */
  function controlId(f) { return f.type === 'datetime-range' ? 'f-' + f.key + '_ini' : 'f-' + f.key; }

  function inputType(t) {
    return { phone: 'tel', email: 'email', number: 'number', date: 'date', time: 'time', text: 'text' }[t] || 'text';
  }

  /* Field renderer for the 10 types: text, phone, email, number, date, time, select, textarea, checkbox, datetime-range. */
  function fieldHtml(f) {
    var id = 'f-' + f.key;
    var help = f.help || '';
    var helpId = help ? 'h-' + f.key : '';
    var describe = (helpId ? helpId + ' ' : '') + 'e-' + f.key;
    var req = f.required ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="caption">(opcional)</span>';
    var helpHtml = help ? '<p class="help" id="' + helpId + '">' + esc(help) + '</p>' : '';
    var err = '<p class="error-msg" id="e-' + f.key + '" hidden></p>';
    var reqAttr = f.required ? ' aria-required="true"' : '';

    if (f.type === 'checkbox') {
      return '<div class="field"><div class="check"><input type="checkbox" id="' + id + '" name="' + f.key + '" aria-describedby="' + describe + '">' +
        '<label for="' + id + '">' + esc(f.label) + '</label></div>' + helpHtml + err + '</div>';
    }
    if (f.type === 'datetime-range') {
      return '<fieldset class="field fieldset"><legend class="field-label">' + esc(f.label) + req + '</legend>' + helpHtml +
        '<div class="datetime-pair">' +
        '<div><label for="' + id + '_ini">Início</label><input class="input" type="datetime-local" id="' + id + '_ini" name="' + f.key + '_ini" aria-describedby="' + describe + '"' + reqAttr + '></div>' +
        '<div><label for="' + id + '_fim">Fim</label><input class="input" type="datetime-local" id="' + id + '_fim" name="' + f.key + '_fim" aria-describedby="' + describe + '"' + reqAttr + '></div>' +
        '</div>' + err + '</fieldset>';
    }
    if (f.type === 'choice-cards') {
      /* Radio group of cards (DESIGN 10.4): the whole card is the label; arrow keys move between radios natively. options: [{ value, text }]. */
      return '<div class="field"><p class="field-label" id="lbl-' + f.key + '">' + esc(f.label) + req + '</p>' + helpHtml +
        '<div class="choice-grid" role="radiogroup" aria-labelledby="lbl-' + f.key + '" aria-describedby="' + describe + '">' +
        f.options.map(function (o) {
          var cid = id + '-' + o.value.replace(/\W+/g, '-').toLowerCase();
          return '<label class="choice-card"><input type="radio" name="' + f.key + '" value="' + esc(o.value) + '" aria-label="' + esc(o.value) + '" aria-describedby="' + cid + '"' + reqAttr + '>' +
            '<span class="choice-body"><span class="choice-title" aria-hidden="true">' + esc(o.value) + '</span>' +
            '<span class="choice-text" id="' + cid + '">' + esc(o.text) + '</span></span></label>';
        }).join('') + '</div>' + err + '</div>';
    }
    var ctl;
    if (f.type === 'select') {
      ctl = '<select class="input" id="' + id + '" name="' + f.key + '" aria-describedby="' + describe + '"' + reqAttr + '>' +
        '<option value="">Escolha uma opção</option>' +
        f.options.map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + '</option>'; }).join('') + '</select>';
    } else if (f.type === 'textarea') {
      ctl = '<textarea class="input" id="' + id + '" name="' + f.key + '" rows="4" aria-describedby="' + describe + '"' + reqAttr + '></textarea>';
    } else {
      var extra = '';
      if (f.key === 'nome') { extra = ' autocomplete="name"'; }
      if (f.key === 'telefone') { extra = ' autocomplete="tel"'; }
      if (f.type === 'email') { extra = ' autocomplete="email"'; }
      if (INPUTMODE[f.type]) { extra += ' inputmode="' + INPUTMODE[f.type] + '"'; }
      if (f.type === 'number') { extra += ' min="0"'; }
      if (MASK_DIGITS[f.type]) { extra += ' data-mask="' + f.type + '"'; }
      ctl = '<input class="input" id="' + id + '" name="' + f.key + '" type="' + inputType(f.type) + '"' + extra +
        ' aria-describedby="' + describe + '"' + reqAttr + '>';
    }
    return '<div class="field"><label for="' + id + '">' + esc(f.label) + req + '</label>' + ctl + helpHtml + err + '</div>';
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

  /* Inline error: icon + word "Erro:" + message, and aria-invalid on the control (never colour alone). */
  function setError(f, msg, control) {
    var el = document.getElementById('e-' + f.key);
    if (msg) {
      el.innerHTML = '<span>Erro:</span> ' + esc(msg);
      el.hidden = false;
      control.setAttribute('aria-invalid', 'true');
    } else {
      el.textContent = '';
      el.hidden = true;
      control.removeAttribute('aria-invalid');
    }
  }

  /* Returns the message for one field ('' when valid) and updates its inline error. */
  function validateField(f, form) {
    if (f.type === 'checkbox') { return ''; }
    var v = readValue(f, form);
    var msg = '';
    if (f.type === 'datetime-range') {
      if (!v.ini || !v.fim) { msg = MSG.range; }
      else if (v.fim <= v.ini) { msg = MSG.rangeOrder; }
      setError(f, msg, form.elements[f.key + '_ini']);
      return msg;
    }
    /* A radio group has no single element: its error anchors on the first radio. */
    var el = f.type === 'choice-cards' ? form.querySelector('input[name="' + f.key + '"]') : form.elements[f.key];
    var digits = String(v).replace(/\D/g, '');
    /* requiredMessage: optional per-field wording (R2-H3). */
    if (f.required && !v) { msg = f.type === 'select' || f.type === 'choice-cards' ? MSG.choose : (f.requiredMessage || MSG.required); }
    else if (v && f.type === 'phone' && !/^\d{10,11}$/.test(digits)) { msg = MSG.phone; }
    else if (v && f.type === 'cep' && digits.length !== 8) { msg = MSG.cep; }
    else if (v && f.type === 'nis' && digits.length !== 11) { msg = MSG.nis; }
    else if (v && f.type === 'email' && !el.checkValidity()) { msg = MSG.email; }
    else if (v && f.type === 'number' && Number(v) <= 0) { msg = MSG.number; }
    setError(f, msg, el);
    return msg;
  }

  /* Consent is required on every form; the same message and version are used on S05 and S06. */
  function validateConsent(form) {
    var c = form.elements.consent;
    var msg = c.checked ? '' : MSG.consent;
    var el = document.getElementById('e-consent');
    el.textContent = msg;
    el.hidden = !msg;
    if (msg) { c.setAttribute('aria-invalid', 'true'); } else { c.removeAttribute('aria-invalid'); }
    return msg;
  }

  /* Validates all fields in order, then consent. Returns [{ id, message }] for the error summary ("{Rótulo}: {mensagem}"). */
  function validateAll(fields, form) {
    var errors = [];
    fields.forEach(function (f) {
      var msg = validateField(f, form);
      if (msg) { errors.push({ id: controlId(f), message: f.label + ': ' + msg }); }
    });
    var cmsg = validateConsent(form);
    if (cmsg) { errors.push({ id: 'f-consent', message: 'Consentimento: ' + cmsg }); }
    return errors;
  }

  /* Answers stored with a submission: [{ key, label, value }]. */
  function answersFor(fields, form) {
    return fields.map(function (f) {
      var v = readValue(f, form);
      var val;
      if (f.type === 'datetime-range') { val = U().fmtDT(v.ini) + ' até ' + U().fmtDT(v.fim); }
      else if (f.type === 'checkbox') { val = v ? 'Sim' : 'Não'; }
      else { val = v; }
      return { key: f.key, label: f.label, value: val };
    });
  }

  /* Consent (F1 step 3): label is the stored consentText; the term link opens the term dialog (X18). */
  function consentBlock() {
    var S = U().S;
    return '<div class="consent">' +
      '<div class="check"><input type="checkbox" id="f-consent" name="consent" aria-describedby="e-consent" aria-required="true">' +
      '<label for="f-consent">' + esc(S.consentText) + ' <span class="req" aria-hidden="true">*</span></label></div>' +
      '<p class="term-link"><button type="button" class="btn btn-text" data-term>Ler o termo completo (versão ' + esc(S.consentVersion) + ')</button></p>' +
      '<p class="error-msg" id="e-consent" hidden></p>' +
      '</div>';
  }

  /* X18 term dialog: title, version and date from termHistory, plain-language body, single "Fechar" button. */
  function openTermDialog() {
    var S = U().S;
    var t = S.termHistory.filter(function (v) { return v.version === S.consentVersion; })[0] || { date: '' };
    return U().confirmDialog({
      info: true,
      title: 'Termo de uso dos dados pessoais',
      lines: ['Versão ' + S.consentVersion + ', de ' + U().fmtDate(t.date), S.termBody, S.termNote],
      ok: 'Fechar'
    });
  }

  /* X19 Turnstile placeholder: pre-completed in the prototype; the error copy is wired for production. */
  function turnstileBlock() {
    return '<section class="turnstile card" aria-labelledby="turnstile-title">' +
      '<h3 id="turnstile-title" class="turnstile-title">Verificação de segurança</h3>' +
      '<p class="caption">Aqui aparece a verificação anti-robô (Cloudflare Turnstile). No protótipo ela já vem concluída.</p>' +
      '<p class="turnstile-state"><span aria-hidden="true">✓</span> Verificação concluída</p>' +
      '<p class="error-msg" id="e-turnstile" hidden>Não foi possível confirmar que você não é um robô. Tente de novo.</p>' +
      '</section>';
  }

  /* X21 page help "?": a button that opens the help dialog for the page key (S.pageHelp). */
  function helpButton(key) {
    return '<button type="button" class="help-btn" aria-haspopup="dialog" data-page-help="' + esc(key) +
      '" aria-label="Ajuda sobre esta página">?</button>';
  }
  function openPageHelp(key) {
    return U().confirmDialog({
      info: true,
      title: 'Ajuda sobre esta página',
      lines: [U().S.pageHelp[key] || ''],
      ok: 'Fechar'
    });
  }

  /* Submit flow shared by S05 and S06 (F1 steps 5-6): invalid -> error summary gets focus; valid -> onValid(answers).
     The summary element is #form-summary inside the same screen. */
  function bindSubmit(form, fields, onValid) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var summary = document.getElementById('form-summary');
      var errors = validateAll(fields, form);
      if (errors.length) { U().errorSummary(summary, errors); return; }
      U().errorSummary(summary, []);
      onValid(answersFor(fields, form));
    });
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (t.closest('[data-term]')) { openTermDialog(); return; }
    var help = t.closest('[data-page-help]');
    if (help) { openPageHelp(help.getAttribute('data-page-help')); }
  });

  window.ProameForms = {
    fieldHtml: fieldHtml,
    applyMask: applyMask,
    validateAll: validateAll,
    answersFor: answersFor,
    consentBlock: consentBlock,
    turnstileBlock: turnstileBlock,
    helpButton: helpButton,
    bindSubmit: bindSubmit,
    openTermDialog: openTermDialog,
    openPageHelp: openPageHelp
  };
})();
