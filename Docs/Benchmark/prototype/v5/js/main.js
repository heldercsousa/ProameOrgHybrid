// Entry point for prototype v5. Stands in for Program.cs / MauiProgram.cs wiring.
import { resetToSeed, upgradeSavedData, getSession, getAdmins, signIn, signOut } from './store.js';
import { startRouter, setGate } from './router.js';
import './patterns.js';
import './shell-admin.js';
import './shell-public.js';
import './pages/acessibilidade.js';
// Page modules register their routes here (Tasks 5–6).
import './pages/admin-editais.js';
import './pages/transparencia.js';
import './pages/admin-projetos.js';
import './pages/admin-projeto-editor.js';
import './pages/projetos.js';
import './pages/momentos.js';
import './pages/admin-momentos.js';
import './pages/admin-momento-editor.js';
import './pages/termo.js';
import './pages/inscricao.js';
import './pages/admin-inscricoes.js';
import './pages/admin-inscricao.js';
import './pages/admin-ofertas.js';
import './pages/admin-colaborar.js';
import './pages/admin-oferta.js';
import './pages/colaborar.js';
import './pages/contato.js';
import './pages/admin-contato.js';
import './pages/admin-paginas.js';
import './pages/admin-pagina.js';
import './pages/pagina.js';
import './pages/entrar.js';
import './pages/admin-hoje.js';
import './pages/admin-configuracoes.js';
import './pages/admin-administradores.js';

const url = new URL(location.href);
upgradeSavedData();
if (url.searchParams.has('reset')) {
  resetToSeed();
  signOut();
  url.searchParams.delete('reset');
  history.replaceState(null, '', url.pathname + url.search + url.hash);
}

// Prototype only: no login needed. Opening an admin page signs in the first listed admin, and the
// sign-in page is a sample that can always be opened. The real app keeps [Authorize] on AdminLayout
// and the cookie handler's LoginPath/ReturnUrl redirect.
setGate((shell) => {
  if (shell === 'admin' && !getSession()) signIn(getAdmins()[0].id);
  return null;
});

startRouter();
