// Colour-set check for Playwright MCP `browser_run_code_unsafe` (filename=). Open /v5/ first.
// Spec: design-theme-sets.md (AC1 to AC3). Reuses the strict audit of pair1-checks.js on every
// route, for each colour set x light/dark x 390/1280. Returns { section, audited, failures }.
async (page) => {
  const origin = await page.evaluate(() => location.origin);
  const audit = eval(`(${await (await page.request.get(`${origin}/v5/checks/pair1-checks.js`)).text()})`);
  const failures = [];
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));

  const attr = () => page.evaluate(() => document.documentElement.getAttribute('data-set'));
  const open = async (query, hash) => {
    await page.goto('about:blank');
    await page.goto(`${origin}/v5/${query}${hash}`);
    await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important; }' });
    await page.waitForTimeout(150);
  };

  // AC1: the current set keeps its original token values.
  const original = {
    light: { background: '#FFFFFF', surface: '#FFFFFF', 'background-gray': '#EEF5E0', 'lines-default': '#C7D1BC', primary: '#0E4D2C' },
    dark: { background: '#0F1A12', surface: '#17241A', 'background-gray': '#17241A', primary: '#A8CF45' },
  };
  await open('?reset=1&checks=audit&tema=cerrado', '#/inicio');
  for (const [theme, tokens] of Object.entries(original)) {
    await page.evaluate((t) => localStorage.setItem('proame-v5-theme', t), theme);
    await open('?checks=audit', '#/inicio');
    if (await attr() !== null) failures.push(`AC1 ${theme}: current set has data-set`);
    for (const [name, want] of Object.entries(tokens)) {
      const got = await page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(`--mud-palette-${n}`).trim().toUpperCase(), name);
      if (got !== want) failures.push(`AC1 ${theme} ${name}: ${got} != ${want}`);
    }
  }

  // AC3: selector applies the set, it survives reload, and the URL parameter wins.
  await page.setViewportSize({ width: 390, height: 844 });
  await open('?checks=audit', '#/inicio');
  await page.locator('[data-set-picker]:visible').first().click();
  await page.locator('input[type=radio][value=cinza]').check();
  if (await attr() !== 'cinza') failures.push('AC3: choosing cinza did not apply');
  await page.keyboard.press('Escape');
  await open('?checks=audit', '#/inicio');
  if (await attr() !== 'cinza') failures.push('AC3: choice lost on reload');
  await open('?checks=audit&tema=cerrado', '#/inicio');
  if (await attr() !== null) failures.push('AC3: URL parameter did not win over saved cinza');
  await page.locator('[data-set-picker]:visible').first().click();
  await page.locator('input[type=radio][value=cinza]').check();
  await page.reload();
  if (await attr() !== 'cinza') failures.push('AC3: selector choice was overridden by a stale URL parameter');

  // AC2: strict audit. A failure counts against another set only if the current set does not share it.
  const routes = ['#/inicio', '#/quem-somos', '#/o-que-realizamos', '#/projetos', '#/projetos/bale',
    '#/projetos/bale/inscricao', '#/colaborar', '#/transparencia', '#/contato', '#/termo', '#/acessibilidade',
    '#/admin/entrar', '#/admin/hoje', '#/admin/editais', '#/admin/projetos', '#/admin/projetos/bale',
    '#/admin/inscricoes', '#/admin/ofertas', '#/admin/ofertas/pagina', '#/admin/paginas', '#/admin/contato',
    '#/admin/configuracoes', '#/admin/administradores',
    '#/momentos', '#/projetos/jiu-jitsu', '#/admin/momentos', '#/admin/momentos/mostra-de-danca'];
  const shared = new Set();
  let audited = 0;
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    for (const theme of ['light', 'dark']) {
      await page.evaluate((t) => localStorage.setItem('proame-v5-theme', t), theme);
      for (const route of routes) {
        const found = {};
        for (const set of ['cerrado', 'cinza', 'coral', 'sobrio']) {
          await open(`?checks=audit&tema=${set}`, route);
          found[set] = (await audit(page)).failures;
          audited += 1;
        }
        found.cerrado.forEach((f) => shared.add(`${width} ${theme} ${route}: ${f}`));
        // Contrast ratios differ between sets, so compare failures without their numbers.
        const key = (f) => f.replace(/[\d.]+/g, '#');
        const before = new Set(found.cerrado.map(key));
        for (const set of ['cinza', 'coral', 'sobrio']) {
          found[set].filter((f) => !before.has(key(f)))
            .forEach((f) => failures.push(`AC2 ${set} ${width} ${theme} ${route}: ${f}`));
        }
      }
    }
  }

  await page.evaluate(() => { localStorage.removeItem('proame-v5-set'); localStorage.removeItem('proame-v5-theme'); });
  if (errors.length) failures.push(`console errors: ${[...new Set(errors)].join(' | ')}`);
  return { section: 'theme-sets', audited, failures: failures.slice(0, 60), total: failures.length, currentSet: [...shared].slice(0, 20), currentSetTotal: shared.size };
}
