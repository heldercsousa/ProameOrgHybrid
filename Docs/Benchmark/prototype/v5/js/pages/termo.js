// Public Termo de privacidade page (Termo.razor, static SSR). The prototype shows the version the signup
// consent records; the full legal text is written by PROAME and edited in Páginas (a later pair).
import { addRoute } from '../router.js';
import { icon } from '../ui.js';

export const TERM_VERSION = '2026-11';

function render(main) {
  const h1 = document.createElement('h1');
  h1.className = 't-h1';
  h1.textContent = 'Termo de privacidade';
  h1.tabIndex = -1;
  const ver = document.createElement('p');
  ver.className = 'muted';
  ver.textContent = `Versão ${TERM_VERSION}`;
  const lead = document.createElement('p');
  lead.textContent = 'O PROAME usa os dados da inscrição só para organizar as turmas e falar com a família. '
    + 'Esses dados não aparecem no site e só a equipe do PROAME tem acesso a eles.';
  // <!-- MudAlert Severity.Info Variant.Text -->
  const note = document.createElement('div');
  note.className = 'note';
  note.setAttribute('role', 'note');
  note.innerHTML = icon('info');
  const t = document.createElement('span');
  t.textContent = 'O texto completo do termo será escrito pelo PROAME e publicado nesta página.';
  note.append(t);
  main.replaceChildren(h1, ver, lead, note);
}

addRoute('#/termo', render, 'public');
