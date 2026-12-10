// Admin layout for prototype v5. Stands in for AdminLayout.razor:
// MudLayout + MudDrawer (Persistent ≥ 721 px, Temporary below) + MudNavMenu + MudAppBar Dense.
import { registerShell, rerender, go } from './router.js';
import { icon, confirmDialog, toast, themeToggle, skipLink } from './ui.js';
import { resetToSeed, newSignupCount, newOfferCount, newMessageCount, onChange, signOut } from './store.js';

const GROUPS = [
  { name: null, items: [['#/admin/hoje', 'Hoje', 'today']] },
  { name: 'Pessoas', items: [['#/admin/inscricoes', 'Inscrições', 'inbox'], ['#/admin/ofertas', 'Ofertas', 'heart'], ['#/admin/contato', 'Contato', 'mail']] },
  { name: 'Conteúdo', items: [['#/admin/projetos', 'Projetos', 'apps'], ['#/admin/momentos', 'Momentos', 'cal'], ['#/admin/paginas', 'Páginas', 'text'], ['#/admin/editais', 'Documentos', 'doc']] },
  { name: 'Sistema', items: [['#/admin/administradores', 'Administradores', 'person'], ['#/admin/configuracoes', 'Configurações', 'gear']] },
];

const LOGOS = `<img class="logo-on-light" src="../assets/logo/logo-full@2x.png" alt="PROAME">`
  + `<img class="logo-on-dark" src="../assets/logo/logo-light@2x.png" alt="PROAME">`;

function navLinks(current) {
  // <!-- MudNavMenu > MudNavGroup-like labels + MudNavLink (Match="NavLinkMatch.All") -->
  return GROUPS.map((g) => (g.name ? `<p class="grp">${g.name}</p>` : '') + g.items.map(([href, label, ico]) =>
    `<a class="nav-i" href="${href}"${href === current ? ' aria-current="page"' : ''}>${icon(ico)}${label}${badgeHtml(href)}</a>`).join('')).join('');
}

/** Nav items with a "new items" count. <!-- MudBadge Content=newCount Color.Secondary on the MudNavLink --> */
const BADGES = { '#/admin/inscricoes': newSignupCount, '#/admin/ofertas': newOfferCount, '#/admin/contato': newMessageCount };

function badgeHtml(href) {
  const n = BADGES[href]?.() ?? 0;
  return n ? `<span class="badge" aria-hidden="true">${n}</span><span class="vh">${n} ${n === 1 ? 'nova' : 'novas'}</span>` : '';
}

// Badges follow the store without re-rendering the page.
onChange(() => {
  for (const href of Object.keys(BADGES)) {
    for (const a of document.querySelectorAll(`.nav-i[href="${href}"]`)) {
      for (const x of a.querySelectorAll('.badge, .vh')) x.remove();
      a.insertAdjacentHTML('beforeend', badgeHtml(href));
    }
  }
});

function crumb(current) {
  for (const g of GROUPS) {
    const it = g.items.find(([href]) => href === current);
    if (it) return g.name ? `<span class="muted">${g.name} ·</span> ${it[1]}` : it[1];
  }
  return '';
}

function resetButton() {
  // <!-- MudButton Variant="Variant.Text" → IDialogService.ShowMessageBox -->
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn btn--text side-reset';
  b.textContent = 'Restaurar dados de exemplo';
  b.addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'Restaurar dados de exemplo?',
      body: 'Tudo o que foi criado ou alterado no protótipo volta ao início.',
      confirmLabel: 'Restaurar',
    });
    if (!ok) return;
    resetToSeed();
    rerender();
    toast('Dados de exemplo restaurados');
  });
  return b;
}

function verSite() {
  const a = document.createElement('a');
  a.className = 'btn btn--text';
  a.href = '#/inicio';
  a.textContent = 'Ver site';
  return a;
}

function sairButton() {
  // <!-- MudButton Variant.Text → POST /account/logout (SignInManager.SignOutAsync) -->
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn btn--text';
  b.textContent = 'Sair';
  b.addEventListener('click', () => {
    signOut();
    toast('Você saiu.');
    go('#/admin/entrar');
  });
  return b;
}

/** Builds the admin chrome around `current` and returns the `.main` outlet. */
export function renderAdminShell(app, path) {
  // Sub-pages (e.g. #/admin/ofertas/pagina) highlight the nav item that owns them.
  const current = GROUPS.flatMap((g) => g.items.map(([h]) => h)).find((h) => path === h || path.startsWith(`${h}/`)) ?? path;
  const shell = document.createElement('div');
  shell.className = 'shell adm';

  const side = document.createElement('nav');
  side.className = 'side';
  side.setAttribute('aria-label', 'Administração');
  side.innerHTML = LOGOS + navLinks(current);
  side.append(resetButton());

  const col = document.createElement('div');
  col.className = 'adm-col';

  // Mobile app bar (≤ 720 px)
  const mTop = document.createElement('header');
  mTop.className = 'm-top';
  const menuBtn = document.createElement('button');
  menuBtn.type = 'button';
  menuBtn.className = 'btn btn--text btn--icon';
  menuBtn.setAttribute('aria-label', 'Abrir menu');
  menuBtn.setAttribute('aria-controls', 'adm-drawer');
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.innerHTML = icon('menu');
  const mLogo = document.createElement('span');
  mLogo.className = 'm-logo';
  mLogo.innerHTML = LOGOS;
  mTop.append(menuBtn, mLogo, themeToggle());

  // Desktop app bar (≥ 721 px)
  // <!-- MudAppBar Dense="true" Elevation="0" Color="Color.Surface" -->
  const aTop = document.createElement('header');
  aTop.className = 'a-top';
  const where = document.createElement('p');
  where.className = 'a-where';
  where.innerHTML = crumb(current);
  const acts = document.createElement('div');
  acts.className = 'a-acts';
  acts.append(verSite(), sairButton(), themeToggle());
  aTop.append(where, acts);

  const main = document.createElement('main');
  main.className = 'main';
  main.id = 'conteudo';
  main.tabIndex = -1;
  col.append(mTop, aTop, main);
  shell.append(side, col);

  // Temporary drawer (≤ 720 px)
  // <!-- MudDrawer Variant="DrawerVariant.Temporary" Overlay="true" -->
  const scrim = document.createElement('div');
  scrim.className = 'drawer-scrim';
  scrim.hidden = true;
  const drawer = document.createElement('nav');
  drawer.className = 'side drawer';
  drawer.id = 'adm-drawer';
  drawer.setAttribute('aria-label', 'Administração');
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'btn btn--text btn--icon drawer-close';
  closeBtn.setAttribute('aria-label', 'Fechar menu');
  closeBtn.innerHTML = icon('close');
  drawer.append(closeBtn);
  drawer.insertAdjacentHTML('beforeend', navLinks(current));
  const dSite = verSite();
  dSite.classList.add('drawer-site');
  const dSair = sairButton();
  dSair.classList.add('drawer-sair');
  drawer.append(dSite, dSair, resetButton());
  scrim.append(drawer);

  const open = () => {
    scrim.hidden = false;
    menuBtn.setAttribute('aria-expanded', 'true');
    closeBtn.focus();
  };
  const close = () => {
    if (scrim.hidden) return;
    scrim.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.focus();
  };
  menuBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  scrim.addEventListener('click', (e) => { if (e.target === scrim) close(); });
  scrim.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const items = [...drawer.querySelectorAll('a[href], button')];
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  app.append(skipLink(main), shell, scrim);
  return main;
}

registerShell('admin', renderAdminShell);

/** Bare sign-in layout (AuthLayout.razor): logo bar + theme toggle, centred card, no navigation. */
export function renderAuthShell(app) {
  // <!-- MudLayout > MudAppBar Dense Elevation="0" + MudMainContent (centred MudContainer MaxWidth.ExtraSmall) -->
  const bar = document.createElement('header');
  bar.className = 'auth-bar';
  const home = document.createElement('a');
  home.href = '#/inicio';
  home.className = 'auth-logo';
  home.setAttribute('aria-label', 'PROAME, ir para o início');
  home.innerHTML = LOGOS.replaceAll('alt="PROAME"', 'alt=""');
  bar.append(home, themeToggle());
  const main = document.createElement('main');
  main.className = 'main auth';
  main.id = 'conteudo';
  main.tabIndex = -1;
  app.append(skipLink(main), bar, main);
  return main;
}

registerShell('auth', renderAuthShell);
