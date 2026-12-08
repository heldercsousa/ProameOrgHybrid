// Public layout for prototype v5. Stands in for MainLayout.razor:
// MudAppBar (top bar ≥ 721 px), mobile top bar + bottom navigation (≤ 720 px), footer.
import { registerShell } from './router.js';
import { icon, themeToggle, skipLink } from './ui.js';

const DEST = [
  ['#/inicio', 'Início', 'home'],
  ['#/projetos', 'Projetos', 'apps'],
  ['#/colaborar', 'Colaborar', 'heart'],
  ['#/transparencia', 'Transparência', 'doc'],
];

const LOGOS = `<img class="logo-on-light" src="../assets/logo/logo-full@2x.png" alt="PROAME">`
  + `<img class="logo-on-dark" src="../assets/logo/logo-light@2x.png" alt="PROAME">`;

const cur = (href, current) => (href === current ? ' aria-current="page"' : '');

/** Builds the public chrome around `current` and returns the `<main>` outlet. */
export function renderPublicShell(app, current) {
  const wrap = document.createElement('div');
  wrap.className = 'pub';

  // <!-- MudAppBar Elevation="0" + MudNavLink row -->
  const top = document.createElement('header');
  top.className = 'pub-top';
  top.innerHTML = `<div class="in"><a class="pub-logo" href="#/inicio">${LOGOS}</a>`
    + `<nav class="pub-nav" aria-label="Principal">${DEST.map(([h, l]) => `<a href="${h}"${cur(h, current)}>${l}</a>`).join('')}</nav></div>`;
  top.querySelector('.in').append(themeToggle());

  // Mobile top bar (≤ 720 px)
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

  wrap.append(top, bar, main, foot, bnav);
  app.append(skipLink(main), wrap);
  return main;
}

registerShell('public', renderPublicShell);
