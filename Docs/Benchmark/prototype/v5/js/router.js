// Hash router for prototype v5. Stands in for Blazor @page routing + MainLayout / AdminLayout.

const DEFAULT_HASH = '#/transparencia';
const routes = new Map();
const shells = new Map();
let started = false;

/** Registers a page. `shell` names the layout ('admin' | 'public') the page renders inside. */
export function addRoute(hash, render, shell) {
  routes.set(hash, { render, shell });
  if (started && location.hash === hash) renderCurrent();
}

/** Registers a layout: `fn(app, hash)` builds the chrome and returns the element the page renders into. */
export function registerShell(name, fn) {
  shells.set(name, fn);
}

function renderCurrent() {
  const route = routes.get(location.hash);
  if (!route) {
    if (location.hash !== DEFAULT_HASH) location.replace(DEFAULT_HASH);
    return; // fallback not registered yet: it renders once addRoute() adds it
  }
  const app = document.getElementById('app');
  app.replaceChildren();
  const shellFn = shells.get(route.shell);
  const outlet = shellFn ? shellFn(app, location.hash) : app;
  route.render(outlet);
  window.scrollTo(0, 0);
  const h1 = app.querySelector('h1');
  if (h1) {
    document.title = `${h1.textContent.trim()} · PROAME`;
    if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1');
    h1.focus();
  }
}

/** Renders the current hash and follows hash changes. Unknown or empty hash → #/transparencia. */
export function startRouter() {
  if (started) return;
  started = true;
  window.addEventListener('hashchange', renderCurrent);
  renderCurrent();
}

/** Re-renders the current route (used after store changes). */
export function rerender() {
  if (started) renderCurrent();
}
