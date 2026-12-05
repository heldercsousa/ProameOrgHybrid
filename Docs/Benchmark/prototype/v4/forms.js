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
    consent: 'Marque para concordar com o uso dos seus dados.',
    other: 'Informe qual.',
    phoneIntl: 'Telefone internacional incompleto. Use + código do país e o número.',
    nameMin: 'Informe o nome completo, com pelo menos 3 letras.',
    addressMin: 'Informe rua, número e bairro, com pelo menos 5 caracteres.'
  };
  /* Plan v4 § E: minimum lengths that reject junk values (e.g. "a", "--"). */
  var NAME_MIN = 3;
  var ADDRESS_MIN = 5;

  /* R3-3: one help line for every Telefone field. */
  var PHONE_HELP = 'Com DDD. Do exterior? Comece com +.';
  /* Single-choice lists (R3-1): the Outro option reveals a "Qual?" field. */
  var OTHER = 'Outro';
  var OTHER_MAX = 120;
  /* R3-4: org-wide contact rule, stored by the admin in Configurações under this localStorage key. */
  var CONTACT_KEY = 'proame-v4-contact-rule';
  var CONTACT_MSG = {
    either: 'Informe um telefone ou um e-mail para podermos responder.',
    phone: 'Informe um telefone para podermos responder.',
    email: 'Informe um e-mail para podermos responder.'
  };

  /* Input masks (R2-L1..L4): the mask is fixed by the field type. Digits only; a longer paste keeps its last N digits
     (so "+55 61 99999-9999" becomes "(61) 99999-9999"). Values are personal data: never logged.
     R3-3: a phone value that starts with "+" is international: no BR mask, "+" plus up to 15 digits. */
  var MASK_DIGITS = { phone: 11, cep: 8, nis: 11 };
  var INPUTMODE = { phone: 'tel', cep: 'numeric', nis: 'numeric', email: 'email' };
  /* §3.1: number and money are text inputs formatted live by field-rules.formatLive. */
  var NUMERIC = { number: true, money: true };
  var COUNTER_DEBOUNCE_MS = 300;
  var counterTimer = null;

  function isIntlPhone(raw) { return String(raw).trim().charAt(0) === '+'; }

  /* R3-4 setting, read on every validation so a change in Configurações applies to the next submit.
     Prototype storage only: a missing or unreadable value falls back to the default "either". */
  function contactRule() {
    var v = null;
    try { v = window.localStorage.getItem(CONTACT_KEY); } catch (e) { v = null; }
    return v === 'phone' || v === 'email' || v === 'none' ? v : 'either';
  }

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
    if (kind === 'phone' && isIntlPhone(input.value)) {
      input.value = '+' + String(input.value).replace(/\D/g, '').slice(0, 15);
      return;
    }
    input.value = formatMask(kind, maskDigits(kind, input.value));
  }

  /* §3.1 live number format. The caret keeps its place by counting the digits to its right (field-rules.formatLive). */
  function applyNumber(input) {
    var R = window.ProameFieldRules;
    var pos = input.selectionStart === null ? input.value.length : input.selectionStart;
    var out = R.formatLive(input.value, input.getAttribute('data-num'), Number(input.getAttribute('data-dec')),
      input.hasAttribute('data-neg'), input.value.length - pos);
    input.value = out.text;
    var caret = out.text.length - out.caretFromRight;
    input.setSelectionRange(caret, caret);
  }

  /* §3.4 live "N/max" counter, debounced; aria-live=polite is on the counter element. */
  function updateCounter(input) {
    var el = document.getElementById(input.getAttribute('data-counter'));
    if (!el) { return; }
    clearTimeout(counterTimer);
    counterTimer = setTimeout(function () { el.textContent = input.value.length + '/' + input.maxLength; }, COUNTER_DEBOUNCE_MS);
  }

  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (!t || !t.getAttribute) { return; }
    var kind = t.getAttribute('data-mask');
    if (kind) { applyMask(t, kind); }
    if (t.hasAttribute('data-num')) { applyNumber(t); }
    if (t.hasAttribute('data-counter')) { updateCounter(t); }
  });

  /* §3.1 paste into a number field. Integer: a pasted decimal ("1.234,56") is truncated, not read as digits (100x error).
     Text without a comma and text that does not parse fall through to the native paste.
     W5-02: decimal and money paste is normalised first (R$, spaces and letters dropped; last "," or "." + 1-2 digits is the decimal). */
  document.addEventListener('paste', function (ev) {
    var t = ev.target;
    if (!t || !t.getAttribute || !t.hasAttribute('data-num')) { return; }
    var text = ev.clipboardData ? ev.clipboardData.getData('text') : '';
    if (t.getAttribute('data-num') !== 'integer') {
      var norm = window.ProameFieldRules.normalizePaste(text);
      if (norm === null) { return; }
      ev.preventDefault();
      t.setRangeText(norm, t.selectionStart, t.selectionEnd, 'end');
      applyNumber(t);
      return;
    }
    if (text.indexOf(',') === -1) { return; }
    var n = window.ProameFieldRules.parseNumber(text);
    if (isNaN(n)) { return; }
    ev.preventDefault();
    t.setRangeText((n < 0 ? '-' : '') + String(Math.trunc(Math.abs(n))), t.selectionStart, t.selectionEnd, 'end');
    applyNumber(t);
  });

  /* Interval types (§3.3): two ends, each its own input. Kinds that carry native limits (§3.2). */
  var INTERVAL_BASE = { 'date-range': 'date', 'time-range': 'time', 'datetime-range': 'datetime' };
  var END_INPUT = { date: 'date', time: 'time', datetime: 'datetime-local' };
  var LIMITED = { date: true, time: true, datetime: true };
  function isInterval(f) { return Object.prototype.hasOwnProperty.call(INTERVAL_BASE, f.type); }

  /* Control id for the error-summary link. An interval links to the end that is marked invalid (§3.3). */
  function controlId(f, form) {
    if (isInterval(f)) {
      return 'f-' + f.key + (form.elements[f.key + '_fim'].getAttribute('aria-invalid') === 'true' ? '_fim' : '_ini');
    }
    return 'f-' + f.key;
  }

  function inputType(t) {
    return { phone: 'tel', email: 'email', number: 'number', date: 'date', time: 'time', datetime: 'datetime-local', text: 'text' }[t] || 'text';
  }

  /* Native min/max attributes from field-rules (§3.2): "Hoje" is already resolved there. */
  function limitAttrs(f) {
    var R = window.ProameFieldRules;
    var lo = R.resolveLimit(f, 'min');
    var hi = R.resolveLimit(f, 'max');
    return (lo !== null ? ' min="' + esc(lo) + '"' : '') + (hi !== null ? ' max="' + esc(hi) + '"' : '');
  }

  /* Options as { value, text }; a bare string is a label without description. allowOther appends the Outro option. */
  function normalizeOptions(f) {
    var opts = (f.options || []).map(function (o) {
      return typeof o === 'string' ? { value: o, text: '' } : { value: o.value, text: o.text || '' };
    });
    var hasOther = opts.some(function (o) { return o.value === OTHER; });
    if (f.allowOther && !hasOther) { opts.push({ value: OTHER, text: '' }); }
    return opts;
  }

  function slug(v) { return String(v).replace(/\W+/g, '-').toLowerCase(); }

  /* "Qual?" field of the Outro pattern (R3-1): hidden until Outro is chosen; it sits right after the Outro option. */
  function otherFieldHtml(f) {
    return '<div class="field other-field" id="o-' + f.key + '" hidden>' +
      '<label for="f-' + f.key + '_outro" id="ql-' + f.key + '">Qual? <span class="req" aria-hidden="true">*</span></label>' +
      '<input class="input" type="text" id="f-' + f.key + '_outro" name="' + f.key + '_outro" maxlength="' + OTHER_MAX +
      '" aria-describedby="e-' + f.key + '_outro">' +
      '<p class="error-msg" id="e-' + f.key + '_outro" hidden></p></div>';
  }

  /* Single-choice picker (plan v4 § D): 5+ options → dropdown whose selected description is helper text;
     2–4 short options → segmented chips; options with descriptions → choice-card grid. The count is computed at
     render time, so an admin list that grows switches. Admin "Exibição": Lista = dropdown, Botões = chips (cards
     when descriptions exist), Automática = the rules above. */
  var DROPDOWN_FROM = 5;
  function choiceHtml(f, req, helpHtml, err, reqAttr) {
    var id = 'f-' + f.key;
    var opts = normalizeOptions(f);
    var describe = (f.help ? 'h-' + f.key + ' ' : '') + 'e-' + f.key;
    if (f.display === 'select' || (f.display !== 'radios' && opts.length >= DROPDOWN_FROM)) {
      return '<div class="field"><label for="' + id + '">' + esc(f.label) + req + '</label>' + helpHtml +
        '<select class="input" id="' + id + '" name="' + f.key + '" data-choice="' + f.key + '" aria-describedby="sh-' + f.key + ' ' + describe + '"' + reqAttr + '>' +
        '<option value="">Escolha uma opção</option>' +
        opts.map(function (o) { return '<option value="' + esc(o.value) + '" data-text="' + esc(o.text) + '">' + esc(o.value) + '</option>'; }).join('') +
        '</select><p class="help" id="sh-' + f.key + '" hidden></p>' + (hasOtherOption(opts) ? otherFieldHtml(f) : '') + err + '</div>';
    }
    var cards = opts.some(function (o) { return o.text; });
    var items = opts.map(function (o) {
      var cid = id + '-' + slug(o.value);
      var isOther = o.value === OTHER;
      var describedBy = (cards ? cid : '') + (isOther ? (cards ? ' ' : '') + 'ql-' + f.key : '');
      var input = '<input type="radio" name="' + f.key + '" value="' + esc(o.value) + '" data-choice="' + f.key + '"' + reqAttr +
        (describedBy ? ' aria-describedby="' + describedBy + '"' : '');
      if (cards) {
        /* Radio card (DESIGN 10.4): the whole card is the label; arrow keys move between radios natively. */
        var card = '<label class="choice-card">' + input + ' aria-label="' + esc(o.value) + '">' +
          '<span class="choice-body"><span class="choice-title" aria-hidden="true">' + esc(o.value) + '</span>' +
          '<span class="choice-text" id="' + cid + '">' + esc(o.text) + '</span></span></label>';
        return isOther ? '<div class="choice-item">' + card + otherFieldHtml(f) + '</div>' : card;
      }
      /* Segmented chip (plan v4 § D): the native radio stays in the tab and arrow-key order; the label is the 44 px+ target. */
      return '<label class="seg-item">' + input + '><span>' + esc(o.value) + '</span></label>';
    }).join('');
    var otherHtml = !cards && hasOtherOption(opts) ? otherFieldHtml(f) : '';
    var container = cards ? 'choice-grid' : 'segmented';
    return '<div class="field"><p class="field-label" id="lbl-' + f.key + '">' + esc(f.label) + req + '</p>' + helpHtml +
      '<div class="' + container + '" role="radiogroup" aria-labelledby="lbl-' + f.key + '" aria-describedby="' + describe + '"' + reqAttr + '>' +
      items + '</div>' + otherHtml + err + '</div>';
  }

  function hasOtherOption(opts) { return opts.some(function (o) { return o.value === OTHER; }); }

  /* Field renderer for the types: text, phone, email, number, date, time, select, choice-cards, textarea, checkbox, datetime-range. */
  function fieldHtml(f) {
    var id = 'f-' + f.key;
    var R = window.ProameFieldRules;
    var norm = R.normalizeField(f);
    /* §3.5: the generated hint is appended after the admin's help text. */
    var help = [f.type === 'phone' ? PHONE_HELP : (f.help || ''), R.hint(f)].filter(Boolean).join(' ');
    var helpId = help ? 'h-' + f.key : '';
    var describe = (helpId ? helpId + ' ' : '') + 'e-' + f.key;
    var req = f.required ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="caption">(opcional)</span>';
    /* R3-4 label marker: Telefone/E-mail show what the contact rule asks for, never a misleading "(opcional)". */
    var cr = f.key === 'telefone' || f.key === 'email' ? contactRule() : '';
    if (cr === 'either') { req = ' <span class="caption">' + (f.key === 'telefone' ? '(ou e-mail)' : '(ou telefone)') + '</span>'; }
    else if ((cr === 'phone' && f.key === 'telefone') || (cr === 'email' && f.key === 'email')) { req = ' <span class="req" aria-hidden="true">*</span>'; }
    var helpHtml = help ? '<p class="help" id="' + helpId + '">' + esc(help) + '</p>' : '';
    var err = '<p class="error-msg" id="e-' + f.key + '" hidden></p>';
    var reqAttr = f.required || req.indexOf('class="req"') >= 0 ? ' aria-required="true"' : '';

    if (f.type === 'checkbox') {
      return '<div class="field"><div class="check"><input type="checkbox" id="' + id + '" name="' + f.key + '" aria-describedby="' + describe + '"' + reqAttr + '>' +
        '<label for="' + id + '">' + esc(f.label) + '</label></div>' + helpHtml + err + '</div>';
    }
    if (isInterval(f)) {
      /* §3.3: the legend has no marker; each end carries its own marker and aria-required (§4 per-end required). */
      var n = window.ProameFieldRules.normalizeField(f);
      var endHtml = function (end) {
        var endRequired = end === 'ini' ? n.startRequired : n.endRequired;
        var name = f.key + '_' + end;
        var marker = endRequired
          ? ' <span class="req" aria-hidden="true">*</span><span class="sr-only">obrigatório</span>'
          : ' <span class="caption">(opcional)</span>';
        return '<div><label for="f-' + name + '">' + (end === 'ini' ? 'Início' : 'Fim') + marker + '</label>' +
          '<input class="input" type="' + END_INPUT[INTERVAL_BASE[f.type]] + '" id="f-' + name + '" name="' + name + '" aria-describedby="' + describe + '"' +
          limitAttrs(f) + (endRequired ? ' aria-required="true"' : '') + '></div>';
      };
      return '<fieldset class="field fieldset"><legend class="field-label">' + esc(f.label) + '</legend>' + helpHtml +
        '<div class="datetime-pair">' + endHtml('ini') + endHtml('fim') + '</div>' + err + '</fieldset>';
    }
    if (f.type === 'select' || f.type === 'choice-cards') { return choiceHtml(f, req, helpHtml, err, reqAttr); }
    var ctl;
    var counter = '';
    /* §3.4: "N/max" counter under text and texto longo; the counter element carries aria-live=polite. */
    var counterAttr = ' data-counter="c-' + f.key + '"';
    var counterHtml = '<p class="caption" id="c-' + f.key + '" aria-live="polite">0/' + norm.maxLength + '</p>';
    if (NUMERIC[f.type]) {
      /* §3.1: text input, formatted live; money carries the R$ prefix; "-" only when the effective minimum is < 0. */
      var numKind = f.type === 'number' && norm.numberKind === 'decimal' ? 'decimal' : (f.type === 'money' ? 'decimal' : 'integer');
      var dec = f.type === 'money' ? 2 : (numKind === 'decimal' ? norm.decimals : 0);
      var allowNeg = f.type === 'number' && R.effectiveMin(norm) < 0;
      ctl = '<input class="input" id="' + id + '" name="' + f.key + '" type="text" inputmode="' + (numKind === 'integer' ? 'numeric' : 'decimal') +
        '" data-num="' + numKind + '" data-dec="' + dec + '"' + (allowNeg ? ' data-neg="1"' : '') +
        ' aria-describedby="' + describe + '"' + reqAttr + '>';
      if (f.type === 'money') { ctl = '<div class="input-row"><span class="caption" aria-hidden="true">R$</span>' + ctl + '</div>'; }
    } else if (f.type === 'textarea') {
      ctl = '<textarea class="input" id="' + id + '" name="' + f.key + '" rows="4" maxlength="' + norm.maxLength + '"' + counterAttr + ' aria-describedby="' + describe + '"' + reqAttr + '></textarea>';
      counter = counterHtml;
    } else {
      var extra = '';
      if (f.key === 'nome') { extra = ' autocomplete="name"'; }
      if (f.key === 'telefone') { extra = ' autocomplete="tel"'; }
      if (f.type === 'email') { extra = ' autocomplete="email"'; }
      if (f.key === 'endereco') { extra = ' autocomplete="street-address"'; } /* W8-06: CadÚnico/NIS keeps no token */
      if (INPUTMODE[f.type]) { extra += ' inputmode="' + INPUTMODE[f.type] + '"'; }
      if (MASK_DIGITS[f.type]) { extra += ' data-mask="' + f.type + '"'; }
      if (LIMITED[f.type]) { extra += limitAttrs(f); }
      if (f.type === 'text') { extra += ' maxlength="' + norm.maxLength + '"' + counterAttr; counter = counterHtml; }
      ctl = '<input class="input" id="' + id + '" name="' + f.key + '" type="' + inputType(f.type) + '"' + extra +
        ' aria-describedby="' + describe + '"' + reqAttr + '>';
    }
    return '<div class="field"><label for="' + id + '">' + esc(f.label) + req + '</label>' + ctl + counter + helpHtml + err + '</div>';
  }

  function readValue(f, form) {
    if (isInterval(f)) {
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
    /* W8-05: a radio control stands for its group, so aria-invalid goes on the radiogroup. */
    var target = control.type === 'radio' ? (control.closest('[role="radiogroup"]') || control) : control;
    if (msg) {
      el.innerHTML = '<span>Erro:</span> ' + esc(msg);
      el.hidden = false;
      target.setAttribute('aria-invalid', 'true');
    } else {
      el.textContent = '';
      el.hidden = true;
      target.removeAttribute('aria-invalid');
    }
  }

  /* Per-end error (§3.3): the message sits under the field and aria-invalid goes on the end that failed. */
  function setIntervalError(f, form, range) {
    ['ini', 'fim'].forEach(function (end) { form.elements[f.key + '_' + end].removeAttribute('aria-invalid'); });
    setError(f, range ? range.msg : '', form.elements[f.key + '_' + (range ? range.end : 'ini')]);
  }

  /* Date, time and datetime values are checked by field-rules (required, format, limits), never locally. */
  var DATE_KINDS = { date: true, time: true, datetime: true };

  /* Returns the message for one field ('' when valid) and updates its inline error. */
  function validateField(f, form) {
    var v = readValue(f, form);
    var R = window.ProameFieldRules;
    if (isInterval(f)) {
      var range = R.validateRange(f, v);
      setIntervalError(f, form, range);
      return range ? range.msg : '';
    }
    if (DATE_KINDS[f.type]) {
      var dateMsg = R.validateValue(f, v) || '';
      setError(f, dateMsg, controlOf(f, form));
      return dateMsg;
    }
    var msg = '';
    var el = controlOf(f, form);
    var digits = String(v).replace(/\D/g, '');
    /* requiredMessage: optional per-field wording (R2-H3). */
    if (f.type === 'checkbox') { msg = R.validateValue(f, v) || ''; }
    else if (f.required && !v) { msg = f.type === 'select' || f.type === 'choice-cards' ? MSG.choose : (f.requiredMessage || MSG.required); }
    /* §4 runtime order: an empty optional field skips the checks below. */
    else if (!v) { msg = ''; }
    /* Plan v4 § E: no junk values — a name and an address need real length. */
    else if (f.key === 'nome' && String(v).trim().length < NAME_MIN) { msg = MSG.nameMin; }
    else if (f.key === 'endereco' && String(v).trim().length < ADDRESS_MIN) { msg = MSG.addressMin; }
    /* Steps 2-4 for number, money, text and texto longo come from field-rules (one comparator per kind). */
    else if (NUMERIC[f.type]) { msg = R.validateValue(f, R.parseNumber(v, R.isDecimalKind(f))) || ''; }
    else if (f.type === 'text' || f.type === 'textarea') { msg = R.validateValue(f, v) || ''; }
    else if (v && f.type === 'phone' && isIntlPhone(v) && (digits.length < 8 || digits.length > 15)) { msg = MSG.phoneIntl; }
    else if (v && f.type === 'phone' && !isIntlPhone(v) && !/^[1-9][1-9]9?\d{8}$/.test(digits)) { msg = MSG.phone; }
    else if (v && f.type === 'cep' && digits.length !== 8) { msg = MSG.cep; }
    else if (v && f.type === 'nis' && digits.length !== 11) { msg = MSG.nis; }
    else if (v && f.type === 'email' && !el.checkValidity()) { msg = MSG.email; }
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

  /* A radio group has no single element: its error anchors on the first radio. */
  function controlOf(f, form) {
    return form.querySelector('input[name="' + f.key + '"]') || form.elements[f.key];
  }

  function isChoice(f) { return f.type === 'select' || f.type === 'choice-cards'; }

  /* Outro pattern: the "Qual?" field is required only while Outro is chosen; hidden fields never block submit. */
  function validateOther(f, form) {
    if (!isChoice(f)) { return ''; }
    var input = document.getElementById('f-' + f.key + '_outro');
    if (!input) { return ''; }
    var chosen = String(readValue(f, form)) === OTHER;
    var msg = chosen && !input.value.trim() ? MSG.other : '';
    setError({ key: f.key + '_outro' }, msg, input);
    return msg;
  }

  /* R3-4: the org-wide contact rule. Returns { telefone: msg, email: msg } for the empty contact fields that the
     rule requires. "either" needs both fields on the form; with only one of them it reduces to that field. */
  function contactErrors(fields, form) {
    var out = {};
    var keys = fields.map(function (f) { return f.key; });
    var hasPhone = keys.indexOf('telefone') >= 0;
    var hasEmail = keys.indexOf('email') >= 0;
    var rule = contactRule();
    if (rule === 'either') { rule = hasPhone && hasEmail ? 'either' : hasPhone ? 'phone' : hasEmail ? 'email' : 'none'; }
    if (rule === 'none') { return out; }
    var phone = hasPhone && form.elements.telefone ? form.elements.telefone.value.trim() : '';
    var email = hasEmail && form.elements.email ? form.elements.email.value.trim() : '';
    var missing = rule === 'either' ? !phone && !email : rule === 'phone' ? !phone : !email;
    if (!missing) { return out; }
    if (hasPhone && rule !== 'email') { out.telefone = CONTACT_MSG[rule]; }
    if (hasEmail && rule !== 'phone') { out.email = CONTACT_MSG[rule]; }
    return out;
  }

  /* Validates the given fields in order (no consent). Returns [{ id, message }] for the error summary ("{Rótulo}: {mensagem}"). */
  function validateFields(fields, form) {
    var errors = [];
    var contact = contactErrors(fields, form);
    fields.forEach(function (f) {
      var msg = validateField(f, form);
      if (contact[f.key] && !readValue(f, form)) { msg = contact[f.key]; setError(f, msg, controlOf(f, form)); }
      if (msg) { errors.push({ id: controlId(f, form), message: f.label + ': ' + msg }); }
      var other = validateOther(f, form);
      if (other) { errors.push({ id: 'f-' + f.key + '_outro', message: 'Qual?: ' + other }); }
    });
    return errors;
  }

  /* Validates all fields in order, then consent. Returns [{ id, message }] for the error summary. */
  function validateAll(fields, form) {
    var errors = validateFields(fields, form);
    var cmsg = validateConsent(form);
    if (cmsg) { errors.push({ id: 'f-consent', message: 'Consentimento: ' + cmsg }); }
    return errors;
  }

  /* Interval answer (§3.3): "início até fim" when both ends are filled, otherwise the filled end alone. */
  function intervalAnswer(type, v) {
    var fmt = type === 'date-range' ? U().fmtDate : type === 'datetime-range' ? U().fmtDT : function (x) { return x; };
    if (v.ini && v.fim) { return fmt(v.ini) + ' até ' + fmt(v.fim); }
    return v.ini ? fmt(v.ini) : (v.fim ? fmt(v.fim) : '');
  }

  /* Number and money answer in pt-BR through formatNumber (§3.1); decimals as the field's own setting. */
  function numberAnswer(f, v) {
    var R = window.ProameFieldRules;
    var n = R.normalizeField(f);
    var money = f.type === 'money';
    var dec = money ? 2 : (n.numberKind === 'decimal' ? n.decimals : 0);
    return R.formatNumber(R.parseNumber(v, R.isDecimalKind(f)), dec, { money: money });
  }

  /* Answers stored with a submission: [{ key, label, value, raw }]. `value` is the pt-BR display text (inbox, export);
     `raw` is canonical: number, YYYY-MM-DD / HH:MM / YYYY-MM-DDTHH:MM, boolean for checkbox, {ini, fim} for intervals. */
  function answersFor(fields, form) {
    var R = window.ProameFieldRules;
    var out = [];
    fields.forEach(function (f) {
      var v = readValue(f, form);
      var val;
      var raw = v;
      if (isInterval(f)) { val = intervalAnswer(f.type, v); }
      else if (f.type === 'checkbox') { val = v ? 'Sim' : 'Não'; }
      else if (NUMERIC[f.type]) { val = v === '' ? '' : numberAnswer(f, v); raw = v === '' ? '' : R.parseNumber(v, R.isDecimalKind(f)); }
      else { val = v; }
      out.push({ key: f.key, label: f.label, value: val, raw: raw });
      if (isChoice(f) && String(v) === OTHER) {
        var otherInput = form.elements[f.key + '_outro'];
        var other = otherInput ? otherInput.value.trim() : '';
        out.push({ key: f.key + '_outro', label: 'Qual?', value: other, raw: other });
      }
    });
    return out;
  }

  /* Outro pattern: choosing Outro shows its "Qual?" field, switching away hides it, clears its error and drops
     its required state. Focus does not move; the field comes next in DOM order. */
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    var key = t && t.getAttribute ? t.getAttribute('data-choice') : null;
    if (!key) { return; }
    var isOther = t.value === OTHER;
    var wrap = document.getElementById('o-' + key);
    var input = document.getElementById('f-' + key + '_outro');
    if (wrap && input) {
      wrap.hidden = !isOther;
      if (isOther) { input.setAttribute('aria-required', 'true'); }
      else {
        input.removeAttribute('aria-required'); setError({ key: key + '_outro' }, '', input);
        /* Drop the summary entry that points at the now-hidden field; hide the summary when it was the last. */
        var link = document.querySelector('#form-summary a[href="#f-' + key + '_outro"]');
        if (link) { var ul = link.closest('ul'); link.parentNode.remove(); if (ul && !ul.children.length) { U().errorSummary(document.getElementById('form-summary'), []); } }
      }
    }
    /* Dropdown helper text: the selected option's description (R3-1, > 6 options). */
    if (t.tagName === 'SELECT') {
      var help = document.getElementById('sh-' + key);
      var text = t.selectedIndex > 0 ? t.options[t.selectedIndex].getAttribute('data-text') || '' : '';
      if (help) { help.textContent = text; help.hidden = !text; }
    }
  });

  /* D17 lawyer-review warning (copy table, DESIGN.md): shown wherever a legal text is displayed. */
  var LEGAL_WARN = 'Aviso: texto pendente de revisão jurídica. O advogado do PROAME precisa revisar este texto antes do lançamento.';
  function legalNote() {
    return '<p class="alert-warn" role="note"><span class="alert-icon" aria-hidden="true">!</span><span>' + LEGAL_WARN + '</span></p>';
  }

  /* Consent (F1 step 3): label is the stored consentText; the term link opens the term dialog (X18). */
  function consentBlock() {
    var S = U().S;
    return '<div class="consent">' +
      '<div class="check"><input type="checkbox" id="f-consent" name="consent" aria-describedby="e-consent" aria-required="true">' +
      '<label for="f-consent">' + esc(S.consentText) + ' <span class="req" aria-hidden="true">*</span></label></div>' +
      '<p class="term-link"><button type="button" class="btn btn-text" data-term>Ler o termo completo (versão ' + esc(S.consentVersion) + ')</button></p>' +
      legalNote() +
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
      lines: ['Versão ' + S.consentVersion + ', de ' + U().fmtDate(t.date), S.termBody, S.termNote, LEGAL_WARN],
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
  function bindSubmit(form, fields, onValid, heading) {
    /* v4: per-field validation on blur; a field already in error re-checks on input so it clears as soon as it is corrected
       (Telefone too, through the contact rule). Same rules as validateAll; the summary is only updated on submit. */
    function checkOne(t) {
      var f = fields.filter(function (x) { return t.id === 'f-' + x.key || t.name === x.key; })[0];
      if (!f) { return; }
      var contact = contactErrors(fields, form);
      validateField(f, form);
      if (contact[f.key] && !readValue(f, form)) { setError(f, contact[f.key], controlOf(f, form)); }
    }
    form.addEventListener('focusout', function (ev) { if (ev.target && (ev.target.id || ev.target.name)) { checkOne(ev.target); } });
    form.addEventListener('input', function (ev) {
      var t = ev.target;
      if (!t || !(t.id || t.name) || t.getAttribute('aria-invalid') !== 'true') { return; }
      checkOne(t);
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var summary = document.getElementById('form-summary');
      var errors = validateAll(fields, form);
      if (errors.length) { U().errorSummary(summary, errors, heading); return; }
      U().errorSummary(summary, []);
      if (form.getAttribute('aria-busy') === 'true') { return; } /* double-submit guard */
      form.setAttribute('aria-busy', 'true');
      var submit = form.querySelector('[type="submit"]');
      if (submit) { submit.disabled = true; }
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
    validateFields: validateFields,
    answersFor: answersFor,
    consentBlock: consentBlock,
    legalNote: legalNote,
    turnstileBlock: turnstileBlock,
    helpButton: helpButton,
    bindSubmit: bindSubmit,
    contactRule: contactRule,
    CONTACT_KEY: CONTACT_KEY,
    OTHER: OTHER,
    openTermDialog: openTermDialog,
    openPageHelp: openPageHelp
  };
})();
