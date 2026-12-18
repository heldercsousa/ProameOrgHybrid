// Admin Configurações (Configuracoes.razor): settings that change rarely. Today: the document PDF size cap.
// Validation lives in admin-rules.js (the API settings service in the target stack).
import { addRoute } from '../router.js';
import { getSettings, saveSettings } from '../store.js';
import { validateSettings } from '../admin-rules.js';
import { icon, toast, adorned } from '../ui.js';

let draft = { editalMaxMb: '' };

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function errNode(id, message) {
  const err = el('span', 'err');
  err.id = id;
  err.innerHTML = icon('err');
  err.append(document.createTextNode(message));
  return err;
}

function draw(main, errors = {}) {
  const top = el('div', 'main-top');
  const head = el('div');
  const h1 = el('h1', 't-h1', 'Configurações');
  h1.tabIndex = -1;
  head.append(h1, el('p', 'muted', 'Ajustes do site que mudam pouco.'));
  top.append(head);

  // <!-- MudForm > MudNumericField T="int" Min=1 Max=50 Label HelperText Error ErrorText -->
  const form = el('form', 'panel stack cfg-form');
  form.noValidate = true;
  const n = Object.keys(errors).length;
  if (n) {
    const sum = el('div', 'note note--err');
    sum.setAttribute('role', 'alert');
    sum.innerHTML = icon('err');
    sum.append(el('p', '', n === 1 ? 'Falta corrigir 1 item.' : `Faltam corrigir ${n} itens.`));
    form.append(sum);
  }
  const f = el('div', 'field');
  const lb = el('label', '', 'Tamanho máximo do PDF do documento (MB)');
  lb.htmlFor = 'cfg-max';
  const input = el('input', 'input');
  input.id = 'cfg-max';
  input.type = 'text';
  input.inputMode = 'numeric';
  input.value = draft.editalMaxMb;
  input.addEventListener('input', () => { draft.editalMaxMb = input.value; });
  const help = el('span', 'help', 'PDFs maiores que isso não são aceitos.');
  help.id = 'cfg-max-help';
  f.append(lb, adorned('doc', input), help);
  const described = [help.id];
  if (errors.editalMaxMb) {
    input.setAttribute('aria-invalid', 'true');
    f.append(errNode('cfg-max-err', errors.editalMaxMb));
    described.push('cfg-max-err');
  }
  input.setAttribute('aria-describedby', described.join(' '));
  const save = el('button', 'btn btn--filled', 'Salvar');
  save.type = 'submit';
  form.append(f, save);
  form.addEventListener('submit', (e) => { e.preventDefault(); submit(main); });

  main.replaceChildren(top, form);
  if (n) input.focus();
}

function submit(main) {
  const v = validateSettings(draft);
  if (!v.ok) { draw(main, v.errors); return; }
  saveSettings(v.value);
  draft = { editalMaxMb: String(v.value.editalMaxMb) };
  draw(main);
  toast('Configurações salvas.');
}

addRoute('#/admin/configuracoes', (main) => { draft = { editalMaxMb: String(getSettings().editalMaxMb) }; draw(main); }, 'admin');
