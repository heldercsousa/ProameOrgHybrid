// Shared admin editor pieces (FormFieldSettings.razor): the switch control and the "Mostrar" / "Obrigatório"
// list of a public form. The consent checkbox is not listed: it is always shown and required (LGPD).
import { canReply, NO_REPLY_WARNING } from '../fields.js';
import { icon } from '../ui.js';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/** <!-- MudSwitch T="bool" Color.Primary Label --> */
export function switchControl(label, checked, onToggle) {
  const sw = el('button', 'switch');
  sw.type = 'button';
  sw.setAttribute('role', 'switch');
  const track = el('span', 'track');
  track.setAttribute('aria-hidden', 'true');
  sw.set = (on) => {
    sw.setAttribute('aria-checked', String(!!on));
    track.setAttribute('aria-checked', String(!!on));
  };
  sw.set(checked);
  sw.append(el('span', '', label), track);
  sw.addEventListener('click', () => {
    const next = sw.getAttribute('aria-checked') !== 'true';
    sw.set(next);
    onToggle(next);
  });
  return sw;
}

/**
 * One row per entry of `labels` ([key, label]); mutates `fields` (the editor draft) and calls `onChange`.
 * Returns the rows followed by the "cannot reply" warning.
 */
export function fieldSettings(fields, labels, onChange) {
  const box = el('div', 'field-rows');
  // <!-- MudAlert Severity.Warning (does not block saving) -->
  const warn = el('p', 'note note--warn reply-warn');
  warn.setAttribute('role', 'status');
  warn.innerHTML = icon('warn');
  warn.append(document.createTextNode(NO_REPLY_WARNING));
  const sync = () => { warn.hidden = canReply(fields); };

  for (const [key, label] of labels) {
    const row = el('div', 'field-row');
    row.dataset.f = key;
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', label);
    const required = switchControl('Obrigatório', fields[key].required, (on) => { fields[key].required = on; onChange(); });
    required.disabled = !fields[key].show;
    const show = switchControl('Mostrar', fields[key].show, (on) => {
      fields[key].show = on;
      if (!on) { fields[key].required = false; required.set(false); }
      required.disabled = !on;
      sync();
      onChange();
    });
    row.append(el('strong', '', label), show, required);
    box.append(row);
  }
  sync();
  box.append(warn);
  return box;
}
