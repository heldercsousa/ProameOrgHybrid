// Entry point for prototype v5. Stands in for Program.cs / MauiProgram.cs wiring.
import { resetToSeed } from './store.js';
import { startRouter } from './router.js';
import './shell-admin.js';
import './shell-public.js';
import './pages/stub.js';
// Page modules register their routes here (Tasks 5–6).
import './pages/admin-editais.js';
import './pages/transparencia.js';
import './pages/admin-projetos.js';
import './pages/admin-projeto-editor.js';
import './pages/projetos.js';
import './pages/termo.js';
import './pages/inscricao.js';
import './pages/admin-inscricoes.js';
import './pages/admin-inscricao.js';
import './pages/admin-ofertas.js';
import './pages/admin-colaborar.js';
import './pages/admin-oferta.js';
import './pages/colaborar.js';
import './pages/admin-paginas.js';
import './pages/admin-pagina.js';
import './pages/pagina.js';

const url = new URL(location.href);
if (url.searchParams.has('reset')) {
  resetToSeed();
  url.searchParams.delete('reset');
  history.replaceState(null, '', url.pathname + url.search + url.hash);
}

startRouter();
