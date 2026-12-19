// Catalog usage gate for Playwright MCP `browser_run_code_unsafe` (same shape as round2-checks.js).
// Spec: BACKLOG "Catalog usage gate" (guidelines group, 2026-12-19). Open from the prototype root:
//   v5/index.html?checks=catalog&hoje=2026-12-05
// Visits every public and admin route reachable by links from the start pages, then:
//   failures  a data-pattern value that the catalog (identity/catalog.html) does not have
//   untagged  inputs, buttons and dialogs with no data-pattern on them or an ancestor: report only,
//             until the UI patterns round names them (then they move to failures)
// Each UI patterns round item adds its own assertions as a new section here.
// Returns { section, failures: string[], untagged: { [route]: string[] }, routes: number }.
async (page) => {
  const section = await page.evaluate(() => new URLSearchParams(location.search).get('checks') || '');

  if (section === 'catalog') {
    return { section, ...await page.evaluate(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const go = async (h) => { location.hash = '#/x'; await wait(80); location.hash = h; await wait(300); };
      const failures = [];
      const untagged = {};

      const html = await (await fetch('/identity/catalog.html')).text();
      const known = new Set([...html.matchAll(/data-pattern="([^"]+)"/g)].map((m) => m[1]));
      if (!known.size) return { failures: ['catalog: no data-pattern names found'], untagged, routes: 0 };

      (await import('/v5/js/store.js')).resetToSeed();
      const todo = ['#/', '#/projetos', '#/momentos', '#/colaborar', '#/contato', '#/transparencia',
        '#/acessibilidade', '#/termo', '#/admin/entrar', '#/admin/hoje', '#/admin/projetos',
        '#/admin/inscricoes', '#/admin/ofertas', '#/admin/colaborar', '#/admin/momentos',
        '#/admin/editais', '#/admin/paginas', '#/admin/contato', '#/admin/configuracoes',
        '#/admin/administradores'];
      const seen = new Set();
      const describe = (n) => {
        const label = n.getAttribute('aria-label') || n.getAttribute('name') || n.textContent || '';
        return `${n.tagName.toLowerCase()}${n.className ? '.' + String(n.className).trim().split(/\s+/)[0] : ''}`
          + ` "${label.replace(/\s+/g, ' ').trim().slice(0, 30)}"`;
      };

      while (todo.length && seen.size < 150) {
        const h = todo.shift();
        if (seen.has(h)) continue;
        seen.add(h);
        await go(h);
        for (const n of document.querySelectorAll('[data-pattern]')) {
          if (!known.has(n.dataset.pattern)) failures.push(`${h}: data-pattern "${n.dataset.pattern}" is not in the catalog`);
        }
        const loose = [...document.querySelectorAll('input:not([type=hidden]), select, textarea, button, [role=dialog]')]
          .filter((n) => n.getClientRects().length && !n.closest('[data-pattern]'))
          .map(describe);
        if (loose.length) untagged[h] = [...new Set(loose)];
        for (const a of document.querySelectorAll('a[href^="#/"]')) {
          const next = a.getAttribute('href');
          if (!seen.has(next) && !todo.includes(next)) todo.push(next);
        }
      }
      if (todo.some((h) => !seen.has(h))) failures.push(`crawl stopped at ${seen.size} routes; raise the cap`);
      return { failures: [...new Set(failures)], untagged, routes: seen.size };
    }) };
  }

  return { section, failures: [`unknown section "${section}"`] };
}
