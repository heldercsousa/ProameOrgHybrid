// Hash router for prototype v5. Stands in for Blazor @page routing + MainLayout / AdminLayout.
// Routes match the hash path (anything after "?" is ignored); ":name" segments become params.

const DEFAULT_HASH = '#/transparencia';
const routes = [];
const shells = new Map();
let started = false;
let leaveGuard = null;
let currentHash = null;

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
  leaveGuard = null; // a guard belongs to the page that set it
  currentHash = location.hash;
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
  if (leaveGuard && currentHash !== null && location.hash !== currentHash) {
    const target = location.hash;
    let allowed;
    try { allowed = await leaveGuard(); } catch { allowed = false; }
    if (!allowed) {
      history.replaceState(history.state, '', currentHash); // no hashchange, no re-render
      return;
    }
    if (location.hash !== target) return;
  }
  renderCurrent();
}

/** Renders the current hash and follows hash changes. Unknown or empty hash → #/transparencia. */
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
