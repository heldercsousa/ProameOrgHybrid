// Public layout for prototype v5. Stands in for MainLayout.razor:
// MudAppBar with the full menu when it fits on one row, otherwise mobile top bar + bottom
// navigation (the breakpoint is in index.html), footer.
import { registerShell } from './router.js';
import { icon, themeToggle, skipLink } from './ui.js';

/** Top menu (wide screens). */
const TOP = [
  ['#/inicio', 'Início'],
  ['#/quem-somos', 'Quem somos'],
  ['#/o-que-realizamos', 'Serviços'],
  ['#/projetos', 'Projetos'],
  ['#/colaborar', 'Colaborar'],
  ['#/transparencia', 'Transparência'],
  ['#/contato', 'Contato'],
];

/** Bottom bar destinations; the fifth item is "Mais". */
const DEST = [
  ['#/inicio', 'Início', 'home'],
  ['#/projetos', 'Projetos', 'apps'],
  ['#/colaborar', 'Colaborar', 'heart'],
  ['#/transparencia', 'Transparência', 'doc'],
];

/** Destinations listed under "Mais". */
const MORE = TOP.filter(([href]) => !DEST.some(([d]) => d === href));

const LOGOS = `<img class="logo-on-light" src="../assets/logo/logo-full@2x.png" alt="PROAME">`
  + `<img class="logo-on-dark" src="../assets/logo/logo-light@2x.png" alt="PROAME">`;

const cur = (href, current) => (href === current ? ' aria-current="page"' : '');

/** "Mais" button and its popup. <!-- MudMenu AnchorOrigin=Top as the fifth bottom-nav item --> */
function moreMenu(current) {
  const menu = document.createElement('div');
  menu.className = 'mais-menu';
  menu.id = 'mais-menu';
  menu.hidden = true;
  menu.innerHTML = MORE.map(([h, l]) => `<a href="${h}"${cur(h, current)}>${l}</a>`).join('');

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'bnav-more';
  button.innerHTML = `<span class="pill">${icon('more')}</span>Mais`;
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', menu.id);
  if (MORE.some(([h]) => h === current)) button.setAttribute('aria-current', 'true');

  const onKey = (e) => {
    if (!menu.isConnected) close(false);
    else if (e.key === 'Escape') close(true);
    else if (e.key === 'Tab') setTimeout(() => { // tabbing away closes it too
      if (document.activeElement !== button && !menu.contains(document.activeElement)) close(false);
    });
  };
  const onClick = (e) => {
    if (!menu.isConnected) close(false);
    else if (!menu.contains(e.target) && !button.contains(e.target)) close(true);
  };
  function close(refocus) {
    menu.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('click', onClick);
    if (refocus) button.focus();
  }
  function open() {
    menu.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    menu.querySelector('a').focus();
  }
  button.addEventListener('click', () => (menu.hidden ? open() : close(true)));
  // Choosing the current page changes no route, so the focus has to go back by hand.
  menu.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (a) close(a.getAttribute('href') === current);
  });
  return { button, menu };
}

/** Builds the public chrome around `current` and returns the `<main>` outlet. */
export function renderPublicShell(app, path) {
  const current = path === '#/momentos' ? '#/projetos' : path; // Momentos is a tab of Projetos
  const wrap = document.createElement('div');
  wrap.className = 'pub';

  // <!-- MudAppBar Elevation="0" + MudNavLink row -->
  const top = document.createElement('header');
  top.className = 'pub-top';
  top.innerHTML = `<div class="in"><a class="pub-logo" href="#/inicio">${LOGOS}</a>`
    + `<nav class="pub-nav" aria-label="Principal">${TOP.map(([h, l]) => `<a href="${h}"${cur(h, current)}>${l}</a>`).join('')}</nav></div>`;
  top.querySelector('.in').append(themeToggle());

  // Mobile top bar (narrow screens)
  const bar = document.createElement('header');
  bar.className = 'p-bar';
  bar.innerHTML = `<a class="pub-logo" href="#/inicio">${LOGOS}</a>`;
  bar.append(themeToggle());

  const main = document.createElement('main');
  main.className = 'pub-main';
  main.id = 'conteudo';
  main.tabIndex = -1;

  const foot = document.createElement('footer');
  foot.className = 'pub-foot';
  foot.innerHTML = `<div class="in">${LOGOS}<p>PROAME · Gama, Distrito Federal</p>`
    + `<nav aria-label="Rodapé"><a href="#/quem-somos"${cur('#/quem-somos', current)}>Quem somos</a>`
    + `<a href="#/o-que-realizamos"${cur('#/o-que-realizamos', current)}>O que realizamos</a>`
    + `<a href="#/acessibilidade"${cur('#/acessibilidade', current)}>Acessibilidade</a>`
    + `<a href="#/termo"${cur('#/termo', current)}>Termo de privacidade</a></nav></div>`;

  // <!-- MudNavMenu as bottom navigation (MD3 navigation bar) -->
  const bnav = document.createElement('nav');
  bnav.className = 'bnav app-bnav';
  bnav.setAttribute('aria-label', 'Principal');
  bnav.innerHTML = DEST.map(([h, l, i]) => `<a href="${h}"${cur(h, current)}><span class="pill">${icon(i)}</span>${l}</a>`).join('');

  const more = moreMenu(current);
  bnav.append(more.button);

  wrap.append(top, bar, main, foot, more.menu, bnav);
  app.append(skipLink(main), wrap);
  return main;
}

registerShell('public', renderPublicShell);
