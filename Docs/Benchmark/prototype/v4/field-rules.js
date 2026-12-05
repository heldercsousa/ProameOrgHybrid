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
    { key: 'nis', label: 'Número NIS (CadÚnico)', group: 'Texto', format: '000.00000.00-0' },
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

  /* W5-01 (DESIGN §5.11): in decimal and money fields a lone "." followed by 1-2 digits at the end is the decimal point.
     DOT_DECIMAL_LIVE is the same test while typing, where "12." is still open and reads as "12,". Integers never use it. */
  var DOT_DECIMAL = /^[^,.]*\.\d{1,2}$/;
  var DOT_DECIMAL_LIVE = /^[^,.]*\.\d{0,2}$/;
  var MAX_ABS = 999999999999.99; /* W5-03: 999.999.999.999,99 */
  var MAX_ABS_MSG = 'Use um valor de até 999.999.999.999,99.';

  /* pt-BR number input to a JS number: "R$ 1.234,56" -> 1234.56. "." is a thousands separator, "," the decimal point.
     decimalKind (decimal and money fields only) reads a lone "." followed by 1-2 digits as the decimal point (W5-01). */
  function parseNumber(str, decimalKind) {
    if (typeof str === 'number') { return str; }
    if (typeof str !== 'string') { return NaN; }
    var s = str.replace(/R\$/g, '').replace(/\s/g, '');
    s = decimalKind && DOT_DECIMAL.test(s) ? s.replace('.', ',') : s.replace(/\./g, '');
    if (!/\d/.test(s) || !/^-?\d*(,\d*)?$/.test(s)) { return NaN; }
    return Number(s.replace(',', '.'));
  }

  /* W5-02 (DESIGN §5.11): paste into a decimal or money field. Drops "R$", spaces and letters; the last "," or "." followed by
     1-2 digits at the end is the decimal separator, every other separator is a thousands separator. Returns pt-BR text
     ("1,234.56" and "1.234,56" both give "1234,56") or null when there is no digit to paste. */
  function normalizePaste(text) {
    var raw = text === undefined || text === null ? '' : String(text);
    var neg = /^\s*-/.test(raw) ? '-' : '';
    var s = raw.replace(/R\$/g, '').replace(/[^\d,.]/g, '');
    if (!/\d/.test(s)) { return null; }
    var m = s.match(/^(.*)[,.](\d{1,2})$/);
    var intDigits = (m ? m[1] : s).replace(/[,.]/g, '');
    return neg + intDigits + (m ? ',' + m[2] : '');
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
    /* W5-01: same decimal-point rule as parseNumber, applied in place (one character, so the caret math holds). */
    if (kind !== 'integer' && DOT_DECIMAL_LIVE.test(raw.replace(/R\$/g, '').replace(/\s/g, ''))) { raw = raw.replace('.', ','); }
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

  /* True for money and decimal number fields (the kinds that accept a decimal point, W5-01/W5-02). */
  function isDecimalKind(f) {
    var n = normalizeField(f);
    return baseOf(n.type) === 'money' || n.numberKind === 'decimal';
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
    if (p[1] < 1 || p[1] > 12) { return false; } /* W5-06: month 13 would roll over into the next year */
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
      var n = typeof value === 'number' ? value : parseNumber(value, isDecimalKind(f));
      var integerOnly = base === 'number' && f.numberKind !== 'decimal';
      if (!isFinite(n) || (integerOnly && !Number.isInteger(n))) { return MSG.number; }
      if (Math.abs(n) > MAX_ABS) { return MAX_ABS_MSG; }
      var d = decimalsOf(f);
      if (decimalPlaces(n) > d) { return 'Use até ' + d + ' casas decimais.'; }
      return outOfRange(f, n, resolveLimit(f, 'min'), resolveLimit(f, 'max'));
    }
    if (base === 'text' || base === 'textarea') {
      var s = String(value);
      if (f.minLength > 0 && s.trim().length < f.minLength) { return 'Escreva pelo menos ' + f.minLength + ' caracteres.'; }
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

  /* Interval (§3.3, §4): required per end, then each filled end, then the cross-end rule when both ends are filled.
     Returns { msg, end } where end = 'ini' | 'fim' names the input to mark, or null when valid. */
  function validateInterval(f, value) {
    var base = baseOf(f.type);
    var v = value || {};
    var ini = isEmptyValue(v.ini) ? '' : String(v.ini);
    var fim = isEmptyValue(v.fim) ? '' : String(v.fim);
    if (f.startRequired && !ini) { return { msg: MSG.startRequired, end: 'ini' }; }
    if (f.endRequired && !fim) { return { msg: MSG.endRequired, end: 'fim' }; }
    var iniMsg = checkValue(f, base, ini);
    if (iniMsg) { return { msg: iniMsg, end: 'ini' }; }
    var fimMsg = checkValue(f, base, fim);
    if (fimMsg) { return { msg: fimMsg, end: 'fim' }; }
    if (ini && fim && f.rule !== 'none') {
      var c = compareValues(ini, fim);
      if (f.rule === 'lt' && c >= 0) { return { msg: MSG.ruleLt, end: 'fim' }; }
      if (f.rule === 'lte' && c > 0) { return { msg: MSG.ruleLte, end: 'fim' }; }
      if (f.rule === 'eq' && c !== 0) { return { msg: MSG.ruleEq, end: 'fim' }; }
    }
    return null;
  }

  /* Per-end runtime check for an interval value {ini, fim} (§3.3, §4). '' = empty end.
     Returns { msg, end: 'ini'|'fim' } for the input to mark aria-invalid, or null when valid. */
  function validateRange(field, value) {
    var f = normalizeField(field);
    return isInterval(f.type) ? validateInterval(f, value) : null;
  }

  /* Runtime validation (§4 order): required -> format -> type limits -> range -> cross-end. Returns a pt-BR message or null.
     Intervals delegate to validateRange, so the message and the per-end attribution never diverge. */
  function validateValue(field, value) {
    var f = normalizeField(field);
    if (f.type === 'checkbox') { return f.required && value !== true ? MSG.checkbox : null; }
    if (isInterval(f.type)) { var r = validateRange(f, value); return r ? r.msg : null; }
    return validateSingle(f, baseOf(f.type), value);
  }

  /* ---- §3.5 hints (what the person sees before any error) ---- */
  var NOUN_SIMPLE = { date: 'data', time: 'hora', datetime: 'data e hora' };
  var RULE_HINT = { lt: MSG.ruleLt, lte: MSG.ruleLte, eq: MSG.ruleEq };

  function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* Lower-case limit phrase ("entre A e B", "a partir de A", "até B") or '' when there is no limit to describe.
     Numbers: a blank min or a min of 0 is not described (§3.5). Dates and datetimes read "de A a B". */
  function limitSentence(f) {
    var base = baseOf(f.type);
    var numeric = base === 'number' || base === 'money';
    var minSet = !isEmptyValue(f.min);
    var maxSet = !isEmptyValue(f.max);
    var lo = minSet ? limitText(f, 'min', resolveLimit(f, 'min')) : null;
    var hi = maxSet ? limitText(f, 'max', resolveLimit(f, 'max')) : null;
    if (minSet && maxSet) {
      return base === 'date' || base === 'datetime' ? 'de ' + lo + ' a ' + hi : 'entre ' + lo + ' e ' + hi;
    }
    if (minSet && (!numeric || Number(f.min) !== 0)) { return 'a partir de ' + lo; }
    if (maxSet) { return 'até ' + hi; }
    return '';
  }

  function hint(field) {
    var f = normalizeField(field);
    var base = baseOf(f.type);
    var out = [];
    var s = limitSentence(f);
    if (s) {
      if (base === 'money') { out.push('Valor em reais, ' + s + '.'); }
      else if (isInterval(f.type)) { out.push('Início e fim: ' + s + '.'); }
      else { out.push(capitalize(s) + '.'); }
    }
    if (base === 'number' && f.numberKind === 'decimal') { out.push('Até ' + f.decimals + ' casas decimais.'); }
    if ((base === 'text' || base === 'textarea') && f.minLength > 0) { out.push('Mínimo de ' + f.minLength + ' caracteres.'); }
    if (isInterval(f.type) && RULE_HINT[f.rule]) { out.push(RULE_HINT[f.rule]); }
    return out.join(' ');
  }

  /* ---- §4 configuration matrix, checked live and on save. Returns [{id, level, setting, msg}] in C-number order. ---- */
  var C1_NEG_MIN = 'Para aceitar valores negativos, informe um mínimo negativo.';
  var C1_MSG = 'O mínimo não pode ser maior que o máximo.';

  function isWhole(v) { return typeof v === 'number' && Number.isInteger(v); }

  /* Options that count toward the list size and duplicates: non-blank entries, plus "Outro" when allowed. */
  function selectEntries(f) {
    var list = (Array.isArray(f.options) ? f.options : []).filter(function (o) { return !isEmptyValue(o); })
      .map(function (o) { return String(o).trim(); });
    if (f.allowOther) { list.push('Outro'); }
    return list;
  }

  function checkConfig(field) {
    var f = normalizeField(field);
    var base = baseOf(f.type);
    var iv = isInterval(f.type);
    var numeric = base === 'number' || base === 'money';
    var textLike = base === 'text' || base === 'textarea';
    var dateLike = !!FORMAT_RE[base];
    var minSet = !isEmptyValue(f.min);
    var maxSet = !isEmptyValue(f.max);
    var out = [];
    function add(id, level, setting, msg) { out.push({ id: id, level: level, setting: setting, msg: msg }); }
    var lo = dateLike ? resolveLimit(f, 'min') : null;
    var hi = dateLike ? resolveLimit(f, 'max') : null;

    // W5-04: a numeric min or max that is not a finite number. It gets C-19 alone; C-1..C-4, C-6 and C-18 skip that setting.
    var minBad = numeric && minSet && !isFinite(Number(f.min));
    var maxBad = numeric && maxSet && !isFinite(Number(f.max));

    // C-1: effective min > max (blank number min counts as 0; "Hoje" resolved now)
    if (numeric) {
      if (!minBad && !maxBad && maxSet && effectiveMin(f) > Number(f.max)) { add('C-1', 'block', 'min', isEmptyValue(f.min) ? C1_NEG_MIN : C1_MSG); }
    } else if (textLike) {
      if (isWhole(f.minLength) && isWhole(f.maxLength) && f.minLength > f.maxLength) { add('C-1', 'block', 'minLength', C1_MSG); }
    } else if (dateLike && lo !== null && hi !== null && compareValues(lo, hi) > 0) {
      add('C-1', 'block', 'min', C1_MSG);
    }

    // C-2: min = max (warning)
    // C-2 is suppressed for a date range when C-17 fires for the same range (W5-07: one message per problem)
    if (numeric && minSet && maxSet && !minBad && !maxBad && Number(f.min) === Number(f.max)) { add('C-2', 'warn', 'max', 'Só um valor será aceito.'); }
    if (dateLike && lo !== null && hi !== null && lo === hi && !(iv && f.rule === 'lt')) { add('C-2', 'warn', 'max', 'Só um valor será aceito.'); }

    // C-3: integer kind with fractional limits
    if (base === 'number' && f.numberKind !== 'decimal') {
      if (minSet && !minBad && !Number.isInteger(Number(f.min))) { add('C-3', 'block', 'min', 'Use números inteiros no mínimo e no máximo.'); }
      if (maxSet && !maxBad && !Number.isInteger(Number(f.max))) { add('C-3', 'block', 'max', 'Use números inteiros no mínimo e no máximo.'); }
    }

    // C-4: more decimals than the field allows (money 2, decimal kind = decimals)
    if (numeric && (base === 'money' || f.numberKind === 'decimal')) {
      var d = decimalsOf(f);
      if (minSet && !minBad && decimalPlaces(Number(f.min)) > d) { add('C-4', 'block', 'min', 'Use no máximo ' + d + ' casas decimais.'); }
      if (maxSet && !maxBad && decimalPlaces(Number(f.max)) > d) { add('C-4', 'block', 'max', 'Use no máximo ' + d + ' casas decimais.'); }
    }

    // C-5: decimal places outside 1-4
    if (base === 'number' && f.numberKind === 'decimal' && !(Number.isInteger(f.decimals) && f.decimals >= 1 && f.decimals <= 4)) {
      add('C-5', 'block', 'decimals', 'Escolha de 1 a 4 casas decimais.');
    }

    // C-6: money cannot be negative
    if (base === 'money' && minSet && !minBad && Number(f.min) < 0) { add('C-6', 'block', 'min', 'Valor em reais não pode ser negativo.'); }

    // C-7a / C-7b / C-8: text lengths
    if (textLike) {
      var cap = DEFAULTS[base].cap;
      if (!isWhole(f.maxLength) || f.maxLength < 1 || f.maxLength > cap) {
        add('C-7a', 'block', 'maxLength', 'Informe um número inteiro entre 1 e ' + cap + '.');
      }
      if (!isEmptyValue(f.minLength) && (!isWhole(f.minLength) || f.minLength < 0 || f.minLength > cap)) {
        add('C-7b', 'block', 'minLength', 'Informe um número inteiro entre 0 e ' + cap + '.');
      }
      /* W5-07: C-8 is suppressed when C-1 fires for the same length pair (minLength > maxLength). */
      var lengthPairBad = isWhole(f.minLength) && isWhole(f.maxLength) && f.minLength > f.maxLength;
      if (isWhole(f.minLength) && f.minLength > 0 && !f.required && !lengthPairBad) {
        add('C-8', 'warn', 'minLength', 'Vale quando a pessoa preencher.');
      }
    }

    // C-9 / C-10 / C-17: interval rules
    if (iv && f.rule === 'eq') {
      add('C-9', 'warn', 'rule', 'Com a regra "igual", início e fim terão o mesmo valor. Um campo simples de ' + NOUN_SIMPLE[base] + ' pode ser mais fácil.');
    }
    if (iv && !f.startRequired && !f.endRequired) {
      add('C-10', 'warn', 'startRequired', 'Campo opcional: a pessoa pode deixar início e fim em branco.');
    }

    // C-12 .. C-14: select options
    if (base === 'select') {
      var entries = selectEntries(f);
      if (f.display === 'radios' && entries.length > 6) {
        add('C-12', 'warn', 'display', 'Com mais de 6 opções, a lista suspensa é mais fácil de usar.');
      }
      if (entries.length < 2) { add('C-13', 'block', 'options', 'Informe pelo menos 2 opções.'); }
      var firstText = {};
      var reported = {};
      entries.forEach(function (text) {
        var key = text.toLowerCase();
        if (firstText[key] === undefined) { firstText[key] = text; }
        else if (!reported[key]) {
          reported[key] = true;
          add('C-14', 'block', 'options', 'A opção "' + firstText[key] + '" aparece mais de uma vez.');
        }
      });
    }

    // C-15: label
    if (isEmptyValue(f.label)) { add('C-15', 'block', 'label', 'Informe o rótulo do campo.'); }

    // C-16: "Data fixa" with no value (stored as an empty string; an absent key is "Sem limite")
    if (dateLike && f.min === '') { add('C-16', 'block', 'min', 'Informe a data do limite.'); }
    if (dateLike && f.max === '') { add('C-16', 'block', 'max', 'Informe a data do limite.'); }

    // C-17: lt with a single possible value
    if (iv && f.rule === 'lt' && lo !== null && hi !== null && lo === hi) {
      add('C-17', 'block', 'min', 'Com a regra "início antes do fim", os limites precisam permitir pelo menos dois valores.');
    }

    // C-18: numeric min or max beyond 999.999.999.999,99 in absolute value (W5-03)
    if (numeric && minSet && !minBad && Math.abs(Number(f.min)) > MAX_ABS) { add('C-18', 'block', 'min', MAX_ABS_MSG); }
    if (numeric && maxSet && !maxBad && Math.abs(Number(f.max)) > MAX_ABS) { add('C-18', 'block', 'max', MAX_ABS_MSG); }

    // C-19: numeric min or max that is not a finite number (W5-04). The id is an implementation choice (DESIGN §5.11 names only the message).
    if (minBad) { add('C-19', 'block', 'min', MSG.number); }
    if (maxBad) { add('C-19', 'block', 'max', MSG.number); }
    return out;
  }

  api.checkConfig = checkConfig;
  api.hint = hint;
  api.TYPES = TYPES;
  api.TYPE_SETTINGS = TYPE_SETTINGS;
  api.DEFAULTS = DEFAULTS;
  api.normalizeField = normalizeField;
  api.switchType = switchType;
  api.isRequired = isRequired;
  api._now = function () { return new Date(); };
  api.today = today;
  api.parseNumber = parseNumber;
  api.normalizePaste = normalizePaste;
  api.isDecimalKind = isDecimalKind;
  api.formatNumber = formatNumber;
  api.formatLive = formatLive;
  api.effectiveMin = effectiveMin;
  api.resolveLimit = resolveLimit;
  api.validateValue = validateValue;
  api.validateRange = validateRange;
  window.ProameFieldRules = api;
})();
