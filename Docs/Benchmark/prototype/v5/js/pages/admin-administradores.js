// Admin Administradores (Administradores.razor): who can sign in to the admin area.
// Validation lives in admin-rules.js; the final code invites the person by e-mail (ASP.NET Core Identity).
import { addRoute } from '../router.js';
import { getAdmins, addAdmin, removeAdmin, getSession, onChange } from '../store.js';
import { validateAdmin } from '../admin-rules.js';
import { icon, toast, confirmDialog, adorned } from '../ui.js';

let mounted = null;
let draft = { name: '', email: '' };
let errors = {};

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

function field(id, key, label, type, autocomplete) {
  // <!-- MudTextField Label Variant.Outlined Error ErrorText -->
  const f = el('div', 'field');
  const lb = el('label', '', label);
  lb.htmlFor = id;
  const input = el('input', 'input');
  input.id = id;
  input.type = type;
  input.autocomplete = autocomplete;
  input.value = draft[key];
  input.addEventListener('input', () => { draft[key] = input.value; });
  f.append(lb, adorned(type === 'text' ? 'person' : '', input));
  if (errors[key]) {
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', `${id}-err`);
    f.append(errNode(`${id}-err`, errors[key]));
  }
  return f;
}

function row(a, me) {
  // <!-- MudListItem: name + e-mail + (MudChip "Você" | MudIconButton Icon=Delete AriaLabel) -->
  const li = el('li', 'adm-row');
  li.dataset.id = a.id;
  const txt = el('span', 'txt');
  txt.append(el('strong', '', a.name), el('span', 'muted', a.email));
  li.append(txt);
  if (me) li.append(el('span', 'chip', 'Você'));
  else {
    const b = el('button', 'btn btn--text btn--icon');
    b.type = 'button';
    b.innerHTML = icon('trash');
    b.setAttribute('aria-label', `Remover ${a.name}`);
    b.addEventListener('click', () => onRemove(a));
    li.append(b);
  }
  return li;
}

async function onRemove(a) {
  const ok = await confirmDialog({
    title: `Remover ${a.name}?`,
    body: 'Essa pessoa não vai mais conseguir entrar na área da equipe.',
    confirmLabel: 'Remover',
    danger: true,
  });
  if (!ok) return;
  removeAdmin(a.id);
  toast(`${a.name} foi removido(a).`);
}

function render(main) {
  mounted = main;
  draft = { name: '', email: '' };
  errors = {};
  draw();
}

function draw(focusErr = false) {
  const main = mounted;
  if (!main?.isConnected) return;
  const me = getSession();
  const top = el('div', 'main-top');
  const head = el('div');
  const h1 = el('h1', 't-h1', 'Administradores');
  h1.tabIndex = -1;
  head.append(h1, el('p', 'muted', 'Quem pode entrar na área da equipe.'));
  top.append(head);

  const ul = el('ul', 'rows adm-rows');
  for (const a of getAdmins()) ul.append(row(a, a.id === me?.id));

  // <!-- MudForm: MudText h2 + two MudTextFields + MudButton Submit -->
  const form = el('form', 'panel stack adm-form');
  form.noValidate = true;
  form.setAttribute('aria-labelledby', 'adm-add');
  const h2 = el('h2', 't-h3', 'Adicionar administrador');
  h2.id = 'adm-add';
  form.append(h2);
  const n = Object.keys(errors).length;
  if (n) {
    const sum = el('div', 'note note--err');
    sum.setAttribute('role', 'alert');
    sum.innerHTML = icon('err');
    sum.append(el('p', '', n === 1 ? 'Falta corrigir 1 item.' : `Faltam corrigir ${n} itens.`));
    form.append(sum);
  }
  const add = el('button', 'btn btn--filled');
  add.type = 'submit';
  add.innerHTML = `${icon('add')}Adicionar`;
  form.append(
    field('adm-name', 'name', 'Nome', 'text', 'off'),
    field('adm-mail', 'email', 'E-mail', 'email', 'off'),
    el('p', 'group-note', 'No sistema final, a pessoa recebe um convite por e-mail para criar a senha.'),
    add,
  );
  form.addEventListener('submit', (e) => { e.preventDefault(); submit(); });

  main.replaceChildren(top, ul, form);
  if (focusErr && n) main.querySelector(errors.name ? '#adm-name' : '#adm-mail').focus();
}

function submit() {
  const v = validateAdmin(draft, getAdmins());
  errors = v.errors;
  if (!v.ok) { draw(true); return; }
  draft = { name: '', email: '' };
  const a = addAdmin(v.value);
  toast(`${a.name} foi adicionado(a).`);
}

onChange(() => draw());
addRoute('#/admin/administradores', render, 'admin');
