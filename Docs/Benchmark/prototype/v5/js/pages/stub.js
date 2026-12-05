// Placeholder pages for routes the later pairs will build. Each renders inside its own layout.
import { addRoute } from '../router.js';

/** Page title + empty state (MudText Typo.h1 + empty-state block). */
export function renderStub(main, title) {
  main.innerHTML = `<h1 class="t-h1">${title}</h1>`
    + '<div class="empty"><div class="empty-art" aria-hidden="true"></div>'
    + '<p class="t-h3">Em construção</p>'
    + '<p class="muted">Esta parte chega nas próximas etapas do protótipo.</p></div>';
}

const ADMIN = [
  ['#/admin/hoje', 'Hoje'],
  ['#/admin/inscricoes', 'Inscrições'],
  ['#/admin/ofertas', 'Ofertas'],
  ['#/admin/projetos', 'Projetos'],
  ['#/admin/paginas', 'Páginas'],
  ['#/admin/administradores', 'Administradores'],
  ['#/admin/configuracoes', 'Configurações'],
];
const PUBLIC = [
  ['#/inicio', 'Início'],
  ['#/projetos', 'Projetos'],
  ['#/colaborar', 'Como posso colaborar'],
  ['#/acessibilidade', 'Acessibilidade'],
  ['#/termo', 'Termo de privacidade'],
];

for (const [hash, title] of ADMIN) addRoute(hash, (m) => renderStub(m, title), 'admin');
for (const [hash, title] of PUBLIC) addRoute(hash, (m) => renderStub(m, title), 'public');
