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

  window.ProameFieldRules = {
    TYPES: TYPES,
    TYPE_SETTINGS: TYPE_SETTINGS,
    DEFAULTS: DEFAULTS,
    normalizeField: normalizeField,
    switchType: switchType,
    isRequired: isRequired
  };
})();
