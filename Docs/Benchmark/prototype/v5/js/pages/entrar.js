// Admin sign-in (Entrar.razor, route /admin/entrar, bare auth layout): e-mail + senha.
// Prototype only: a listed admin e-mail plus any non-empty password signs in, and both fields
// start filled so stakeholders only press Entrar (never carried into the real app). The final code
// checks the credentials with ASP.NET Core Identity (SignInManager.PasswordSignInAsync) in the API.
import { addRoute, go } from '../router.js';
import { getAdmins, signIn } from '../store.js';
import { findAdminByEmail, safeReturn } from '../admin-rules.js';
import { icon, adorned } from '../ui.js';

let draft = { email: '', password: '' };

const demoDraft = () => ({ email: getAdmins()[0]?.email ?? '', password: 'prototipo' });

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

function field(id, key, label, type, autocomplete, error) {
  // <!-- MudTextField Label Variant.Outlined (InputType.Email | InputType.Password) Error ErrorText -->
  const f = el('div', 'field');
  const lb = el('label', '', label);
  lb.htmlFor = id;
  const input = el('input', 'input');
  input.id = id;
  input.type = type;
  input.autocomplete = autocomplete;
  input.setAttribute('aria-required', 'true');
  input.value = draft[key];
  input.addEventListener('input', () => { draft[key] = input.value; });
  f.append(lb, adorned(type === 'text' ? 'person' : '', input));
  if (error) {
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', `${id}-err`);
    f.append(errNode(`${id}-err`, error));
  }
  return f;
}

/** The `volta` query value of the current hash, if it is a safe admin path. */
function volta() {
  const q = location.hash.split('?')[1] ?? '';
  return safeReturn(new URLSearchParams(q).get('volta'));
}

function draw(main, errors = {}, wrong = false) {
  // <!-- MudCard Elevation="0" Outlined="true" > MudForm -->
  const card = el('form', 'auth-card');
  card.noValidate = true;
  const h1 = el('h1', 't-h2', 'Entrar');
  h1.tabIndex = -1;
  card.append(h1, el('p', 'muted', 'Área da equipe do PROAME.'));

  const n = Object.keys(errors).length;
  if (n || wrong) {
    // <!-- MudAlert Severity.Error -->
    const sum = el('div', 'note note--err auth-sum');
    sum.setAttribute('role', 'alert');
    sum.innerHTML = icon('err');
    sum.append(el('p', '', wrong ? 'E-mail ou senha incorretos.' : n === 1 ? 'Falta corrigir 1 item.' : `Faltam corrigir ${n} itens.`));
    card.append(sum);
  }

  card.append(
    field('l-mail', 'email', 'E-mail', 'email', 'username', errors.email),
    field('l-pw', 'password', 'Senha', 'password', 'current-password', errors.password),
  );
  // <!-- MudButton ButtonType.Submit Variant.Filled -->
  const send = el('button', 'btn btn--filled', 'Entrar');
  send.type = 'submit';
  card.append(send);
  card.append(el('p', 'group-note', 'Protótipo: os dados de acesso já vêm preenchidos. É só escolher Entrar.'));
  card.addEventListener('submit', (e) => { e.preventDefault(); submit(main); });

  const back = el('a', 'btn btn--text auth-back');
  back.href = '#/inicio';
  back.innerHTML = icon('back');
  back.append(document.createTextNode('Voltar ao site'));

  main.replaceChildren(card, back);
  if (n || wrong) main.querySelector(errors.email || wrong || !errors.password ? '#l-mail' : '#l-pw').focus();
}

function submit(main) {
  const errors = {};
  if (!draft.email.trim()) errors.email = 'Informe seu e-mail.';
  if (!draft.password) errors.password = 'Informe sua senha.';
  if (Object.keys(errors).length) { draw(main, errors); return; }
  const admin = findAdminByEmail(getAdmins(), draft.email);
  if (!admin) { draft.password = ''; draw(main, {}, true); return; }
  signIn(admin.id);
  draft = { email: '', password: '' };
  go(volta() ?? '#/admin/hoje');
}

addRoute('#/admin/entrar', (main) => { draft = demoDraft(); draw(main); }, 'auth');
