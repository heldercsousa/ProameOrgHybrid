// Public Termo de privacidade page (Termo.razor, static SSR). The prototype shows the version the signup
// consent records and a clearly marked placeholder text; PROAME writes the final text with legal support.
import { addRoute } from '../router.js';
import { icon } from '../ui.js';

export const TERM_VERSION = '2026-11';

const SECTIONS = [
  ['Quais dados pedimos', ['Nome, data de nascimento, endereço, telefone e, quando o projeto pede, o número do CadÚnico. Cada projeto mostra no formulário só os campos de que precisa.']],
  ['Para que usamos', ['Para organizar as turmas, confirmar a vaga e falar com a família. Não usamos os dados para outra finalidade e não vendemos nem repassamos esses dados.']],
  ['Quem vê seus dados', ['Só a equipe do PROAME, depois de entrar com e-mail e senha na área da equipe. Os dados não aparecem em nenhuma página pública do site.']],
  ['Por quanto tempo guardamos', ['Enquanto a pessoa participa do projeto e pelo tempo que a lei exigir depois disso. Depois, os dados são apagados.']],
  ['Seus direitos', ['Pela Lei Geral de Proteção de Dados (LGPD), você pode pedir acesso aos seus dados, a correção de algo errado, a exclusão dos dados e retirar o seu consentimento a qualquer momento.']],
  ['Como pedir', ['Fale com a equipe do PROAME pessoalmente ou pelos contatos do site, informando o número de protocolo da inscrição, se tiver.']],
];

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function render(main) {
  const h1 = el('h1', 't-h1', 'Termo de privacidade');
  h1.tabIndex = -1;
  const ver = el('p', 'muted', `Versão ${TERM_VERSION}`);
  // <!-- MudAlert Severity.Warning Variant.Text -->
  const note = el('div', 'note');
  note.setAttribute('role', 'note');
  note.innerHTML = icon('warn');
  note.append(el('span', '', 'Texto provisório. A versão final será escrita pela PROAME com apoio jurídico.'));
  const lead = el('p', '', 'O PROAME usa os dados da inscrição só para organizar as turmas e falar com a família. '
    + 'Esses dados não aparecem no site e só a equipe do PROAME tem acesso a eles.');
  const parts = SECTIONS.map(([title, paras]) => {
    const s = el('section', 'stack');
    s.append(el('h2', 't-h2', title), ...paras.map((p) => el('p', '', p)));
    return s;
  });
  const a11y = el('p', '');
  const link = el('a', '', 'Declaração de acessibilidade');
  link.href = '#/acessibilidade';
  a11y.append(link);
  main.replaceChildren(h1, ver, note, lead, ...parts, a11y);
}

addRoute('#/termo', render, 'public');
