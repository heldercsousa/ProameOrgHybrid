// Hash router for prototype v5. Stands in for Blazor @page routing + MainLayout / AdminLayout.
// Routes match the hash path (anything after "?" is ignored); ":name" segments become params.

const DEFAULT_HASH = '#/inicio';
const routes = [];
const shells = new Map();
let started = false;
let leaveGuard = null;
let gate = null;
let currentHash = null;
let seq = 0;
let currentIdx = 0; // history position of the rendered entry (history.state.pIdx)

const pathOf = (hash) => hash.split('?')[0];

/** Registers a page. `shell` names the layout ('admin' | 'public') the page renders inside. */
export function addRoute(hash, render, shell) {
  const names = [];
  const source = hash.split('/').map((seg) => {
    if (seg.startsWith(':')) { names.push(seg.slice(1)); return '([^/]+)'; }
    return seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }).join('/');
  routes.push({ hash, pattern: new RegExp(`^${source}$`), names, render, shell });
  if (started && match(location.hash)) renderCurrent();
}

/** Registers a layout: `fn(app, path)` builds the chrome and returns the element the page renders into. */
export function registerShell(name, fn) {
  shells.set(name, fn);
}

/** `fn()` → boolean | Promise<boolean>; false keeps the user on the current page. null clears it. */
export function setLeaveGuard(fn) {
  leaveGuard = fn;
}

/**
 * `fn(shell, hash)` → redirect hash | null, asked before every render. Stands in for
 * `[Authorize]` + the cookie-auth redirect to the login path (`?volta=` = ReturnUrl).
 */
export function setGate(fn) {
  gate = fn;
}

function match(hash) {
  const path = pathOf(hash);
  for (const route of routes) {
    const m = route.pattern.exec(path);
    if (m) {
      const params = {};
      route.names.forEach((n, i) => { params[n] = decodeURIComponent(m[i + 1]); });
      return { route, params, path };
    }
  }
  return null;
}

/** The nearest static route at or above `path`, so `#/admin/projetos/bale` marks "Projetos" in the nav. */
function navPath(path) {
  let p = path;
  while (p.lastIndexOf('/') > 1 && !routes.some((r) => r.names.length === 0 && r.hash === p)) p = p.slice(0, p.lastIndexOf('/'));
  return p;
}

function renderCurrent() {
  const found = match(location.hash);
  if (!found) {
    if (location.hash !== DEFAULT_HASH) location.replace(DEFAULT_HASH);
    return; // fallback not registered yet: it renders once addRoute() adds it
  }
  const redirect = gate?.(found.route.shell, location.hash);
  if (redirect && redirect !== location.hash) {
    location.replace(redirect); // replace: Back never returns to a refused entry
    return;
  }
  leaveGuard = null; // a guard belongs to the page that set it
  currentHash = location.hash;
  if (typeof history.state?.pIdx !== 'number') history.replaceState({ pIdx: Date.now() * 1000 + (++seq) }, '');
  currentIdx = history.state.pIdx;
  const app = document.getElementById('app');
  app.replaceChildren();
  const shellFn = shells.get(found.route.shell);
  const outlet = shellFn ? shellFn(app, navPath(found.path)) : app;
  found.route.render(outlet, found.params);
  window.scrollTo(0, 0);
  const h1 = app.querySelector('h1');
  if (h1) {
    document.title = `${h1.textContent.trim()} · PROAME`;
    if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1');
    h1.focus();
  }
}

async function onHashChange() {
  if (location.hash === currentHash) return; // the revert of a refused navigation
  if (leaveGuard && currentHash !== null && location.hash !== currentHash) {
    const target = location.hash;
    let allowed;
    try { allowed = await leaveGuard(); } catch { allowed = false; }
    if (!allowed) {
      // Undo the move so the history stack stays intact: a back press (older entry) goes forward again,
      // a link or forward press goes back. The resulting hashchange matches currentHash and is ignored.
      const st = history.state;
      if (typeof st?.pIdx === 'number' && st.pIdx < currentIdx) history.forward(); else history.back();
      return;
    }
    if (location.hash !== target) return;
  }
  renderCurrent();
}

/** Renders the current hash and follows hash changes. Unknown or empty hash → #/inicio. */
export function startRouter() {
  if (started) return;
  started = true;
  window.addEventListener('hashchange', onHashChange);
  renderCurrent();
}

/** Re-renders the current route (used after store changes). */
export function rerender() {
  if (started) renderCurrent();
}

/** Navigates without the leave guard (used after a save or a confirmed discard). */
export function go(hash) {
  leaveGuard = null;
  if (location.hash === hash) renderCurrent(); else location.hash = hash;
}

/** Swaps the current entry's hash without the guard or a new history entry (new project → its id). */
export function replace(hash) {
  leaveGuard = null;
  history.replaceState(history.state, '', hash);
  renderCurrent();
}
