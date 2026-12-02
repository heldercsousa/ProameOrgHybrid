/* field-rules.js: single source of truth for field types, owned settings, legacy migration and the type switch
   (R4 design §3 and §4). Loaded before forms.js. Exposes window.ProameFieldRules.
   Business rules live here, not in the UI: forms.js and pages-admin-projects.js consume this file. */
(function () {
  'use strict';

  /* §3 picker order. label = text before " — " in the picker, format = text after it (empty when none). */
  var TYPES = [
    { key: 'text', label: 'Texto curto', group: 'Texto', format: '' },
    { key: 'textarea', label: 'Texto longo', group: 'Texto', format: '' },
    { key: 'email', label: 'E-mail', group: 'Texto', format: 'nome@exemplo.com' },
    { key: 'phone', label: 'Telefone', group: 'Texto', format: '(61) 99999-9999 ou +…' },
    { key: 'cep', label: 'CEP', group: 'Texto', format: '00000-000' },
    { key: 'nis', label: 'NIS (CadÚnico)', group: 'Texto', format: '000.00000.00-0' },
    { key: 'number', label: 'Número', group: 'Números', format: '1.234 ou 1.234,5' },
    { key: 'money', label: 'Valor em reais', group: 'Números', format: 'R$ 1.234,56' },
    { key: 'date', label: 'Data', group: 'Datas e horas', format: 'dd/mm/aaaa' },
    { key: 'time', label: 'Hora', group: 'Datas e horas', format: 'hh:mm (24 h)' },
    { key: 'datetime', label: 'Data e hora', group: 'Datas e horas', format: 'dd/mm/aaaa hh:mm' },
    { key: 'date-range', label: 'Intervalo de datas', group: 'Datas e horas', format: 'dd/mm/aaaa a dd/mm/aaaa' },
    { key: 'time-range', label: 'Intervalo de horas', group: 'Datas e horas', format: 'hh:mm a hh:mm' },
    { key: 'datetime-range', label: 'Intervalo de datas e horas', group: 'Datas e horas', format: 'dd/mm/aaaa hh:mm a …' },
    { key: 'select', label: 'Escolha única (lista de opções)', group: 'Escolha', format: '' },
    { key: 'checkbox', label: 'Sim/não (caixa de seleção)', group: 'Escolha', format: '' }
  ];

  /* Settings each type owns (beyond the common keys). Only these are ever stored on a field. */
  var TYPE_SETTINGS = {
    text: ['minLength', 'maxLength'],
    textarea: ['minLength', 'maxLength'],
    email: [],
    phone: [],
    cep: [],
    nis: [],
    number: ['numberKind', 'decimals', 'min', 'max'],
    money: ['min', 'max'],
    date: ['min', 'max'],
    time: ['min', 'max'],
    datetime: ['min', 'max'],
    'date-range': ['startRequired', 'endRequired', 'rule', 'min', 'max'],
    'time-range': ['startRequired', 'endRequired', 'rule', 'min', 'max'],
    'datetime-range': ['startRequired', 'endRequired', 'rule', 'min', 'max'],
    select: ['options', 'allowOther', 'display'],
    checkbox: []
  };

  /* Keys every field keeps, whatever its type. */
  var COMMON_KEYS = ['key', 'type', 'label', 'help', 'required', 'locked'];

  var DEFAULTS = {
    text: { maxLength: 200, cap: 500 },
    textarea: { maxLength: 1000, cap: 5000 },
    decimals: 2,
    rule: 'lt',
    display: 'auto',
    numberKind: 'integer'
  };

  var RULES = ['lt', 'lte', 'eq', 'none'];
  var DISPLAYS = ['auto', 'radios', 'select'];
  var NUMBER_KINDS = ['integer', 'decimal'];
  var INTERVALS = { 'date-range': 'date', 'time-range': 'time', 'datetime-range': 'datetime' };

  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function isInterval(type) { return has(INTERVALS, type); }
  function baseOf(type) { return isInterval(type) ? INTERVALS[type] : type; }
  function ownedKeys(type) { return COMMON_KEYS.concat(TYPE_SETTINGS[type] || []); }

  /* Derived `required` (§3.3): an interval is required when either end is. */
  function isRequired(f) {
    if (isInterval(f.type)) { return f.startRequired === true || f.endRequired === true; }
    return f.required === true;
  }

  /* Copy of f with only the keys its type owns, defaults filled, and legacy fields migrated (Review focus 3). */
  function normalizeField(f) {
    var o = {};
    var keep = ownedKeys(f.type);
    Object.keys(f).forEach(function (k) { if (keep.indexOf(k) >= 0) { o[k] = f[k]; } });

    if (isInterval(o.type)) {
      var legacy = typeof o.startRequired !== 'boolean' && typeof o.endRequired !== 'boolean';
      if (legacy) { o.startRequired = o.required === true; o.endRequired = o.required === true; }
      o.startRequired = o.startRequired === true;
      o.endRequired = o.endRequired === true;
      if (RULES.indexOf(o.rule) < 0) { o.rule = DEFAULTS.rule; }
      o.required = o.startRequired || o.endRequired;
    } else {
      o.required = o.required === true;
    }

    if (o.type === 'number') {
      if (NUMBER_KINDS.indexOf(o.numberKind) < 0) { o.numberKind = DEFAULTS.numberKind; }
      if (o.numberKind === 'decimal' && typeof o.decimals !== 'number') { o.decimals = DEFAULTS.decimals; }
    }
    if (o.type === 'text' || o.type === 'textarea') {
      if (typeof o.maxLength !== 'number') { o.maxLength = DEFAULTS[o.type].maxLength; }
    }
    if (o.type === 'select') {
      if (DISPLAYS.indexOf(o.display) < 0) { o.display = DEFAULTS.display; }
      if (!Array.isArray(o.options)) { o.options = []; }
    }
    return o;
  }

  /* Fixed date limit carried to a datetime limit: start and end of that day (§3.2 "Hoje" wording). */
  function dateToDatetimeLimit(value, side) {
    if (typeof value !== 'string' || value === 'today') { return value; }
    return value + (side === 'min' ? 'T00:00' : 'T23:59');
  }

  /* §4 type-switch rule. label, help, required, locked are kept; owned settings of the new type are kept only
     when the same family carries them; everything else is dropped. Result is normalized. */
  function switchType(f, newType) {
    var src = normalizeField(f);
    var o = {};
    var keep = ownedKeys(newType);
    Object.keys(src).forEach(function (k) { if (keep.indexOf(k) >= 0) { o[k] = src[k]; } });
    o.type = newType;

    // Text lengths: text <-> textarea, re-clamped to the new cap.
    if ((f.type === 'text' || f.type === 'textarea') && (newType === 'text' || newType === 'textarea')) {
      if (has(src, 'maxLength')) { o.maxLength = Math.min(src.maxLength, DEFAULTS[newType].cap); }
    }

    // Limits: same base family carries min/max; a fixed date becomes start/end of day for datetime.
    var fromBase = baseOf(f.type);
    var toBase = baseOf(newType);
    if (keep.indexOf('min') >= 0 && fromBase !== toBase) {
      if (fromBase === 'date' && toBase === 'datetime') {
        if (has(src, 'min')) { o.min = dateToDatetimeLimit(src.min, 'min'); }
        if (has(src, 'max')) { o.max = dateToDatetimeLimit(src.max, 'max'); }
      } else {
        delete o.min;
        delete o.max;
      }
    }

    // Intervals: switching to an interval sets both ends from required; interval to interval keeps the ends.
    if (isInterval(newType)) {
      if (!isInterval(f.type)) { o.startRequired = src.required === true; o.endRequired = src.required === true; }
      if (RULES.indexOf(o.rule) < 0) { o.rule = DEFAULTS.rule; }
    }

    o.required = isRequired(src);
    return normalizeField(o);
  }

  /* ---- §3.1-3.4 values, limits and runtime validation (§4 order). Internal calls go through `api` so tests can
     override api._now. ---- */
  var api = {};

  var MSG = {
    required: 'Preencha este campo.',
    choose: 'Escolha uma opção.',
    checkbox: 'Marque esta opção para continuar.',
    number: 'Informe um número válido.',
    startRequired: 'Informe o início.',
    endRequired: 'Informe o fim.',
    ruleLt: 'O fim deve ser depois do início.',
    ruleLte: 'O fim deve ser igual ou depois do início.',
    ruleEq: 'O fim deve ser igual ao início.'
  };

  var FORMAT_RE = {
    date: /^\d{4}-\d{2}-\d{2}$/,
    time: /^([01]\d|2[0-3]):[0-5]\d$/,
    datetime: /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/
  };
  var FORMAT_MSG = {
    date: 'Informe uma data válida.',
    time: 'Informe um horário válido.',
    datetime: 'Informe uma data e hora válida.'
  };
  var NOUN = { number: 'um valor', money: 'um valor', date: 'uma data', datetime: 'uma data e hora', time: 'um horário' };

  function isEmptyValue(v) { return v === undefined || v === null || (typeof v === 'string' && v.trim() === ''); }

  /* "Hoje" = local calendar date in America/Sao_Paulo (§3.2). */
  function today() {
    var parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(api._now());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    return o.year + '-' + o.month + '-' + o.day;
  }

  /* pt-BR number input to a JS number: "R$ 1.234,56" -> 1234.56. "." is a thousands separator, "," the decimal point. */
  function parseNumber(str) {
    if (typeof str === 'number') { return str; }
    if (typeof str !== 'string') { return NaN; }
    var s = str.replace(/R\$/g, '').replace(/\s/g, '').replace(/\./g, '');
    if (!/\d/.test(s) || !/^-?\d*(,\d*)?$/.test(s)) { return NaN; }
    return Number(s.replace(',', '.'));
  }

  function groupInt(digits) { return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  /* pt-BR display: "1.234.567", "1.234,56", "R$ 1.234,56" (money, 2 decimals unless given). */
  function formatNumber(n, decimals, opts) {
    var money = !!(opts && opts.money);
    var d = typeof decimals === 'number' ? decimals : (money ? 2 : 0);
    var parts = Math.abs(n).toFixed(d).split('.');
    var body = groupInt(parts[0]) + (d > 0 ? ',' + parts[1] : '');
    return (n < 0 ? '-' : '') + (money ? 'R$ ' : '') + body;
  }

  /* Live input formatting. caretFromRight = characters between the caret and the end of str; the returned
     caretFromRight keeps the caret next to the same digits (digits to its right are counted, separators are not). */
  function formatLive(str, kind, decimals, allowNeg, caretFromRight) {
    var raw = str === undefined || str === null ? '' : String(str);
    var neg = !!allowNeg && raw.charAt(0) === '-';
    var caret = Math.min(Math.max(typeof caretFromRight === 'number' ? caretFromRight : 0, 0), raw.length);
    var rightDigits = (raw.slice(raw.length - caret).match(/\d/g) || []).length;
    var isInt = kind === 'integer';
    var intPart;
    var fracPart = null;
    if (isInt) {
      intPart = raw.replace(/\D/g, '');
    } else {
      var ci = raw.indexOf(',');
      intPart = (ci < 0 ? raw : raw.slice(0, ci)).replace(/\D/g, '');
      if (ci >= 0) { fracPart = raw.slice(ci + 1).replace(/\D/g, '').slice(0, decimals); }
    }
    intPart = intPart.replace(/^0+(?=\d)/, '');
    var text = (neg ? '-' : '') + groupInt(intPart) + (fracPart !== null ? ',' + fracPart : '');

    var caretOut = rightDigits === 0 ? 0 : text.length;
    if (rightDigits > 0) {
      var seen = 0;
      for (var i = text.length - 1; i >= 0; i--) {
        if (/\d/.test(text.charAt(i))) {
          seen++;
          if (seen === rightDigits) { caretOut = text.length - i; break; }
        }
      }
    }
    return { text: text, caretFromRight: caretOut };
  }

  /* Decimal places of a JS number (stored values are canonical, so String() is exact enough). */
  function decimalPlaces(n) {
    var s = String(n);
    var i = s.indexOf('.');
    return i < 0 ? 0 : s.length - i - 1;
  }

  /* Decimal places allowed for a number field (§3.1): money always 2, integer 0, decimal = decimals. */
  function decimalsOf(f) {
    if (baseOf(f.type) === 'money') { return 2; }
    return f.numberKind === 'decimal' ? f.decimals : 0;
  }

  /* §3.1: a blank number/money min is 0 (negatives must be enabled with a negative min). Other types: the resolved limit. */
  function effectiveMin(f) {
    var base = baseOf(f.type);
    if (base === 'number' || base === 'money') { return isEmptyValue(f.min) ? 0 : Number(f.min); }
    return resolveLimit(f, 'min');
  }

  /* Canonical limit for a side, or null for "no limit". "today" resolves through today(); datetime gets 00:00 / 23:59. */
  function resolveLimit(f, side) {
    var base = baseOf(f.type);
    var raw = f[side];
    if (base === 'number' || base === 'money') {
      if (side === 'min') { return effectiveMin(f); }
      return isEmptyValue(raw) ? null : Number(raw);
    }
    if (isEmptyValue(raw)) { return null; }
    if (raw === 'today') {
      var d = today();
      if (base === 'datetime') { return d + (side === 'min' ? 'T00:00' : 'T23:59'); }
      return d;
    }
    return String(raw);
  }

  /* One comparator for every value kind: numbers compare numerically, canonical date/time strings lexically. */
  function compareValues(a, b) { return a < b ? -1 : (a > b ? 1 : 0); }

  function isRealDate(iso) {
    var p = iso.slice(0, 10).split('-').map(Number);
    return new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDate() === p[2];
  }

  function formatDateBR(iso) { var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function formatDateTimeBR(s) { var p = s.split('T'); return formatDateBR(p[0]) + ' ' + p[1]; }

  /* Limit as shown in a message: "hoje" for the Hoje mode, otherwise the value in pt-BR. */
  function limitText(f, side, canon) {
    if (f[side] === 'today') { return 'hoje'; }
    switch (baseOf(f.type)) {
      case 'number': return formatNumber(canon, decimalsOf(f));
      case 'money': return formatNumber(canon, 2, { money: true });
      case 'date': return formatDateBR(canon);
      case 'datetime': return formatDateTimeBR(canon);
      default: return canon;
    }
  }

  /* Step 4 (range) for one filled value. minV / maxV are resolved canonical limits or null. */
  function outOfRange(f, value, minV, maxV) {
    var below = minV !== null && compareValues(value, minV) < 0;
    var above = maxV !== null && compareValues(value, maxV) > 0;
    if (!below && !above) { return null; }
    var base = baseOf(f.type);
    var lo = minV === null ? null : limitText(f, 'min', minV);
    var hi = maxV === null ? null : limitText(f, 'max', maxV);
    var noun = NOUN[base];
    if (lo !== null && hi !== null) { return 'Informe ' + noun + ' entre ' + lo + ' e ' + hi + '.'; }
    if (lo !== null) { return 'Informe ' + noun + ' a partir de ' + lo + '.'; }
    return 'Informe ' + noun + ' até ' + hi + '.';
  }

  /* Steps 2-4 for one filled value (no required check). Returns a message or null. */
  function checkValue(f, base, value) {
    if (isEmptyValue(value)) { return null; }
    if (base === 'number' || base === 'money') {
      var n = typeof value === 'number' ? value : parseNumber(value);
      var integerOnly = base === 'number' && f.numberKind !== 'decimal';
      if (!isFinite(n) || (integerOnly && !Number.isInteger(n))) { return MSG.number; }
      var d = decimalsOf(f);
      if (decimalPlaces(n) > d) { return 'Use até ' + d + ' casas decimais.'; }
      return outOfRange(f, n, resolveLimit(f, 'min'), resolveLimit(f, 'max'));
    }
    if (base === 'text' || base === 'textarea') {
      var s = String(value);
      if (f.minLength > 0 && s.length < f.minLength) { return 'Escreva pelo menos ' + f.minLength + ' caracteres.'; }
      if (typeof f.maxLength === 'number' && s.length > f.maxLength) { return 'Escreva até ' + f.maxLength + ' caracteres.'; }
      return null;
    }
    if (FORMAT_RE[base]) {
      var v = String(value);
      var ok = FORMAT_RE[base].test(v) && (base === 'time' || isRealDate(v));
      if (!ok) { return FORMAT_MSG[base]; }
      return outOfRange(f, v, resolveLimit(f, 'min'), resolveLimit(f, 'max'));
    }
    return null; // formats owned by forms.js (email, phone, cep, nis, select, checkbox)
  }

  function validateSingle(f, base, value) {
    if (isEmptyValue(value)) {
      if (!f.required) { return null; }
      return f.type === 'select' ? MSG.choose : MSG.required;
    }
    return checkValue(f, base, value);
  }

  /* Interval (§3.3, §4): required per end, then each filled end, then the cross-end rule when both ends are filled. */
  function validateInterval(f, value) {
    var base = baseOf(f.type);
    var v = value || {};
    var ini = isEmptyValue(v.ini) ? '' : String(v.ini);
    var fim = isEmptyValue(v.fim) ? '' : String(v.fim);
    if (f.startRequired && !ini) { return MSG.startRequired; }
    if (f.endRequired && !fim) { return MSG.endRequired; }
    var iniMsg = checkValue(f, base, ini);
    if (iniMsg) { return iniMsg; }
    var fimMsg = checkValue(f, base, fim);
    if (fimMsg) { return fimMsg; }
    if (ini && fim && f.rule !== 'none') {
      var c = compareValues(ini, fim);
      if (f.rule === 'lt' && c >= 0) { return MSG.ruleLt; }
      if (f.rule === 'lte' && c > 0) { return MSG.ruleLte; }
      if (f.rule === 'eq' && c !== 0) { return MSG.ruleEq; }
    }
    return null;
  }

  /* Runtime validation (§4 order): required -> format -> type limits -> range -> cross-end. Returns a pt-BR message or null. */
  function validateValue(field, value) {
    var f = normalizeField(field);
    if (f.type === 'checkbox') { return f.required && value !== true ? MSG.checkbox : null; }
    if (isInterval(f.type)) { return validateInterval(f, value); }
    return validateSingle(f, baseOf(f.type), value);
  }

  api.TYPES = TYPES;
  api.TYPE_SETTINGS = TYPE_SETTINGS;
  api.DEFAULTS = DEFAULTS;
  api.normalizeField = normalizeField;
  api.switchType = switchType;
  api.isRequired = isRequired;
  api._now = function () { return new Date(); };
  api.today = today;
  api.parseNumber = parseNumber;
  api.formatNumber = formatNumber;
  api.formatLive = formatLive;
  api.effectiveMin = effectiveMin;
  api.resolveLimit = resolveLimit;
  api.validateValue = validateValue;
  window.ProameFieldRules = api;
})();
